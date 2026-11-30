import React from 'react';
import { ShieldCheck, Cpu, Volume2, Activity } from 'lucide-react';
import { useDhvani } from '../context/DhvaniContext';

export default function ArchitecturePage() {
  const { setShowSarvamModal } = useDhvani();

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-8 space-y-4">
        <span className="inline-block px-3 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
          System Architecture &amp; Algorithms
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          How Dhvani Adapts to Breathless Speech &amp; Integrates Sarvam AI
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Dhvani runs 100% locally with zero required API keys using Web Audio DSP and pre-rendered neural Indic voices, while seamlessly upgrading to Sarvam AI Indic models when configured.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-black text-slate-900">1. Online P90 Adaptive Endpointing</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Instead of a fixed 700ms cutoff, Dhvani tracks the rolling 90th-percentile intra-turn pause duration (P90) for each patient:
          </p>
          <div className="p-3 rounded-xl bg-slate-900 text-teal-300 font-mono text-xs overflow-x-auto">
            wait_ms = clamp(1.6 × P90, 900, 3500) + syntax_bonus + effort_bonus
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
            <li><strong>+600 ms Syntax Bonus:</strong> Applied when partial speech ends mid-clause (e.g., "aur", "se", "mein", or lacks terminal verb).</li>
            <li><strong>+400 ms Effort Bonus:</strong> Applied when Speech-Effort Index exceeds 45%.</li>
            <li><strong>ASHA Worker Isolation:</strong> Staff speech is excluded from the patient's P90 baseline.</li>
          </ul>
        </div>

        <div className="surface-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Volume2 className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-black text-slate-900">2. Voice Pipeline: Neural Indic + Sarvam AI</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Where Sarvam AI is used in Dhvani:
          </p>
          <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4">
            <li>
              <strong>Sarvam Bulbul (bulbul:v1):</strong> Called via <code>POST /api/sarvam/tts</code> when{' '}
              <code>SARVAM_API_KEY</code> is set for live regional speech synthesis.
            </li>
            <li>
              <strong>Sarvam Saaras (saaras:v2):</strong> Handles accented / code-mixed Indic ASR in production.
            </li>
            <li>
              <strong>Zero-Key Neural Fallback:</strong> Out-of-the-box, Dhvani plays pre-rendered studio neural voices —{' '}
              <strong>Shruti (te-IN)</strong> for Telugu, <strong>Swara (hi-IN)</strong> for Hindi, and{' '}
              <strong>Neerja (en-IN)</strong> for English.
            </li>
          </ul>
          <button
            onClick={() => setShowSarvamModal(true)}
            className="mt-2 px-4 py-2 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
          >
            Configure Sarvam API Key
          </button>
        </div>

        <div className="surface-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-black text-slate-900">3. Speech-Effort Index (0–100)</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Computes objective acoustic trends relative to the speaker's own baseline:
          </p>
          <div className="p-3 rounded-xl bg-slate-900 text-amber-300 font-mono text-xs overflow-x-auto">
            SEI = min(100, round(45·f_pause + 35·f_rate + 20·f_bg + 5·N_cough))
          </div>
          <p className="text-xs text-slate-500">
            Monitors speaking rate collapse (&lt;2.0 wps), elevated pause ratio (&gt;45%), shortened breath groups, and acoustic cough peaks.
          </p>
        </div>

        <div className="surface-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-black text-slate-900">4. Deterministic Clinical Guardrails</h2>
          <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4">
            <li><strong>Strictly Non-Diagnostic:</strong> Displays "Supportive speech trends only; Dhvani never diagnoses."</li>
            <li><strong>Zero-Hallucination Triage:</strong> No LLM decides emergencies. Deterministic scanners flag "seene mein dard", "gunde noppi", and "chest pain".</li>
            <li><strong>2s Ambient Calibration:</strong> Establishes local energy floor to ignore PHC ceiling fan hum.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
