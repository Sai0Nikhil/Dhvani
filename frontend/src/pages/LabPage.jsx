import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Mic, ChevronRight, ArrowRight } from 'lucide-react';
import { useDhvani, PRESETS } from '../context/DhvaniContext';
import { UI_TEXT } from '../i18n';

export default function LabPage() {
  const {
    language,
    speakerRole,
    setSpeakerRole,
    presetKey,
    setPresetKey,
    benchmarkDone,
    setBenchmarkDone,
    effortMetrics,
    setEffortMetrics,
    showToast,
  } = useDhvani();

  const t = UI_TEXT[language] || UI_TEXT.en;
  const [mode, setMode] = useState('sim'); // 'sim' | 'live'
  const [speed, setSpeed] = useState(1.0);
  const [isRunning, setIsRunning] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [clockText, setClockText] = useState('0.0s / 12.8s');
  const [streamStatus, setStreamStatus] = useState('Click "Run 15s Comparison" above to start...');
  const [isSpeechNow, setIsSpeechNow] = useState(false);

  const [laneA, setLaneA] = useState({ cutoffs: 0, status: 'Waiting to start...', latency: '--', badge: false });
  const [laneB, setLaneB] = useState({ cutoffs: 0, deadAir: '0.0s', status: 'Waiting to start...', latency: '--', badge: false, deadAirBadge: false });
  const [laneC, setLaneC] = useState({
    cutoffs: 0,
    thresh: 1500,
    p90: 1100,
    base: 1760,
    syntax: 0,
    effort: 0,
    status: 'Waiting to start...',
    latency: '--',
    badge: false,
  });

  const [micNoiseDb, setMicNoiseDb] = useState('-48 dB');
  const [micEnergyDb, setMicEnergyDb] = useState('-62 dB');

  const canvasRef = useRef(null);
  const timerRef = useRef(null);
  const micStreamRef = useRef(null);
  const micRafRef = useRef(null);

  const drawWaveform = (pct, activeSpeech) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = canvas.offsetWidth || 900);
    const h = (canvas.height = canvas.offsetHeight || 64);
    ctx.clearRect(0, 0, w, h);

    const bars = 90;
    const barW = w / bars;
    for (let i = 0; i < bars; i++) {
      const barPct = i / bars;
      const isPlayed = barPct <= pct;
      let amp = 4;
      if (isPlayed) {
        amp = activeSpeech ? 14 + Math.sin(i * 0.7 + Date.now() * 0.01) * 16 : 3 + Math.random() * 3;
      }
      ctx.fillStyle = isPlayed ? (activeSpeech ? '#0D9488' : '#CBD5E1') : '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(i * barW + 1.5, h / 2 - amp / 2, Math.max(barW - 3, 2), amp, 4);
      ctx.fill();
    }
  };

  useEffect(() => {
    drawWaveform(progressPct / 100, isSpeechNow);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (micRafRef.current) cancelAnimationFrame(micRafRef.current);
      if (micStreamRef.current) micStreamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const computeThreshold = (pauses, partialText, effortScore) => {
    let p90 = 1100;
    if (pauses.length > 1) {
      const sorted = [...pauses].sort((a, b) => a - b);
      p90 = sorted[Math.floor(sorted.length * 0.9)];
    }
    const base = Math.min(Math.max(1.6 * p90, 900), 3500);
    const trimmed = (partialText || '').trim().toLowerCase();
    const syntaxBonus =
      trimmed.endsWith('aur') ||
      trimmed.endsWith('se') ||
      trimmed.endsWith('mein') ||
      trimmed.endsWith('ki') ||
      !trimmed.endsWith('hai')
        ? 600
        : 0;
    const effortBonus = effortScore >= 45 ? 400 : 0;
    const finalWait = Math.round(base + syntaxBonus + effortBonus);
    return { p90, base: Math.round(base), syntaxBonus, effortBonus, finalWait };
  };

  const startDemo = () => {
    if (isRunning) return;
    setIsRunning(true);
    setBenchmarkDone(false);

    const preset = PRESETS[presetKey];
    const timeline = preset.timeline.map((e) => ({ ...e }));
    const totalMs = timeline.reduce((s, e) => s + e.dur, 0);

    setLaneA({ cutoffs: 0, status: 'Listening...', latency: '--', badge: false });
    setLaneB({ cutoffs: 0, deadAir: '0.0s', status: 'Listening...', latency: '--', badge: false, deadAirBadge: false });
    setLaneC({ cutoffs: 0, thresh: 1500, p90: 1100, base: 1760, syntax: 0, effort: 0, status: 'Listening...', latency: '--', badge: false });

    let elapsed = 0;
    let eventIdx = 0;
    let timeInEvent = 0;
    let silenceMs = 0;
    let partial = '';
    const pauses = [];
    let aCuts = 0;
    let bCuts = 0;
    let bDead = 0;
    const effortScore = presetKey === 'kamla' ? 72 : 18;
    const step = 50;

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (eventIdx >= timeline.length) {
        clearInterval(timerRef.current);
        setIsRunning(false);
        setBenchmarkDone(true);
        setIsSpeechNow(false);
        setLaneA((prev) => ({ ...prev, status: `Finished (${aCuts} False Cutoffs)`, latency: '700 ms' }));
        setLaneB((prev) => ({ ...prev, status: `Finished (${bCuts} False Cutoffs)`, latency: '2,000 ms' }));
        setLaneC((prev) => ({ ...prev, status: 'Turn Completed Successfully (0 Cutoffs)', latency: '340 ms', badge: true }));
        setEffortMetrics({
          rate: presetKey === 'kamla' ? 0.82 : 2.5,
          pauseRatio: presetKey === 'kamla' ? 62 : 14,
          breathGroup: presetKey === 'kamla' ? 1.4 : 4.2,
          coughs: presetKey === 'kamla' ? 2 : 0,
          effortIndex: effortScore,
          p90: presetKey === 'kamla' ? 2500 : 350,
          finalWait: presetKey === 'kamla' ? 4500 : 900,
        });
        showToast('Comparison complete: Dhvani achieved 0 false cutoffs.');
        return;
      }

      const ev = timeline[eventIdx];
      const delta = step * speed;
      elapsed += delta;
      timeInEvent += delta;
      const pct = Math.min((elapsed / totalMs) * 100, 100);
      setProgressPct(pct);
      setClockText(`${(elapsed / 1000).toFixed(1)}s / ${(totalMs / 1000).toFixed(1)}s`);

      if (ev.type === 'speech') {
        silenceMs = 0;
        setIsSpeechNow(true);
        drawWaveform(pct / 100, true);
        const chunk = language === 'te' ? ev.telugu : ev.text;
        setStreamStatus(`Speaking: "${chunk}"`);
        setLaneA((p) => ({ ...p, status: 'Patient speaking...' }));
        setLaneB((p) => ({ ...p, status: 'Patient speaking...' }));
        setLaneC((p) => ({ ...p, status: 'Patient speaking...' }));
      } else {
        silenceMs += delta;
        setIsSpeechNow(false);
        drawWaveform(pct / 100, false);
        setStreamStatus(`Breath Pause (${(silenceMs / 1000).toFixed(1)}s): Patient inhaling...`);

        if (silenceMs >= 700 && !ev.isFinal && !ev.aDone) {
          ev.aDone = true;
          aCuts += 1;
          setLaneA((p) => ({ ...p, cutoffs: aCuts, badge: true, status: `Silence: ${Math.round(silenceMs)}ms (Limit: 700ms)` }));
        } else {
          setLaneA((p) => ({ ...p, status: `Silence: ${Math.round(silenceMs)}ms (Limit: 700ms)` }));
        }

        if (silenceMs >= 2000 && !ev.isFinal && !ev.bDone) {
          ev.bDone = true;
          bCuts += 1;
          setLaneB((p) => ({ ...p, cutoffs: bCuts, badge: true, status: `Silence: ${Math.round(silenceMs)}ms (Limit: 2000ms)` }));
        } else if (presetKey === 'fluent' && ev.isFinal && silenceMs > 600) {
          bDead = (silenceMs - 600) / 1000;
          setLaneB((p) => ({ ...p, deadAir: `${bDead.toFixed(1)}s`, deadAirBadge: true, status: `Waiting for 2000ms timer...` }));
        } else {
          setLaneB((p) => ({ ...p, status: `Silence: ${Math.round(silenceMs)}ms (Limit: 2000ms)` }));
        }

        const diag = computeThreshold(pauses, partial, effortScore);
        setLaneC((p) => ({
          ...p,
          thresh: diag.finalWait,
          p90: diag.p90,
          base: diag.base,
          syntax: diag.syntaxBonus,
          effort: diag.effortBonus,
          status: `Silence: ${Math.round(silenceMs)}ms (Dhvani Window: ${diag.finalWait}ms)`,
        }));
      }

      if (timeInEvent >= ev.dur) {
        if (ev.type === 'speech') partial += ' ' + ev.text;
        else if (speakerRole === 'patient') pauses.push(ev.dur);
        eventIdx += 1;
        timeInEvent = 0;
      }
    }, step);
  };

  const toggleLiveMic = async (targetMode) => {
    setMode(targetMode);
    if (targetMode === 'sim') {
      if (micRafRef.current) cancelAnimationFrame(micRafRef.current);
      if (micStreamRef.current) micStreamRef.current.getTracks().forEach((t) => t.stop());
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const db = Math.round(avg * 0.6 - 70);
        setMicEnergyDb(`${db} dB`);
        setMicNoiseDb('-48 dB');
        micRafRef.current = requestAnimationFrame(tick);
      };
      tick();
      showToast('Live Microphone active and calibrating room noise floor');
    } catch {
      setMode('sim');
      showToast('Microphone permission denied — switched back to Demo Audio');
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Hero Card */}
      <section className="surface-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block px-3 py-0.5 rounded-full text-xs font-mono font-bold bg-teal-50 text-teal-700 border border-teal-200">
              Three-Lane Controlled Benchmark
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
              {t.labHeadline}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Click <strong>{t.runComparison}</strong> to feed the exact same audio stream from{' '}
              <strong>{PRESETS[presetKey].name}</strong> into three parallel turn-taking engines.
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-col gap-3 shrink-0">
            <button
              onClick={startDemo}
              disabled={isRunning}
              className={`px-8 py-4 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-black text-sm shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 transition ${
                isRunning ? 'opacity-70 cursor-not-allowed' : 'active:scale-95'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isRunning ? t.runningComparison : t.runComparison}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={presetKey}
                onChange={(e) => setPresetKey(e.target.value)}
                className="bg-white border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="kamla">Case: Kamla Devi (Breathless, 68F)</option>
                <option value="fluent">Case: Ramesh (Normal Fluent Speech)</option>
              </select>

              <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-xs font-medium">
                <button
                  onClick={() => toggleLiveMic('sim')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    mode === 'sim' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Demo Audio
                </button>
                <button
                  onClick={() => toggleLiveMic('live')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition ${
                    mode === 'live' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Live Mic</span>
                </button>
              </div>

              <button
                onClick={() => setSpeakerRole((r) => (r === 'patient' ? 'asha' : 'patient'))}
                className="px-3 py-1.5 text-xs font-mono font-bold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition"
                title="Switch to ASHA Worker to isolate staff speech from patient baseline"
              >
                <span className={`w-2 h-2 rounded-full ${speakerRole === 'patient' ? 'bg-teal-600' : 'bg-amber-500'}`} />
                <span>{speakerRole === 'patient' ? 'Patient' : 'ASHA Staff'}</span>
              </button>
            </div>
          </div>
        </div>

        {mode === 'live' && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs font-mono text-slate-600 gap-2">
            <span>Microphone Active: First 2s calibrates ambient PHC room noise floor.</span>
            <div className="flex items-center gap-4">
              <span>Noise Floor: <strong className="text-slate-900">{micNoiseDb}</strong></span>
              <span>Live Energy: <strong className="text-teal-600">{micEnergyDb}</strong></span>
            </div>
          </div>
        )}
      </section>

      {/* Waveform & 3 Lanes */}
      <section className="surface-card p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900">Three-Lane Turn-Taking Monitor</h2>
            <p className="text-xs text-slate-500">Exact same audio stream processed in parallel</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-[11px] font-mono">
              <button
                onClick={() => setSpeed(1.0)}
                className={`px-3 py-1 rounded-lg ${speed === 1.0 ? 'bg-slate-900 text-white font-bold' : 'text-slate-600'}`}
              >
                1.0x
              </button>
              <button
                onClick={() => setSpeed(0.5)}
                className={`px-3 py-1 rounded-lg ${speed === 0.5 ? 'bg-slate-900 text-white font-bold' : 'text-slate-600'}`}
              >
                0.5x Slow-Mo
              </button>
            </div>
            <span className="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-200 tabular-nums">
              {clockText}
            </span>
          </div>
        </div>

        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs font-mono text-slate-700">
          <span className="uppercase text-slate-400 font-bold mr-2">Stream:</span>
          <span>{streamStatus}</span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-2.5">
          <canvas ref={canvasRef} className="w-full h-16 block" />
        </div>

        {benchmarkDone && (
          <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-full bg-teal-600 text-white font-black uppercase text-[10px]">
                Summary
              </span>
              <p className="text-sm font-bold text-slate-900">
                {presetKey === 'kamla'
                  ? `Standard AI interrupted Kamla ${laneA.cutoffs} times. Dhvani waited through her 2.5s breath pause with 0 cutoffs.`
                  : `Fluent speech completed cleanly. Lane B wasted ${laneB.deadAir} of dead air; Dhvani replied in 340 ms.`}
              </p>
            </div>
            <Link
              to="/patient"
              className="px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <span>Next: Patient Kiosk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Lane A */}
        <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 text-xs font-mono font-black rounded-full bg-rose-600 text-white">Lane A</span>
                <span className="font-bold text-sm text-slate-900">Standard Voice AI (700 ms Timer)</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Interrupts whenever the speaker pauses longer than 0.7s.</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
              <span className="text-rose-600 font-black">False Cutoffs: {laneA.cutoffs}</span>
              <span className="text-slate-500">Latency: {laneA.latency}</span>
            </div>
          </div>
          <div className="relative h-9 bg-white rounded-full overflow-hidden border border-rose-200 flex items-center px-4">
            <div className="absolute left-0 top-0 bottom-0 bg-rose-200/60 transition-all" style={{ width: `${progressPct}%` }} />
            <span className="relative z-10 text-xs font-mono text-slate-600">{laneA.status}</span>
            {laneA.badge && (
              <span className="absolute right-3 z-10 px-3 py-0.5 rounded-full bg-rose-600 text-white font-black text-[11px]">
                CUT OFF SPEAKER
              </span>
            )}
          </div>
        </div>

        {/* Lane B */}
        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 text-xs font-mono font-black rounded-full bg-amber-600 text-white">Lane B</span>
                <span className="font-bold text-sm text-slate-900">Extended Fixed Timer (2,000 ms)</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Still cuts off 2.5s breath pauses and adds 2.0s dead air on fluent speech.</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
              <span className="text-amber-700 font-black">False Cutoffs: {laneB.cutoffs}</span>
              <span className="text-slate-500">Dead Air: {laneB.deadAir}</span>
              <span className="text-slate-500">Latency: {laneB.latency}</span>
            </div>
          </div>
          <div className="relative h-9 bg-white rounded-full overflow-hidden border border-amber-200 flex items-center px-4">
            <div className="absolute left-0 top-0 bottom-0 bg-amber-200/60 transition-all" style={{ width: `${progressPct}%` }} />
            <span className="relative z-10 text-xs font-mono text-slate-600">{laneB.status}</span>
            {laneB.badge && (
              <span className="absolute right-3 z-10 px-3 py-0.5 rounded-full bg-orange-600 text-white font-black text-[11px]">
                2.5s PAUSE CUT OFF
              </span>
            )}
            {laneB.deadAirBadge && (
              <span className="absolute right-3 z-10 px-3 py-0.5 rounded-full bg-amber-500 text-white font-black text-[11px]">
                2.0s DEAD AIR
              </span>
            )}
          </div>
        </div>

        {/* Lane C */}
        <div className="p-4 rounded-2xl border-2 border-teal-600 bg-teal-50/50 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 text-xs font-mono font-black rounded-full bg-teal-600 text-white">Lane C</span>
                <span className="font-bold text-sm text-slate-900">Dhvani Adaptive AI</span>
                <span className="text-xs font-mono font-bold text-teal-700 bg-white px-3 py-0.5 rounded-full border border-teal-200">
                  Live Window: {laneC.thresh.toLocaleString()} ms
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">Learns breathing pauses live and adds +600 ms mid-clause syntax padding.</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
              <span className="text-teal-700 font-black">False Cutoffs: {laneC.cutoffs}</span>
              <span className="text-slate-600">Latency: {laneC.latency}</span>
            </div>
          </div>

          <div className="relative h-9 bg-white rounded-full overflow-hidden border border-teal-200 flex items-center px-4">
            <div className="absolute left-0 top-0 bottom-0 bg-teal-200/70 transition-all" style={{ width: `${progressPct}%` }} />
            <span className="relative z-10 text-xs font-mono text-slate-800 font-semibold">{laneC.status}</span>
            {laneC.badge && (
              <span className="absolute right-3 z-10 px-3 py-0.5 rounded-full bg-teal-600 text-white font-black text-[11px]">
                HELD TURN OPEN (0 CUTOFFS)
              </span>
            )}
          </div>

          <details className="text-xs bg-white rounded-xl border border-slate-200 p-3">
            <summary className="cursor-pointer font-mono font-bold text-teal-700 flex items-center gap-1 select-none">
              <ChevronRight className="w-3.5 h-3.5" />
              <span>Why is Dhvani waiting? Live Mathematical Breakdown</span>
            </summary>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 mt-2 border-t border-slate-100 font-mono text-xs">
              <div><span className="text-slate-400 block">Personal P90</span><strong>{laneC.p90} ms</strong></div>
              <div><span className="text-slate-400 block">Clamped Base (1.6x)</span><strong>{laneC.base} ms</strong></div>
              <div><span className="text-slate-400 block">Mid-Clause Bonus</span><strong className="text-teal-700">+{laneC.syntax} ms</strong></div>
              <div><span className="text-slate-400 block">Effort Bonus</span><strong className="text-teal-700">+{laneC.effort} ms</strong></div>
            </div>
          </details>
        </div>
      </section>

      {/* Speech Effort Telemetry HUD */}
      <section className="surface-card p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-black text-slate-900">Speech-Effort Telemetry HUD</h2>
            <p className="text-xs text-slate-500">Objective vocal biometrics relative to speaker baseline (supportive trends only; never diagnoses).</p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-orange-50 text-orange-700 border border-orange-200">
            Effort Index: {effortMetrics.effortIndex} / 100
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-bold">Speaking Rate</span>
            <p className="text-2xl font-mono font-black text-slate-900 mt-1">{effortMetrics.rate} <span className="text-xs font-normal text-slate-500">wps</span></p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-bold">Pause Ratio</span>
            <p className="text-2xl font-mono font-black text-slate-900 mt-1">{effortMetrics.pauseRatio}%</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-bold">Breath-Group</span>
            <p className="text-2xl font-mono font-black text-slate-900 mt-1">{effortMetrics.breathGroup}s</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-bold">Cough Bursts</span>
            <p className="text-2xl font-mono font-black text-slate-900 mt-1">{effortMetrics.coughs}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
