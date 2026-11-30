import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const DhvaniContext = createContext(null);

export const PRESETS = {
  kamla: {
    name: 'Kamla Devi, 68',
    subtitle: 'Breathless Cardiac / COPD Patient',
    desc: 'Presents with exertional chest tightness for three nights. Pauses 1.5s–3.5s mid-sentence to inhale.',
    timeline: [
      { type: 'speech', text: 'Teen din se', telugu: 'Moodu rojula nunchi', dur: 1200 },
      { type: 'pause', dur: 1100 },
      { type: 'speech', text: 'seene mein dard', telugu: 'gunde noppi', dur: 1500 },
      { type: 'pause', dur: 2500 },
      { type: 'speech', text: 'aur saans phoolti hai', telugu: 'aayasam vastundi', dur: 1600 },
      { type: 'pause', dur: 900 },
      { type: 'speech', text: 'chalne par', telugu: 'nadavatam valla', dur: 900 },
      { type: 'pause', dur: 3200, isFinal: true },
    ],
  },
  fluent: {
    name: 'Ramesh Kumar, 34',
    subtitle: 'Fluent Conversational Speaker',
    desc: 'Normal conversational pacing with brief pauses under 450 ms.',
    timeline: [
      { type: 'speech', text: 'Mera naam Ramesh Kumar hai', telugu: 'Naa peru Ramesh', dur: 1400 },
      { type: 'pause', dur: 350 },
      { type: 'speech', text: 'mujhe dawai ka parcha renewal karwana hai', telugu: 'mandu renewal cheyyali', dur: 1800 },
      { type: 'pause', dur: 2600, isFinal: true },
    ],
  },
};

export const DIALOGUE_COPY = {
  exertion_question: {
    hi: {
      spoken: 'घबराइए मत, मैं सुन रही हूँ। आराम से बताइए।',
      question: 'चलते समय साँस फूलती है क्या?',
      yes: 'हाँ (Yes)',
      no: 'नहीं (No)',
    },
    te: {
      spoken: 'తొందర లేదు, నేను వింటున్నాను. నిదానంగా చెప్పండి.',
      question: 'నడుస్తున్నప్పుడు ఊపిరి ఆడట్లేదా?',
      yes: 'అవును (Yes)',
      no: 'కాదు (No)',
    },
    en: {
      spoken: "Don't worry, I am listening. Take your time.",
      question: 'Does breathlessness worsen when walking?',
      yes: 'Yes',
      no: 'No',
    },
  },
  summary_confirmation: {
    hi: {
      spoken: 'समझ गई। मैंने दर्ज कर लिया है कि तीन दिन से सीने में दर्द है और चलने पर साँस फूलती है।',
      question: 'क्या यह सारांश सही है? डॉक्टर साहब को भेजने से पहले पुष्टि कर दीजिए।',
      yes: 'हाँ, सब सही है (Confirm)',
      no: 'नहीं, कुछ सुधारें (Edit)',
    },
    te: {
      spoken: 'అర్థమైంది. మూడు రోజులుగా ఛాతీలో నొప్పి మరియు నడిస్తే ఆయాసం ఉందని నమోదు చేశాను.',
      question: 'ఈ సారాంశం సరైనదేనా? డాక్టర్ గారికి పంపే ముందు ధృవీకరించండి.',
      yes: 'అవును, సరైనది (Confirm)',
      no: 'కాదు, మార్చండి (Edit)',
    },
    en: {
      spoken: 'Thank you. I noted chest tightness for three days and breathlessness on walking.',
      question: 'Is this intake summary accurate before I send it to your doctor?',
      yes: 'Yes, confirm summary',
      no: 'No, make correction',
    },
  },
  submitted: {
    hi: {
      spoken: 'बहुत अच्छा कमला जी। आपकी पूरी जानकारी डॉक्टर साहब को भेज दी गई है।',
      question: 'आपातकालीन टोकन #A-42 तैयार है। डॉक्टर साहब कुछ ही मिनटों में आपसे मिलेंगे।',
      yes: 'डॉक्टर को भेजा गया',
      no: 'नया सत्र (Reset)',
    },
    te: {
      spoken: 'చాలా మంచిది. మీ సమాచారం డాక్టర్ గారికి పంపబడింది.',
      question: 'అత్యవసర టోకెన్ #A-42 సిద్ధంగా ఉంది. డాక్టర్ గారు త్వరలోనే మిమ్మల్ని చూస్తారు.',
      yes: 'డాక్టర్ గారికి పంపబడింది',
      no: 'కొత్తగా ప్రారంభించండి',
    },
    en: {
      spoken: 'Thank you. Your clinical intake has been submitted directly to the physician queue.',
      question: 'Emergency Token: #A-42 (Priority: URGENT). The doctor will see you in 2 minutes.',
      yes: 'Sent to Doctor',
      no: 'Start New Session',
    },
  },
};

export function DhvaniProvider({ children }) {
  const [language, setLanguageState] = useState('hi');
  const [speakerRole, setSpeakerRole] = useState('patient');
  const [presetKey, setPresetKey] = useState('kamla');
  const [binaryStage, setBinaryStage] = useState('exertion_question');
  const [customCorrection, setCustomCorrection] = useState('');
  const [benchmarkDone, setBenchmarkDone] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [liveSoap, setLiveSoap] = useState(null);
  const [liveReply, setLiveReply] = useState(null);
  const [isProcessingIntake, setIsProcessingIntake] = useState(false);
  const [effortMetrics, setEffortMetrics] = useState({
    rate: 1.2,
    pauseRatio: 48,
    breathGroup: 1.4,
    coughs: 2,
    effortIndex: 72,
    p90: 2500,
    finalWait: 3200,
  });

  const [sarvamConfigured, setSarvamConfigured] = useState(false);
  const [customSarvamKey, setCustomSarvamKey] = useState('');
  const [showSarvamModal, setShowSarvamModal] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [toast, setToast] = useState(null);
  const audioRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    fetch('/api/sarvam/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.configured) setSarvamConfigured(true);
      })
      .catch(() => {});
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const playNeuralLocal = (clipKey, fallbackText, langCode) => {
    const url = `/static/audio/${language}_${clipKey}.mp3`;
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => setIsSpeaking(false);
    audio.onerror = () => fallbackBrowserTTS(fallbackText, langCode);
    audio.play().catch(() => fallbackBrowserTTS(fallbackText, langCode));
  };

  const fallbackBrowserTTS = (text, langCode) => {
    if (!('speechSynthesis' in window)) {
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = langCode;
    utt.rate = 0.9;
    utt.onend = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utt);
  };

  const playStageAudio = async (stageOverride, langOverride) => {
    const activeStage = stageOverride || binaryStage;
    const activeLang = langOverride || language;
    const copy = DIALOGUE_COPY[activeStage]?.[activeLang] || DIALOGUE_COPY.exertion_question[activeLang];
    const text = `${copy.spoken} ${copy.question}`;
    const langCode = activeLang === 'te' ? 'te-IN' : activeLang === 'hi' ? 'hi-IN' : 'en-IN';
    const clipMap = {
      exertion_question: 'exertion',
      summary_confirmation: 'summary',
      submitted: 'submitted',
    };
    const clipKey = clipMap[activeStage] || 'greet';

    stopAudio();
    setIsSpeaking(true);

    if (sarvamConfigured || customSarvamKey) {
      try {
        const payload = { text, language: langCode, speaker: 'meera' };
        if (customSarvamKey) payload.api_key = customSarvamKey;
        const resp = await fetch('/api/sarvam/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.success && data.audio_base64) {
            const audio = new Audio('data:audio/wav;base64,' + data.audio_base64);
            audioRef.current = audio;
            audio.onended = () => setIsSpeaking(false);
            audio.play().catch(() => playNeuralLocal(clipKey, text, langCode));
            return;
          }
        }
      } catch {
        // Fallback to pre-rendered neural Indic MP3
      }
    }

    const url = `/static/audio/${activeLang}_${clipKey}.mp3`;
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => setIsSpeaking(false);
    audio.onerror = () => fallbackBrowserTTS(text, langCode);
    audio.play().catch(() => fallbackBrowserTTS(text, langCode));
  };

  const setLanguage = (lang) => {
    setLanguageState(lang);
    showToast(`Language switched to ${lang === 'hi' ? 'Hindi' : lang === 'te' ? 'Telugu' : 'English'}`);
  };

  const handleBinaryAnswer = (ans) => {
    if (binaryStage === 'submitted') {
      if (ans === 'no') {
        setBinaryStage('exertion_question');
        setCustomCorrection('');
        playStageAudio('exertion_question', language);
        showToast('Started new intake session');
      } else {
        showToast('Intake already dispatched to Priority OPD Queue (Token #A-42)');
      }
      return;
    }

    if (binaryStage === 'summary_confirmation') {
      if (ans === 'yes') {
        setBinaryStage('submitted');
        playStageAudio('submitted', language);
        showToast('Clinical intake verified and dispatched to emergency queue (#A-42).');
      } else {
        const correction = window.prompt(
          language === 'hi'
            ? 'मरीज़ द्वारा संशोधन दर्ज करें:'
            : language === 'te'
            ? 'రోగి సవరణ నమోదు చేయండి:'
            : 'Enter patient correction:',
          language === 'hi'
            ? 'दर्द 2 दिन पहले शुरू हुआ, 3 दिन पहले नहीं'
            : 'Pain started 2 days ago, not 3 days'
        );
        if (correction) {
          setCustomCorrection(correction);
          showToast('Intake note updated with patient correction.');
        }
      }
      return;
    }

    // In exertion_question -> move to summary_confirmation
    setBinaryStage('summary_confirmation');
    playStageAudio('summary_confirmation', language);
  };

  const processAutonomousIntake = async (transcriptText, recordedEvents = [], patientInfo = {}) => {
    const cleanText = (transcriptText || '').trim();
    if (!cleanText) {
      showToast('Please speak or enter your symptoms first.');
      return null;
    }

    setIsProcessingIntake(true);
    setLiveTranscript(cleanText);
    try {
      const resp = await fetch('/api/intake/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_name: patientInfo.name || 'OPD Patient',
          patient_age: patientInfo.age || 45,
          patient_gender: patientInfo.gender || 'Unspecified',
          transcript: cleanText,
          events: recordedEvents,
          language,
          speaker_role: speakerRole,
        }),
      });
      if (!resp.ok) throw new Error('Intake processing failed');
      const data = await resp.json();

      setLiveSoap(data.soap);
      setLiveReply(data.reply);
      setBinaryStage('exertion_question');
      setEffortMetrics({
        rate: data.telemetry.speaking_rate_wps ?? 1.4,
        pauseRatio: data.telemetry.pause_to_speech_ratio_pct ?? 35,
        breathGroup: data.telemetry.avg_breath_group_sec ?? 2.1,
        coughs: data.telemetry.cough_count ?? 0,
        effortIndex: data.telemetry.speech_effort_index ?? 25,
        p90: data.endpointing.p90_pause_ms ?? 1100,
        finalWait: data.endpointing.final_wait_ms ?? 1760,
      });

      const priority = data.soap?.assessment?.suggested_priority || 'ROUTINE';
      showToast(`Autonomous intake processed — Priority: ${priority}`);
      playStageAudio('exertion_question', language);
      return data;
    } catch {
      showToast('Could not reach backend intake engine.');
      return null;
    } finally {
      setIsProcessingIntake(false);
    }
  };

  const resetAll = () => {
    stopAudio();
    setBinaryStage('exertion_question');
    setCustomCorrection('');
    setBenchmarkDone(false);
    setLiveTranscript('');
    setLiveSoap(null);
    setLiveReply(null);
    showToast('Session and pause baseline reset');
  };

  return (
    <DhvaniContext.Provider
      value={{
        language,
        setLanguage,
        speakerRole,
        setSpeakerRole,
        presetKey,
        setPresetKey,
        binaryStage,
        setBinaryStage,
        customCorrection,
        setCustomCorrection,
        benchmarkDone,
        setBenchmarkDone,
        liveTranscript,
        liveSoap,
        liveReply,
        isProcessingIntake,
        processAutonomousIntake,
        effortMetrics,
        setEffortMetrics,
        sarvamConfigured,
        customSarvamKey,
        setCustomSarvamKey,
        setSarvamConfigured,
        showSarvamModal,
        setShowSarvamModal,
        isSpeaking,
        playStageAudio,
        stopAudio,
        handleBinaryAnswer,
        resetAll,
        toast,
        showToast,
      }}
    >
      {children}
    </DhvaniContext.Provider>
  );
}

export function useDhvani() {
  return useContext(DhvaniContext);
}
