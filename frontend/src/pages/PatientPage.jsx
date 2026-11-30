import React from 'react';
import { Link } from 'react-router-dom';
import { Mic, Check, X, Volume2, ArrowRight } from 'lucide-react';
import { useDhvani, DIALOGUE_COPY } from '../context/DhvaniContext';

export default function PatientPage() {
  const {
    language,
    setLanguage,
    binaryStage,
    isSpeaking,
    playStageAudio,
    handleBinaryAnswer,
  } = useDhvani();

  const copy = DIALOGUE_COPY[binaryStage]?.[language] || DIALOGUE_COPY.exertion_question[language];

  const listeningLabel =
    language === 'te'
      ? 'Dhvani is listening • ధ్వని వింటుంది'
      : language === 'hi'
      ? 'Dhvani is listening • ध्वनि सुन रही है'
      : 'Dhvani is listening • Speak at your own pace';

  return (
    <div className="max-w-2xl mx-auto py-4 space-y-6 text-center">
      <div className="surface-card p-6 sm:p-10 space-y-7">
        {/* Language Switcher */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
            Language / भाषा / భాష
          </span>
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100 border border-slate-200">
            {[
              { code: 'hi', label: 'हिन्दी (Hindi)' },
              { code: 'te', label: 'తెలుగు (Telugu)' },
              { code: 'en', label: 'English' },
            ].map((item) => (
              <button
                key={item.code}
                onClick={() => setLanguage(item.code)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition ${
                  language === item.code
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-xs font-mono font-bold text-teal-700">
          <span className="w-2 h-2 rounded-full bg-teal-600 animate-ping" />
          <span>{listeningLabel}</span>
        </div>

        {/* Breathing / Speaking Orb */}
        <div className="py-3 flex items-center justify-center">
          <button
            onClick={() => playStageAudio(binaryStage, language)}
            className={`w-40 h-40 rounded-full bg-gradient-to-tr from-[#0D9488] to-[#2563EB] flex items-center justify-center shadow-xl shadow-teal-600/20 cursor-pointer transition ${
              isSpeaking ? 'orb-ripple' : 'orb-breathing'
            }`}
            title="Tap to hear Dhvani speak"
          >
            <div className="w-28 h-28 rounded-full bg-white flex items-center justify-center shadow-inner">
              <Mic className="w-11 h-11 text-teal-600" />
            </div>
          </button>
        </div>

        {/* Prompt Text */}
        <div className="space-y-3">
          <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
            "{copy.spoken}"
          </p>
          <p className="text-lg sm:text-xl font-bold text-teal-700">
            "{copy.question}"
          </p>

          <div className="pt-1 flex justify-center">
            <button
              onClick={() => playStageAudio(binaryStage, language)}
              className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Volume2 className="w-4 h-4 text-teal-600" />
              <span>Listen / Replay Voice</span>
            </button>
          </div>
        </div>

        {/* Large Accessible Yes/No Touch Targets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-md mx-auto pt-2">
          <button
            onClick={() => handleBinaryAnswer('yes')}
            className="min-h-[68px] px-6 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-black text-xl shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2.5 active:scale-95 transition"
          >
            <Check className="w-6 h-6" />
            <span>{copy.yes}</span>
          </button>
          <button
            onClick={() => handleBinaryAnswer('no')}
            className="min-h-[68px] px-6 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-black text-xl shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2.5 active:scale-95 transition"
          >
            <X className="w-6 h-6" />
            <span>{copy.no}</span>
          </button>
        </div>

        {binaryStage === 'submitted' && (
          <div className="pt-4 border-t border-slate-100 flex justify-center">
            <Link
              to="/clinician"
              className="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 transition"
            >
              <span>View Doctor's SOAP Note (#A-42)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        <p className="text-xs text-slate-500 font-mono">
          Tap a button or speak naturally. Dhvani waits for your breath.
        </p>
      </div>
    </div>
  );
}
