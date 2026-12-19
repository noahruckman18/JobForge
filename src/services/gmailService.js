/**
 * ============================================================================
 *  JobForge CRM — Proprietary Software
 *  Copyright (c) 2026 NTB Development / NTB Enterprise LLC. All Rights Reserved.
 *
 *  This source code, architecture, UI design, and workflow logic are the
 *  exclusive intellectual property of NTB Development (NTB Enterprise LLC).
 *  Unauthorized copying, redistribution, resale, or modification—in whole or
 *  in part—is strictly prohibited without prior written permission.
 * ============================================================================
 */
// ============================================================================
// JOBFORGE CRM — GOOGLE WORKSPACE GMAIL API SERVICE (LABEL-SCOPED PRIVACY)
// Only reads & tags emails inside the contractor's dedicated "JobForge" label.
// Zero client secrets stored in frontend; ready for Testing Mode & Live Mode.
// ============================================================================

const GMAIL_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.labels',
  'https://www.googleapis.com/auth/gmail.modify',
].join(' ');

const GMAIL_SETTINGS_KEY = 'jobforge_gmail_config_v52';

export function getGmailConfig() {
  try {
    const raw = localStorage.getItem(GMAIL_SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    googleClientId: '',
    labelName: 'JobForge',
    oauthMode: 'testing', // 'testing' (up to 100 contractor accounts, $0) | 'production' (Live Mode)
    connectedEmail: '',
    labelId: '',
  };
}

export function saveGmailConfig(cfg) {
  try {
    localStorage.setItem(GMAIL_SETTINGS_KEY, JSON.stringify(cfg));
  } catch (e) {
    console.error('Failed to save Gmail config:', e);
  }
}

function encodeBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(base64Url) {
  if (!base64Url) return '';
  try {
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

function extractPlainBody(payload) {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBase64Url(part.body.data);
      }
    }
    for (const part of payload.parts) {
      const nested = extractPlainBody(part);
      if (nested) return nested;
    }
  }
  return '';
}

export function connectGoogleWorkspacePopup(clientId) {
  return new Promise((resolve, reject) => {
    if (!clientId || !clientId.trim()) {
      reject(new Error('Please enter your Google Cloud OAuth Client ID first.'));
      return;
    }
    if (!window.google?.accounts?.oauth2) {
      reject(
        new Error(
          'Google Identity Services script is still loading. Check your internet connection and try again.'
        )
      );
      return;
    }

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId.trim(),
      scope: GMAIL_SCOPES,
      callback: async (tokenResponse) => {
        if (tokenResponse.error) {
          reject(new Error(tokenResponse.error_description || tokenResponse.error));
          return;
        }
        try {
          const accessToken = tokenResponse.access_token;
          const profileRes = await fetch(
            'https://gmail.googleapis.com/gmail/v1/users/me/profile',
            {
              headers: { Authorization: `Bearer ${accessToken}` },
            }
          );
          if (!profileRes.ok) {
            throw new Error('Could not verify Gmail profile.');
          }
          const profile = await profileRes.json();
          resolve({
            accessToken,
            emailAddress: profile.emailAddress,
            expiresIn: tokenResponse.expires_in || 3500,
          });
        } catch (err) {
          reject(err);
        }
      },
    });

    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
}

export async function ensureJobForgeLabel(accessToken, labelName = 'JobForge') {
  const listRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/labels', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!listRes.ok) {
    throw new Error('Failed to list Gmail labels.');
  }
  const { labels = [] } = await listRes.json();
  const existing = labels.find(
    (l) => l.name.toLowerCase() === labelName.trim().toLowerCase()
  );
  if (existing) return existing;

  const createRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/labels', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: labelName.trim(),
      labelListVisibility: 'labelShow',
      messageListVisibility: 'show',
    }),
  });
  if (!createRes.ok) {
    throw new Error(`Could not create "${labelName}" folder label in Gmail.`);
  }
  return await createRes.json();
}

export async function fetchScopedJobForgeMessages(accessToken, labelId, maxResults = 25) {
  const url = new URL('https://gmail.googleapis.com/gmail/v1/users/me/messages');
  url.searchParams.set('labelIds', labelId);
  url.searchParams.set('maxResults', String(maxResults));

  const listRes = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!listRes.ok) {
    throw new Error('Failed to fetch messages from JobForge folder.');
  }
  const { messages = [] } = await listRes.json();
  if (messages.length === 0) return [];

  const detailed = await Promise.all(
    messages.map(async (m) => {
      const msgRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!msgRes.ok) return null;
      const data = await msgRes.json();
      const headers = data.payload?.headers || [];
      const getH = (name) =>
        headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

      const fromRaw = getH('From');
      const toRaw = getH('To');
      const subject = getH('Subject') || '(No Subject)';
      const dateStr = getH('Date');
      const messageIdHeader = getH('Message-ID');
      const bodyText = extractPlainBody(data.payload) || data.snippet || '';

      const emailMatch = fromRaw.match(/<([^>]+)>/);
      const fromEmail = emailMatch ? emailMatch[1].trim() : fromRaw.trim();
      const fromName = emailMatch
        ? fromRaw.replace(/<[^>]+>/, '').replace(/"/g, '').trim() || fromEmail
        : fromEmail;

      return {
        id: data.id,
        threadId: data.threadId,
        messageIdHeader,
        fromName,
        fromEmail,
        toEmail: toRaw,
        subject,
        snippet: data.snippet || '',
        body: bodyText.trim(),
        date: dateStr
          ? new Date(dateStr).toLocaleString([], {
              month: 'short',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Recent',
        unread: (data.labelIds || []).includes('UNREAD'),
        labelName: 'JobForge',
      };
    })
  );

  return detailed.filter(Boolean);
}

export async function sendJobForgeGmail({
  accessToken,
  labelId,
  to,
  subject,
  body,
  threadId,
  inReplyTo,
}) {
  const lines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'MIME-Version: 1.0',
  ];
  if (inReplyTo) {
    lines.push(`In-Reply-To: ${inReplyTo}`);
    lines.push(`References: ${inReplyTo}`);
  }
  lines.push('', body);

  const raw = encodeBase64Url(lines.join('\r\n'));
  const sendBody = { raw };
  if (threadId) sendBody.threadId = threadId;

  const sendRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(sendBody),
  });

  if (!sendRes.ok) {
    const errData = await sendRes.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'Failed to send email via Google Workspace.');
  }

  const sentMsg = await sendRes.json();

  // Automatically tag the sent message with the "JobForge" folder label so both sides stay grouped
  if (labelId && sentMsg.id) {
    await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${sentMsg.id}/modify`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          addLabelIds: [labelId],
        }),
      }
    ).catch(() => {});
  }

  return sentMsg;
}
