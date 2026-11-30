import React, { useState } from 'react';
import { AlertTriangle, Copy, Download, Volume2, Check } from 'lucide-react';
import { useDhvani, DIALOGUE_COPY } from '../context/DhvaniContext';
import { UI_TEXT } from '../i18n';

export default function ClinicianPage() {
  const {
    language,
    binaryStage,
    customCorrection,
    liveSoap,
    liveReply,
    effortMetrics,
    playStageAudio,
    handleBinaryAnswer,
    showToast,
  } = useDhvani();

  const t = UI_TEXT[language] || UI_TEXT.en;
  const [planNote, setPlanNote] = useState(
    'Clinician review: verify vitals, SpO2, and symptom duration.'
  );
  const [copied, setCopied] = useState(false);

  const priority = liveSoap?.assessment?.suggested_priority || 'URGENT';
  const matchedFlags = liveSoap?.assessment?.matched_flags || [
    { category: 'Cardiac', keyword: 'seene mein dard', severity: 'High' },
  ];
  const actionNotice =
    liveSoap?.assessment?.action_notice ||
    'Priority escalated to URGENT. Assigned Queue Token #A-42.';

  const nativeSubjective = customCorrection
    ? `"${customCorrection}" (Corrected by patient)`
    : liveSoap?.subjective?.native_transcript
    ? `"${liveSoap.subjective.native_transcript}"`
    : language === 'te'
    ? '"మూడు రోజుల నుంచి గుండె నొప్పి, ఆయాసం వస్తుంది."'
    : language === 'hi'
    ? '"तीन दिन से सीने में दर्द और साँस फूलती है चलने पर।"'
    : '"Chest tightness and breathlessness for three days, worsens upon walking."';

  const englishTranslation =
    liveSoap?.subjective?.english_translation ||
    'Translation: "Chest tightness and breathlessness for 3 days, worsens upon walking."';

  const copy = DIALOGUE_COPY[binaryStage]?.[language] || DIALOGUE_COPY.exertion_question[language];
  const activeSpoken =
    binaryStage === 'exertion_question' && liveReply?.spoken ? liveReply.spoken : copy.spoken;
  const activeQuestion =
    binaryStage === 'exertion_question' && liveReply?.question ? liveReply.question : copy.question;

  const handleCopySoap = () => {
    const note = `CLINICAL INTAKE NOTE (SOAP Format) — Dhvani
Suggested Priority: ${priority}
Patient: ${liveSoap?.patient_header?.name || 'Kamla Devi'}

[SUBJECTIVE]
${nativeSubjective}

[OBJECTIVE — Speech Telemetry Only]
- Speaking Rate: ${effortMetrics.rate} wps
- Pause Ratio: ${effortMetrics.pauseRatio}%
- Breath-Group: ${effortMetrics.breathGroup}s avg
- Speech-Effort Index: ${effortMetrics.effortIndex} / 100

[ASSESSMENT]
${priority} — ${actionNotice}

[PLAN]
${planNote}

Disclaimer: Supportive speech trends only; Dhvani never diagnoses.`;

    navigator.clipboard.writeText(note).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast('SOAP note copied to clipboard');
    });
  };

  const handleDownloadFhir = () => {
    const fhir = liveSoap?.fhir_resource || {
      resourceType: 'ClinicalImpression',
      id: 'dhvani-live-intake',
      status: 'completed',
      effectiveDateTime: new Date().toISOString(),
      summary: nativeSubjective,
      telemetry: effortMetrics,
      priority,
      note: 'Supportive speech trends only; Dhvani never diagnoses.',
    };
    const blob = new Blob([JSON.stringify(fhir, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dhvani_fhir_clinical_impression.json';
    a.click();
    showToast('Downloaded HL7 FHIR ClinicalImpression JSON');
  };

  const stageStep = binaryStage === 'exertion_question' ? 5 : binaryStage === 'summary_confirmation' ? 6 : 7;
  const isUrgent = priority === 'URGENT' || priority === 'ELEVATED';

  return (
    <div className="space-y-6">
      {/* State Stepper & Triage Banner */}
      <section className="surface-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h1 className="text-xl font-black text-slate-900">Doctor's Triage &amp; Dialogue Console</h1>
            <p className="text-xs text-slate-500">
              {liveSoap
                ? 'Live autonomous intake loaded from your recent session'
                : 'Showing Kamla Devi baseline — speak or submit on Patient Kiosk to populate your own live session'}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full font-mono text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Stage {stageStep} / 7
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-7 gap-2 text-center text-[11px] font-mono font-bold">
          {['1. Greeting', '2. Listening', '3. Effort Rising', '4. Simplified', '5. Triage', '6. Summary', '7. Readback'].map(
            (label, idx) => {
              const num = idx + 1;
              const active = num === stageStep;
              const done = num < stageStep;
              return (
                <div
                  key={label}
                  className={`p-2 rounded-xl border ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : done
                      ? 'bg-slate-50 text-slate-900 border-slate-200'
                      : 'bg-white text-slate-400 border-slate-100'
                  }`}
                >
                  {label}
                </div>
              );
            }
          )}
        </div>

        <div
          className={`p-4 border-2 rounded-2xl flex flex-wrap items-center justify-between gap-3 ${
            isUrgent ? 'bg-orange-50 border-orange-400' : 'bg-teal-50 border-teal-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full text-white flex items-center justify-center shrink-0 ${
                isUrgent ? 'bg-orange-600' : 'bg-teal-600'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <strong className="text-sm font-black text-slate-900 block">
                {matchedFlags.length > 0
                  ? `Red Flag Match: "${matchedFlags.map((f) => f.keyword).join(', ')}"`
                  : 'Deterministic Triage: No Emergency Red Flags Detected'}
              </strong>
              <span className="text-xs text-slate-700">{actionNotice}</span>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-white font-mono font-black text-xs ${
              isUrgent ? 'bg-orange-600' : 'bg-teal-600'
            }`}
          >
            PRIORITY: {priority}
          </span>
        </div>

        {/* Interactive Readback Prompt */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase text-slate-500">Current Patient Prompt</span>
            <button
              onClick={() => playStageAudio(binaryStage, language)}
              className="text-xs font-bold text-teal-700 hover:underline flex items-center gap-1"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Listen / Replay</span>
            </button>
          </div>
          <p className="text-base font-black text-slate-900">"{activeSpoken}"</p>
          <p className="text-sm font-bold text-teal-700">"{activeQuestion}"</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => handleBinaryAnswer('yes')}
              className="px-5 py-2 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
            >
              {copy.yes}
            </button>
            <button
              onClick={() => handleBinaryAnswer('no')}
              className="px-5 py-2 rounded-full bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold transition"
            >
              {copy.no}
            </button>
          </div>
        </div>
      </section>

      {/* SOAP Card */}
      <section className={`surface-card p-6 sm:p-7 border-l-4 space-y-4 ${isUrgent ? 'border-l-orange-500' : 'border-l-teal-600'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">{t.soapTitle}</h2>
            <p className="text-xs text-slate-500">Auto-populated from patient voice intake and acoustic telemetry</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleCopySoap}
              className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copied ? 'Copied' : t.copySoap}</span>
            </button>
            <button
              onClick={handleDownloadFhir}
              className="px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadFhir}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <strong className="text-slate-900 font-mono uppercase block">S — Subjective (Patient&apos;s Words)</strong>
            <p className="text-slate-900 font-black text-sm">{nativeSubjective}</p>
            <p className="text-slate-500 italic text-xs">{englishTranslation}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 font-mono">
            <strong className="text-slate-900 font-sans uppercase block">O — Objective (Speech Telemetry Only)</strong>
            <ul className="text-slate-700 space-y-1">
              <li>• Speaking Rate: <strong>{effortMetrics.rate} wps</strong></li>
              <li>• Pause Ratio: <strong>{effortMetrics.pauseRatio}%</strong></li>
              <li>• Breath-Group: <strong>{effortMetrics.breathGroup}s average</strong></li>
              <li>• Speech-Effort Index: <strong className="text-orange-600">{effortMetrics.effortIndex} / 100</strong></li>
            </ul>
          </div>

          <div className={`p-4 rounded-xl border space-y-1.5 ${isUrgent ? 'bg-orange-50/70 border-orange-200' : 'bg-teal-50/60 border-teal-200'}`}>
            <strong className={`font-mono uppercase block ${isUrgent ? 'text-orange-700' : 'text-teal-700'}`}>
              A — Assessment (Deterministic Triage)
            </strong>
            <p className="font-bold text-slate-900">
              Suggested Priority: <span className={isUrgent ? 'text-orange-600' : 'text-teal-700'}>{priority}</span>
            </p>
            <p className="text-slate-700">{actionNotice}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <strong className="text-slate-600 font-mono uppercase block">P — Plan (Clinician Note)</strong>
            <textarea
              value={planNote}
              onChange={(e) => setPlanNote(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-teal-500 h-16"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
