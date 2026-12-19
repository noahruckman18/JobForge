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
export const PIPELINE_STAGES = [
  'New Lead',
  'Visit Scheduled',
  'Estimate Needed',
  'Estimate Sent',
  'Approved',
  'Work Scheduled',
  'In Progress',
  'Work Complete / Awaiting Payment',
  'Paid & Closed',
];

export const STAGE_ACCENTS = {
  'New Lead': '#38BDF8',
  'Visit Scheduled': '#818CF8',
  'Estimate Needed': '#FBBF24',
  'Estimate Sent': '#FFA500',
  'Approved': '#34D399',
  'Work Scheduled': '#22D3EE',
  'In Progress': '#E10600',
  'Work Complete / Awaiting Payment': '#F472B6',
  'Paid & Closed': '#10B981',
};

export const CREW_OPTIONS = [
  'Unassigned',
  'Crew A — Tear-Off & Shingles',
  'Crew B — Repairs & Flashing',
  'Crew C — Seamless Gutters & Siding',
  'Owner Inspection / Sales',
];

export const EXPENSE_CATEGORIES = [
  'Materials',
  'Subcontractor Labor',
  'Dumpster / Disposal',
  'Permits / Other',
];

export const HOLD_STATUSES = ['On Hold', 'Lost'];

export const LEAD_SOURCES = [
  'Call / Text',
  'Website Form',
  'Google',
  'Facebook',
  'Instagram',
  'TikTok',
  'Referral',
  'Builder / GC',
  'Yard Sign',
  'Door Hanger',
  'Postcard',
];

export const CUSTOMER_TYPES = ['Homeowner', 'Commercial', 'Builder', 'General Contractor'];

export const PHOTO_CHECKLIST_ITEMS = [
  { id: 'before', label: 'Before / Tear-Off' },
  { id: 'decking', label: 'Decking Inspection' },
  { id: 'underlayment', label: 'Underlayment & Ice/Water' },
  { id: 'flashing', label: 'Flashing & Pipe Boots' },
  { id: 'ventilation', label: 'Ridge Ventilation' },
  { id: 'cleanup', label: 'Final Cleanup & Magnet Sweep' },
];

export const INITIAL_BRANDING = {
  platformName: 'JobForge',
  companyName: 'Velox Exteriors',
  ownerName: 'Leonel',
  phone: '(555) 890-4412',
  email: 'leonel@veloxexteriors.com',
  bgColor: '#090B0E',
  primaryColor: '#11141B',
  cardColor: '#181D27',
  accentColor: '#FFA500',
  secondaryColor: '#E10600',
  logoText: 'VE',
  logoDataUrl: '',
  extractedSwatches: ['#FFA500', '#E10600', '#11141B', '#F8FAFC'],
  developerName: 'NTB Development',
  developerTagline: 'Web & Software Engineering',
  developerLogoUrl: './ntb-app-icon-color.jpeg',
  developerFullLogoUrl: './ntb-enterprises-color.jpeg',
  colorMode: 'dark',
  minMarginPct: 25,
  googleReviewUrl: 'https://g.page/r/velox-exteriors/review',
  customFieldDefs: [
    { id: 'cf-permit', label: 'Permit #' },
    { id: 'cf-hoa', label: 'HOA Approval' },
    { id: 'cf-gate', label: 'Gate Code' },
  ],
};

export const INITIAL_SERVICE_TEMPLATES = [
  {
    id: 'tpl-full-roof',
    name: 'Full Roof Replacement',
    defaultDepositPct: 40,
    scope:
      'Complete tear-off of existing roofing system down to wood decking. Inspect decking and replace damaged sheathing as needed. Install synthetic underlayment, ice & water shield in valleys/eaves, drip edge, pipe flashings, architectural shingles, and ridge ventilation.',
    exclusions:
      'Excludes replacement of rotted decking beyond 2 sheets (billed via signed change order at $85/sheet), interior drywall repairs, or satellite dish re-alignment.',
    extraWorkTerms:
      'Any unforeseen structural or decking damage discovered during tear-off will be photographed and approved by customer via digital change order prior to installation.',
    warranty:
      'Includes Velox Exteriors 10-Year Workmanship Warranty plus standard manufacturer limited lifetime shingle warranty upon receipt of final payment.',
  },
  {
    id: 'tpl-leak-repair',
    name: 'Temporary / Targeted Leak Repair',
    defaultDepositPct: 100,
    scope:
      'Inspect active leak area, reseal/replace compromised flashing, pipe boots, or damaged shingle tabs, and perform water-tightness check.',
    exclusions:
      'Applies strictly to the targeted repair area identified in scope. Does not constitute a full roof replacement or guarantee surrounding aged roofing sections.',
    extraWorkTerms:
      'If underlying framing or extensive decking rot is uncovered, work will pause for customer authorization before proceeding.',
    warranty:
      'Includes a 1-Year Targeted Repair Leak-Free Guarantee on the specific area serviced.',
  },
  {
    id: 'tpl-labor-only',
    name: 'Labor-Only Installation',
    defaultDepositPct: 50,
    scope:
      'Provide skilled installation crew, safety equipment, and site cleanup using customer- or builder-supplied roofing/siding/gutter materials.',
    exclusions:
      'Material defects, shortages, or delivery delays from third-party suppliers are outside Velox Exteriors responsibility.',
    extraWorkTerms:
      'Standby time caused by missing materials or site access delays may be billed at $75/crew-hour upon written notice.',
    warranty:
      'Includes 2-Year Installation Workmanship Warranty. All material warranties remain directly with the manufacturer/supplier.',
  },
  {
    id: 'tpl-holiday-lights',
    name: 'Holiday Lighting Install & Takedown',
    defaultDepositPct: 50,
    scope:
      'Custom-fit commercial-grade C9 roofline holiday lighting installation, timer setup, and seasonal maintenance check.',
    exclusions:
      'Requires working exterior GFCI outlet provided by homeowner. Excludes tree wrapping unless explicitly itemized above.',
    extraWorkTerms:
      'Additional roofline peaks or wreath additions requested on-site will be added via signed change order.',
    warranty:
      'Lights are leased/supplied by Velox Exteriors (unless noted as Customer-Owned) and include scheduled January takedown and storage.',
  },
];

const todayStr = new Date().toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const inTwoDays = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

export const INITIAL_CUSTOMERS = [
  {
    id: 'cust-1',
    name: 'Marcus Vance',
    customerType: 'Homeowner',
    phone: '(555) 234-8891',
    email: 'mvance@example.com',
    leadSource: 'Google',
    notes: 'Prefers text updates during work hours.',
  },
  {
    id: 'cust-2',
    name: 'Sarah Jenkins',
    customerType: 'Homeowner',
    phone: '(555) 419-0023',
    email: 'sjenkins@example.com',
    leadSource: 'Call / Text',
    notes: 'Called about missing shingles after wind gust.',
  },
  {
    id: 'cust-3',
    name: 'Oakridge Builders LLC',
    customerType: 'Builder',
    phone: '(555) 774-1920',
    email: 'estimating@oakridgebuilders.com',
    leadSource: 'Builder / GC',
    notes: 'Net-15 commercial/builder terms on multi-unit builds.',
  },
  {
    id: 'cust-4',
    name: 'Mike & Amy Cole',
    customerType: 'Homeowner',
    phone: '(555) 602-7734',
    email: 'mcole@example.com',
    leadSource: 'Yard Sign',
    notes: 'Saw Velox yard sign two streets over.',
  },
];

export const INITIAL_PROPERTIES = [
  {
    id: 'prop-1',
    customerId: 'cust-1',
    address: '722 Birch Ln, Lafayette, IN 47905',
    nickname: 'Primary Residence',
    aerialImageUrl:
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80',
    roofSquares: '28.5 Sq',
    roofPitch: '6/12 Pitch',
  },
  {
    id: 'prop-2',
    customerId: 'cust-2',
    address: '412 Maple Ave, West Lafayette, IN 47906',
    nickname: 'Main House',
    aerialImageUrl:
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=900&q=80',
    roofSquares: '24.0 Sq',
    roofPitch: '8/12 Pitch',
  },
  {
    id: 'prop-3',
    customerId: 'cust-3',
    address: '1904 Elm Rd, Lafayette, IN 47904',
    nickname: 'Oakridge Duplex Lot 4',
    aerialImageUrl:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    roofSquares: '34.0 Sq',
    roofPitch: '5/12 Pitch',
  },
  {
    id: 'prop-4',
    customerId: 'cust-4',
    address: '880 Pine St, Lafayette, IN 47905',
    nickname: 'Residence',
    aerialImageUrl:
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=80',
    roofSquares: '22.0 Sq',
    roofPitch: '4/12 Pitch',
  },
];

export const INITIAL_JOBS = [
  {
    id: 'job-102',
    customerId: 'cust-1',
    propertyId: 'prop-1',
    title: 'Full Architectural Roof & Seamless Gutters',
    serviceTemplateId: 'tpl-full-roof',
    stage: 'Estimate Sent',
    holdStatus: '',
    nextAction: 'Follow up on signed proposal',
    nextActionDue: todayStr,
    scheduledDate: inTwoDays,
    assignedCrew: 'Crew A — Tear-Off & Shingles',
    depositChecked: false,
    materialsChecked: false,
    isInsurance: false,
    insuranceClaimNum: '',
    adjusterName: '',
    adjusterPhone: '',
    adjusterEmail: '',
    measurements: '28.5 Squares (6/12 pitch) • 145 LF 6-inch K-style gutters',
    notes: [
      {
        id: 'n-2',
        text: 'Customer loved the 2024 repair; ready for full tear-off before spring.',
        createdAt: 'Dec 07, 2026 3:15 PM',
        synced: true,
      },
    ],
    photos: [
      {
        id: 'p-3',
        phase: 'before',
        checklistId: 'before',
        caption: 'South slope granule loss & curling tabs',
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
        shareWithHomeowner: true,
        synced: true,
      },
      {
        id: 'p-4',
        phase: 'before',
        checklistId: 'decking',
        caption: 'Eave edge sheathing inspection — solid OSB',
        url: 'https://images.unsplash.com/photo-1632759145351-1d592919f522?auto=format&fit=crop&w=600&q=80',
        shareWithHomeowner: true,
        synced: true,
      },
    ],
    estimate: {
      unitPricingMode: 'square',
      items: [
        {
          id: 'ei-2',
          description: 'Architectural Shingle Tear-Off & Full System Install',
          unit: 'square',
          quantity: 28.5,
          wastePct: 10,
          materialCost: 4250,
          subLaborCost: 2565,
          sellingPrice: 15950,
        },
        {
          id: 'ei-3',
          description: '6" Seamless Aluminum Gutters & Downspouts',
          unit: 'linear_foot',
          quantity: 145,
          wastePct: 5,
          materialCost: 620,
          subLaborCost: 435,
          sellingPrice: 2500,
        },
      ],
      overheadPct: 10,
      hasUpgradeOption: true,
      upgradeLabel: 'Class 4 Impact-Resistant Shingle Upgrade',
      upgradePriceDelta: 2100,
      selectedOption: 'standard',
      depositPct: 40,
      signed: false,
      signedBy: '',
      signedAt: '',
      changeOrders: [],
    },
    actualExpenses: [],
    payments: [],
    neatbooksSyncStatus: 'pending',
  },
  {
    id: 'job-101',
    customerId: 'cust-1',
    propertyId: 'prop-1',
    title: 'Chimney Flashing Leak Repair',
    serviceTemplateId: 'tpl-leak-repair',
    stage: 'Paid & Closed',
    holdStatus: '',
    nextAction: 'Completed — Warranty active',
    nextActionDue: '2024-09-14',
    scheduledDate: '2024-09-14',
    assignedCrew: 'Crew B — Repairs & Flashing',
    depositChecked: true,
    materialsChecked: true,
    isInsurance: false,
    insuranceClaimNum: '',
    adjusterName: '',
    adjusterPhone: '',
    adjusterEmail: '',
    measurements: 'Targeted chimney step-flashing & counter-flashing (12 LF)',
    notes: [
      {
        id: 'n-1',
        text: 'Sealed step flashing and replaced cracked neoprene pipe boot.',
        createdAt: '2024-09-14 10:30 AM',
        synced: true,
      },
    ],
    photos: [
      {
        id: 'p-1',
        phase: 'before',
        checklistId: 'flashing',
        caption: 'Lifted step flashing on north side of chimney',
        url: 'https://images.unsplash.com/photo-1632759145351-1d592919f522?auto=format&fit=crop&w=600&q=80',
        shareWithHomeowner: true,
        synced: true,
      },
      {
        id: 'p-2',
        phase: 'after',
        checklistId: 'flashing',
        caption: 'New aluminum step flashing + high-temp sealant installed',
        url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
        shareWithHomeowner: true,
        synced: true,
      },
    ],
    estimate: {
      unitPricingMode: 'flat',
      items: [
        {
          id: 'ei-1',
          description: 'Chimney Flashing Rebuild & Pipe Boot Replacement',
          unit: 'flat',
          quantity: 1,
          wastePct: 0,
          materialCost: 115,
          subLaborCost: 180,
          sellingPrice: 650,
        },
      ],
      overheadPct: 10,
      hasUpgradeOption: false,
      upgradeLabel: '',
      upgradePriceDelta: 0,
      selectedOption: 'standard',
      depositPct: 100,
      signed: true,
      signedBy: 'Marcus Vance',
      signedAt: '2024-09-12',
      changeOrders: [],
    },
    actualExpenses: [
      {
        id: 'exp-1',
        vendor: 'ABC Supply Co.',
        category: 'Materials',
        amount: 108,
        date: '2024-09-13',
        notes: 'Step flashing coil + pipe boot',
      },
      {
        id: 'exp-2',
        vendor: 'R. Morales Repair Tech',
        category: 'Subcontractor Labor',
        amount: 180,
        date: '2024-09-14',
        notes: 'Half-day chimney seal & flash',
      },
    ],
    payments: [
      {
        id: 'pay-1',
        amount: 650,
        method: 'Check',
        checkNumber: '4419',
        date: '2024-09-14',
      },
    ],
    neatbooksSyncStatus: 'synced',
  },
  {
    id: 'job-103',
    customerId: 'cust-2',
    propertyId: 'prop-2',
    title: 'Wind Damage Inspection & Shingle Repair',
    serviceTemplateId: 'tpl-leak-repair',
    stage: 'New Lead',
    holdStatus: '',
    nextAction: 'Call back & confirm morning inspection',
    nextActionDue: todayStr,
    scheduledDate: todayStr,
    assignedCrew: 'Owner Inspection / Sales',
    depositChecked: false,
    materialsChecked: false,
    isInsurance: false,
    insuranceClaimNum: '',
    adjusterName: '',
    adjusterPhone: '',
    adjusterEmail: '',
    measurements: 'Est. 2-story colonial, steep pitch on front gable',
    notes: [],
    photos: [],
    estimate: {
      unitPricingMode: 'flat',
      items: [],
      overheadPct: 10,
      hasUpgradeOption: false,
      upgradeLabel: '',
      upgradePriceDelta: 0,
      selectedOption: 'standard',
      depositPct: 100,
      signed: false,
      signedBy: '',
      signedAt: '',
      changeOrders: [],
    },
    actualExpenses: [],
    payments: [],
    neatbooksSyncStatus: 'pending',
  },
  {
    id: 'job-104',
    customerId: 'cust-3',
    propertyId: 'prop-3',
    title: 'New Construction Duplex Siding & Trim',
    serviceTemplateId: 'tpl-labor-only',
    stage: 'Approved',
    holdStatus: '',
    nextAction: 'Confirm material drop date with builder',
    nextActionDue: tomorrow,
    scheduledDate: tomorrow,
    assignedCrew: 'Crew C — Seamless Gutters & Siding',
    depositChecked: true,
    materialsChecked: true,
    isInsurance: false,
    insuranceClaimNum: '',
    adjusterName: '',
    adjusterPhone: '',
    adjusterEmail: '',
    measurements: '34 Squares vinyl lap siding + 210 LF aluminum fascia/trim',
    notes: [
      {
        id: 'n-4',
        text: 'Builder supplying siding; Velox supplying fasteners & brake coil.',
        createdAt: 'Dec 08, 2026 11:00 AM',
        synced: true,
      },
    ],
    photos: [],
    estimate: {
      unitPricingMode: 'square',
      items: [
        {
          id: 'ei-4',
          description: 'Lap Siding Labor-Only Installation',
          unit: 'square',
          quantity: 34,
          wastePct: 8,
          materialCost: 240,
          subLaborCost: 3400,
          sellingPrice: 6800,
        },
        {
          id: 'ei-5',
          description: 'Aluminum Fascia & Window Trim Wrap',
          unit: 'linear_foot',
          quantity: 210,
          wastePct: 5,
          materialCost: 310,
          subLaborCost: 630,
          sellingPrice: 1890,
        },
      ],
      overheadPct: 8,
      hasUpgradeOption: false,
      upgradeLabel: '',
      upgradePriceDelta: 0,
      selectedOption: 'standard',
      depositPct: 50,
      signed: true,
      signedBy: 'D. Henderson (Oakridge Builders)',
      signedAt: '2026-12-06',
      changeOrders: [],
    },
    actualExpenses: [
      {
        id: 'exp-3',
        vendor: 'Beacon Building Products',
        category: 'Materials',
        amount: 495,
        date: '2026-12-07',
        notes: 'Trim coil & stainless siding nails',
      },
    ],
    payments: [
      {
        id: 'pay-2',
        amount: 4345,
        method: 'Check',
        checkNumber: '10892',
        date: '2026-12-07',
      },
    ],
    neatbooksSyncStatus: 'pending',
  },
  {
    id: 'job-105',
    customerId: 'cust-4',
    propertyId: 'prop-4',
    title: 'Hail Claim Roof & Gutter Assessment',
    serviceTemplateId: 'tpl-full-roof',
    stage: 'Visit Scheduled',
    holdStatus: '',
    nextAction: 'On-site roof measurement & photo checklist',
    nextActionDue: yesterday,
    scheduledDate: todayStr,
    assignedCrew: 'Owner Inspection / Sales',
    depositChecked: false,
    materialsChecked: false,
    isInsurance: true,
    insuranceClaimNum: 'SF-882910-HAIL',
    adjusterName: 'Trevor Vance (State Farm)',
    adjusterPhone: '(555) 901-3344',
    adjusterEmail: 'trevor.adjuster@example.com',
    measurements: 'Ranch style, ~22 squares est.',
    notes: [],
    photos: [],
    estimate: {
      unitPricingMode: 'square',
      items: [],
      overheadPct: 10,
      hasUpgradeOption: false,
      upgradeLabel: '',
      upgradePriceDelta: 0,
      selectedOption: 'standard',
      depositPct: 40,
      signed: false,
      signedBy: '',
      signedAt: '',
      changeOrders: [],
    },
    actualExpenses: [],
    payments: [],
    neatbooksSyncStatus: 'pending',
  },
];


export const INITIAL_EMAILS = [
  {
    id: 'em-1',
    threadId: 'th-102',
    jobId: 'job-102',
    customerId: 'cust-1',
    direction: 'inbound',
    fromName: 'Marcus Vance',
    fromEmail: 'mvance@example.com',
    toEmail: 'leonel@veloxexteriors.com',
    subject: 'Re: Full Architectural Roof & Seamless Gutters Proposal (#JOB-102)',
    snippet: 'Hey Leonel, thanks for sending over the numbers. Quick question on the Class 4 shingle upgrade...',
    body: 'Hey Leonel,\n\nThanks for sending over the numbers for 722 Birch Ln. Quick question on the Class 4 Impact-Resistant Shingle Upgrade (+$2,100) — does that usually qualify for a homeowner insurance discount, and how soon could Crew A get us on the schedule if we sign today?\n\nThanks,\nMarcus Vance',
    date: 'Today, 10:14 AM',
    unread: true,
    labelName: 'JobForge',
  },
  {
    id: 'em-2',
    threadId: 'th-105',
    jobId: 'job-105',
    customerId: 'cust-4',
    direction: 'inbound',
    fromName: 'Trevor Vance (State Farm)',
    fromEmail: 'trevor.adjuster@example.com',
    toEmail: 'leonel@veloxexteriors.com',
    subject: 'Claim #SF-882910-HAIL — 880 Pine St Roof & Gutter Photos',
    snippet: 'Hi Leonel, I am assigned as the field adjuster for Mike & Amy Cole. Please send over your roof measurement & photo report...',
    body: 'Hi Leonel,\n\nI am assigned as the field adjuster for Mike & Amy Cole (Claim #SF-882910-HAIL at 880 Pine St). Once you complete your on-site inspection today, please reply to this thread with your tear-off/ridge measurements and annotated shingle damage photos so we can review the scope.\n\nBest,\nTrevor Vance\nProperty Claims Adjuster | State Farm',
    date: 'Yesterday, 4:42 PM',
    unread: true,
    labelName: 'JobForge',
  },
  {
    id: 'em-3',
    threadId: 'th-104',
    jobId: 'job-104',
    customerId: 'cust-3',
    direction: 'outbound',
    fromName: 'Leonel (Velox Exteriors)',
    fromEmail: 'leonel@veloxexteriors.com',
    toEmail: 'estimating@oakridgebuilders.com',
    subject: 'Material Drop Confirmation — Oakridge Duplex Lot 4 (1904 Elm Rd)',
    snippet: 'Hi D. Henderson, confirming deposit check #10892 ($4,345) cleared and Crew C is locked in...',
    body: 'Hi D. Henderson,\n\nConfirming deposit check #10892 ($4,345) has been logged and Crew C is locked in for the duplex siding & fascia wrap at 1904 Elm Rd. Please make sure the siding pallets are staged on the driveway pad by 7:30 AM.\n\nBest,\nLeonel\nVelox Exteriors',
    date: 'Dec 07, 2:15 PM',
    unread: false,
    labelName: 'JobForge',
  },
];


export const INITIAL_PRICEBOOK = [
  {
    id: 'pb-1',
    description: 'Architectural Shingle Tear-Off & Full System Install',
    unit: 'square',
    quantity: 1,
    wastePct: 10,
    materialCost: 150,
    subLaborCost: 90,
    sellingPrice: 560,
  },
  {
    id: 'pb-2',
    description: '6" Seamless Aluminum Gutters & Downspouts',
    unit: 'linear_foot',
    quantity: 1,
    wastePct: 5,
    materialCost: 4.25,
    subLaborCost: 3.0,
    sellingPrice: 17.5,
  },
  {
    id: 'pb-3',
    description: 'Ridge Vent Installation',
    unit: 'linear_foot',
    quantity: 1,
    wastePct: 5,
    materialCost: 2.5,
    subLaborCost: 2.0,
    sellingPrice: 11.0,
  },
  {
    id: 'pb-4',
    description: 'Roll-Off Dumpster & Haul-Away Fee',
    unit: 'flat',
    quantity: 1,
    wastePct: 0,
    materialCost: 450,
    subLaborCost: 0,
    sellingPrice: 650,
  },
  {
    id: 'pb-5',
    description: 'OSB Roof Decking Sheet Replacement',
    unit: 'flat',
    quantity: 1,
    wastePct: 0,
    materialCost: 28,
    subLaborCost: 25,
    sellingPrice: 85,
  },
];


export const SAFETY_CHECKLIST_ITEMS = [
  { id: 'harnesses', label: 'Harnesses, Ropes & Anchors Inspected' },
  { id: 'ladders', label: 'Ladders Tied Off & Ground Level Verified' },
  { id: 'dumpster', label: 'Dumpster Pad & Driveway Protection Placed' },
  { id: 'powerlines', label: 'Overhead Power Lines & Obstacles Cleared' },
  { id: 'magnet', label: 'Final Nail Magnet Sweep Scheduled' },
];


export const SUPPLIER_OPTIONS = [
  'Home Depot',
  'Menards',
  'Reese Wholesale',
  'ABC Supply Co.',
  'Beacon Building Products',
  'SRS Distribution',
  'Local Supplier',
];

export const INITIAL_SUBCONTRACTORS = [
  {
    id: 'sub-1',
    name: 'Crew A — Tear-Off & Shingles (R. Morales)',
    trade: 'Roofing',
    phone: '(555) 310-4421',
    defaultRate: '$95 / square',
    w9OnFile: true,
    glExpiration: '2027-06-15',
    wcExpiration: '2027-01-10', // Expiring soon (<30 days alert!)
    payouts: [
      { id: 'sp-1', jobTitle: 'Chimney Flashing Leak Repair', amount: 180, type: 'Base', status: 'Paid', date: '2024-09-14' },
    ],
  },
  {
    id: 'sub-2',
    name: 'Crew B — Repairs & Flashing (J. Carter)',
    trade: 'Repairs & Flashing',
    phone: '(555) 422-8810',
    defaultRate: '$85 / hr or Flat',
    w9OnFile: true,
    glExpiration: '2027-08-22',
    wcExpiration: '2027-08-22',
    payouts: [],
  },
  {
    id: 'sub-3',
    name: 'Crew C — Seamless Gutters & Siding (M. Ortiz)',
    trade: 'Gutters & Siding',
    phone: '(555) 619-3302',
    defaultRate: '$3.00 / LF',
    w9OnFile: false,
    glExpiration: '2026-12-10', // Expired alert!
    wcExpiration: '2027-05-01',
    payouts: [
      { id: 'sp-2', jobTitle: 'New Construction Duplex Siding', amount: 1500, type: 'Draw', status: 'Owed', date: '2026-12-18' },
    ],
  },
];
