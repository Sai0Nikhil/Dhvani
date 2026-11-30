import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Mic, MicOff, Check, X, Volume2, ArrowRight, Send } from 'lucide-react';
import { useDhvani, DIALOGUE_COPY } from '../context/DhvaniContext';

export default function PatientPage() {
  const {
    language,
    setLanguage,
    binaryStage,
    isSpeaking,
    liveTranscript,
    liveReply,
    liveSoap,
    isProcessingIntake,
    processAutonomousIntake,
    playStageAudio,
    handleBinaryAnswer,
    showToast,
  } = useDhvani();

  const [isRecording, setIsRecording] = useState(false);
  const [draftText, setDraftText] = useState('');
  const recognitionRef = useRef(null);
  const startTsRef = useRef(null);
  const lastChunkTsRef = useRef(null);
  const eventsRef = useRef([]);

  const defaultCopy = DIALOGUE_COPY[binaryStage]?.[language] || DIALOGUE_COPY.exertion_question[language];
  const activeSpoken =
    binaryStage === 'exertion_question' && liveReply?.spoken ? liveReply.spoken : defaultCopy.spoken;
  const activeQuestion =
    binaryStage === 'exertion_question' && liveReply?.question ? liveReply.question : defaultCopy.question;

  const listeningLabel = isRecording
    ? 'Listening to your microphone... Pause naturally to breathe'
    : language === 'te'
    ? 'Dhvani is ready • ధ్వని వినడానికి సిద్ధంగా ఉంది'
    : language === 'hi'
    ? 'Dhvani is ready • ध्वनि सुनने के लिए तैयार है'
    : 'Dhvani is ready • Speak or type your symptoms';

  const startLiveVoiceIntake = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Live SpeechRecognition unavailable in this browser — type your symptoms below.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;

    eventsRef.current = [];
    startTsRef.current = Date.now();
    lastChunkTsRef.current = Date.now();
    let finalTranscript = '';

    rec.onresult = (event) => {
      const now = Date.now();
      const gap = now - lastChunkTsRef.current;
      if (gap > 650 && eventsRef.current.length > 0) {
        eventsRef.current.push({ type: 'pause', duration_ms: gap });
      }
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          const text = res[0].transcript.trim();
          finalTranscript = `${finalTranscript} ${text}`.trim();
          eventsRef.current.push({
            type: 'speech',
            duration_ms: Math.max(text.split(' ').length * 450, 600),
            text,
          });
        } else {
          interim += res[0].transcript;
        }
      }
      lastChunkTsRef.current = now;
      setDraftText(`${finalTranscript} ${interim}`.trim());
    };

    rec.onerror = () => {
      setIsRecording(false);
      showToast('Microphone stopped — you can edit or submit your text below.');
    };

    rec.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = rec;
    rec.start();
    setIsRecording(true);
    showToast(`Listening in ${rec.lang} — speak at your own pace`);
  };

  const stopLiveVoiceIntake = async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
    if (draftText.trim()) {
      await processAutonomousIntake(draftText, eventsRef.current);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!draftText.trim()) return;
    await processAutonomousIntake(draftText, eventsRef.current);
  };

  return (
    <div className="max-w-2xl mx-auto py-4 space-y-6 text-center">
      <div className="surface-card p-6 sm:p-8 space-y-6">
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
          <span className={`w-2 h-2 rounded-full ${isRecording ? 'bg-rose-600 animate-ping' : 'bg-teal-600 animate-pulse'}`} />
          <span>{listeningLabel}</span>
        </div>

        {/* Interactive Mic Orb */}
        <div className="py-2 flex flex-col items-center justify-center gap-3">
          <button
            onClick={isRecording ? stopLiveVoiceIntake : startLiveVoiceIntake}
            className={`w-36 h-36 rounded-full flex items-center justify-center shadow-xl cursor-pointer transition ${
              isRecording
                ? 'bg-gradient-to-tr from-rose-600 to-orange-500 orb-ripple shadow-rose-500/25'
                : isSpeaking
                ? 'bg-gradient-to-tr from-[#0D9488] to-[#2563EB] orb-ripple shadow-teal-600/20'
                : 'bg-gradient-to-tr from-[#0D9488] to-[#2563EB] orb-breathing shadow-teal-600/20'
            }`}
            title={isRecording ? 'Tap to finish speaking' : 'Tap to speak into microphone'}
          >
            <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-inner">
              {isRecording ? <MicOff className="w-10 h-10 text-rose-600" /> : <Mic className="w-10 h-10 text-teal-600" />}
            </div>
          </button>
          <span className="text-xs font-bold text-slate-600">
            {isRecording ? 'Tap orb to finish speaking & analyze' : 'Tap orb to speak your symptoms live'}
          </span>
        </div>

        {/* Real Input / Live Transcript Box */}
        <form onSubmit={handleManualSubmit} className="space-y-2 text-left">
          <label className="text-[11px] font-mono font-bold uppercase text-slate-500 block">
            Your Live Voice / Symptom Input (Any Language):
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder='e.g. "I have chest pain and trouble breathing" or "seene mein dard" or "3 days fever"'
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              disabled={isProcessingIntake}
              className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isProcessingIntake ? 'Analyzing...' : 'Analyze'}</span>
            </button>
          </div>
          {liveTranscript && (
            <p className="text-xs font-mono text-teal-700 pt-1">
              Captured: "{liveTranscript}" • Priority:{' '}
              <strong>{liveSoap?.assessment?.suggested_priority || 'ROUTINE'}</strong>
            </p>
          )}
        </form>

        {/* Agent Response */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <p className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
            "{activeSpoken}"
          </p>
          <p className="text-base sm:text-lg font-bold text-teal-700">
            "{activeQuestion}"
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-md mx-auto">
          <button
            onClick={() => handleBinaryAnswer('yes')}
            className="min-h-[64px] px-6 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-black text-lg shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <Check className="w-5 h-5" />
            <span>{defaultCopy.yes}</span>
          </button>
          <button
            onClick={() => handleBinaryAnswer('no')}
            className="min-h-[64px] px-6 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-black text-lg shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <X className="w-5 h-5" />
            <span>{defaultCopy.no}</span>
          </button>
        </div>

        {(liveSoap || binaryStage === 'submitted') && (
          <div className="pt-4 border-t border-slate-100 flex justify-center">
            <Link
              to="/clinician"
              className="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 transition"
            >
              <span>View Generated Doctor SOAP Note</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
