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
import React, { useRef, useState, useEffect } from 'react';
import { X, Pencil, MapPin, Type, RotateCcw, Save, Eraser } from 'lucide-react';

export default function RoofSketchpadModal({ isOpen, onClose, aerialUrl, jobTitle, onSaveToPhotos }) {
  const canvasRef = useRef(null);
  const [tool, setTool] = useState('line'); // 'line' | 'hail' | 'wind' | 'label'
  const [color, setColor] = useState('#FFA500');
  const [labelText, setLabelText] = useState('Ridge 42 LF');
  const [isDrawing, setIsDrawing] = useState(false);

  const loadBaseImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (aerialUrl) {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = aerialUrl;
    }
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(loadBaseImage, 50);
    }
  }, [isOpen, aerialUrl]);

  if (!isOpen) return null;

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);

    if (tool === 'hail' || tool === 'wind') {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = tool === 'hail' ? 'rgba(239, 68, 68, 0.85)' : 'rgba(56, 189, 248, 0.85)';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tool === 'hail' ? 'H' : 'W', pos.x, pos.y);
      return;
    }

    if (tool === 'label') {
      ctx.font = 'bold 15px sans-serif';
      const w = ctx.measureText(labelText || 'Note').width + 12;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(pos.x - 4, pos.y - 14, w, 22);
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText || 'Note', pos.x + 2, pos.y - 3);
      return;
    }

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    setIsDrawing(true);
  };

  const handleMove = (e) => {
    if (!isDrawing || tool !== 'line') return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handleUp = () => setIsDrawing(false);

  const handleSave = () => {
    const dataUrl = canvasRef.current.toDataURL('image/png');
    onSaveToPhotos(dataUrl);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-theme-surface border border-white/15 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 bg-theme-bg border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-white">
              Roof Measurement &amp; Damage Sketchpad
            </h3>
            <p className="text-[11px] text-slate-400">{jobTitle}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/10 text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 bg-theme-card border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'line', label: 'Draw Line', icon: Pencil },
              { id: 'hail', label: 'Pin Hail (H)', icon: MapPin },
              { id: 'wind', label: 'Pin Wind (W)', icon: MapPin },
              { id: 'label', label: 'Add Label', icon: Type },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTool(t.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition ${
                    tool === t.id
                      ? 'bg-theme-accent text-theme-accentText'
                      : 'bg-theme-surface text-slate-300 border border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}

            {tool === 'label' && (
              <input
                type="text"
                value={labelText}
                onChange={(e) => setLabelText(e.target.value)}
                placeholder="e.g. Ridge 42 LF"
                className="px-2.5 py-1 rounded-lg bg-theme-surface border border-white/15 text-xs text-white w-36"
              />
            )}

            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-7 w-8 rounded cursor-pointer bg-transparent border border-white/20"
              title="Stroke Color"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadBaseImage}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-slate-300 font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-extrabold"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save to Job Photos</span>
            </button>
          </div>
        </div>

        <div className="p-4 bg-[#070D17] flex items-center justify-center overflow-auto">
          <canvas
            ref={canvasRef}
            width={760}
            height={440}
            onMouseDown={handleDown}
            onMouseMove={handleMove}
            onMouseUp={handleUp}
            onMouseLeave={handleUp}
            onTouchStart={handleDown}
            onTouchMove={handleMove}
            onTouchEnd={handleUp}
            className="max-w-full rounded-xl border border-white/15 cursor-crosshair touch-none"
          />
        </div>
      </div>
    </div>
  );
}
