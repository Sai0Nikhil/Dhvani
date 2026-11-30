import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useDhvani } from '../context/DhvaniContext';

export default function SarvamModal() {
  const {
    showSarvamModal,
    setShowSarvamModal,
    customSarvamKey,
    setCustomSarvamKey,
    showToast,
  } = useDhvani();
  const [inputKey, setInputKey] = useState(customSarvamKey);

  if (!showSarvamModal) return null;

  const handleSave = () => {
    const trimmed = inputKey.trim();
    setCustomSarvamKey(trimmed);
    setShowSarvamModal(false);
    showToast(trimmed ? 'Sarvam AI key saved for this session' : 'Using Zero-Key Neural Indic voices');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-lg font-black text-slate-900">Voice Engine &amp; Sarvam AI Integration</h3>
            <p className="text-xs text-slate-500">How Dhvani speaks Telugu, Hindi, and English</p>
          </div>
          <button
            onClick={() => setShowSarvamModal(false)}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <strong className="text-slate-900 block">1. Zero-Key Neural Indic Voices (Active by Default)</strong>
            <span>
              Even with zero API keys, Dhvani plays pre-rendered neural regional voices:{' '}
              <strong>Shruti (te-IN)</strong> for Telugu, <strong>Swara (hi-IN)</strong> for Hindi, and{' '}
              <strong>Neerja (en-IN)</strong> for Indian English.
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1">
            <strong className="text-teal-800 block">2. Sarvam AI Cloud Pipeline (Optional Live API)</strong>
            <span>
              Where Sarvam is used: <strong>Sarvam Bulbul (bulbul:v1)</strong> synthesizes live regional speech via{' '}
              <code>/api/sarvam/tts</code>, and <strong>Sarvam Saaras (saaras:v2)</strong> handles Indic speech-to-text
              when <code>SARVAM_API_KEY</code> is set.
            </span>
          </div>

          <div className="space-y-1.5 pt-1">
            <label className="text-[11px] font-mono font-bold uppercase text-slate-500 block">
              Test with your own Sarvam API Key (Optional):
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="Paste SARVAM_API_KEY here (optional)"
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold text-xs hover:bg-teal-700 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
