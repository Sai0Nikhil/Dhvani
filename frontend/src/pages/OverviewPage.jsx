import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, User, FileText, Cpu, Play, Pause } from 'lucide-react';

const ACTS = [
  {
    id: 0,
    badge: 'Fixed 700ms Silence Timer (Standard Voice AI)',
    badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200',
    quote: '"Teen din se..."',
    breath: '[1.1s Breath]',
    breathStyle: 'text-rose-600',
    after: '',
    status: 'CUT OFF SPEAKER — Patient interrupted mid-breath',
    statusStyle: 'bg-rose-100 text-rose-700 border-rose-200',
  },
  {
    id: 1,
    badge: 'Dhvani Adaptive Turn-Taking (900ms–3,500ms)',
    badgeStyle: 'bg-teal-50 text-teal-700 border-teal-200',
    quote: '"Teen din se..."',
    breath: '[2.5s Heavy Breath]',
    breathStyle: 'text-teal-600',
    after: '"...seene mein dard."',
    status: 'HELD TURN OPEN (0 CUTOFFS) — Waited until true end of turn',
    statusStyle: 'bg-teal-100 text-teal-800 border-teal-200',
  },
  {
    id: 2,
    badge: 'Dhvani (ध्वनि / ధ్వని)',
    badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200',
    quote: 'The voice agent that waits for you.',
    breath: '',
    breathStyle: '',
    after: '',
    status: 'Built for 55M+ breathless & elderly patients in Indian healthcare',
    statusStyle: 'bg-slate-100 text-slate-700 border-slate-200',
  },
];

export default function OverviewPage() {
  const [actIdx, setActIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setActIdx((prev) => (prev + 1) % ACTS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const act = ACTS[actIdx];

  return (
    <div className="space-y-8">
      {/* Interactive 3-Act Problem Slideshow Card */}
      <section className="surface-card p-6 sm:p-10 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-8">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
              Interactive Story Slideshow
            </span>
            <button
              onClick={() => setAutoPlay((p) => !p)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold flex items-center gap-1 transition"
            >
              {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{autoPlay ? 'Pause' : 'Play'}</span>
            </button>
          </div>

          {/* Highlighted Skip Button */}
          <Link
            to="/lab"
            className="px-5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md flex items-center gap-2 transition"
          >
            <span>Skip to 3-Lane Lab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="max-w-2xl mx-auto text-center space-y-6 py-4">
          <span className={`inline-block text-xs font-mono font-bold uppercase tracking-wider px-4 py-1.5 rounded-full border ${act.badgeStyle}`}>
            {act.badge}
          </span>

          <p className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight min-h-[84px] flex flex-wrap items-center justify-center gap-2">
            <span>{act.quote}</span>
            {act.breath && <span className={`font-mono ${act.breathStyle}`}>{act.breath}</span>}
            {act.after && <span>{act.after}</span>}
          </p>

          <div className={`inline-flex items-center px-4 py-2 rounded-full text-xs font-bold border ${act.statusStyle}`}>
            {act.status}
          </div>

          {/* Slide Dots */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {ACTS.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  setAutoPlay(false);
                  setActIdx(idx);
                }}
                className={`h-2 rounded-full transition-all ${
                  idx === actIdx ? 'w-8 bg-teal-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-6 border-t border-slate-100 mt-6">
          <Link
            to="/lab"
            className="px-7 py-3.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-black text-sm shadow-lg shadow-teal-600/20 flex items-center gap-2 transition"
          >
            <span>Open 3-Lane Comparison Lab</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/patient"
            className="px-6 py-3.5 rounded-full bg-white hover:bg-slate-50 text-slate-900 font-bold text-sm border border-slate-200 shadow-xs flex items-center gap-2 transition"
          >
            <span>Open Patient Kiosk</span>
          </Link>
        </div>
      </section>

      {/* Multi-Page Navigation Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            to: '/lab',
            title: '3-Lane Comparison Lab',
            desc: 'Feed one breathless audio stream into 700ms, 2000ms, and Dhvani Adaptive AI simultaneously.',
            icon: BarChart3,
            accent: 'text-teal-600 bg-teal-50',
          },
          {
            to: '/patient',
            title: 'Patient Kiosk Screen',
            desc: 'Distraction-free trilingual interface (Hindi, Telugu, English) with natural neural voices and 68px Yes/No buttons.',
            icon: User,
            accent: 'text-blue-600 bg-blue-50',
          },
          {
            to: '/clinician',
            title: 'Clinician SOAP Console',
            desc: 'Review urgent red-flag alerts, objective speech telemetry, editable SOAP notes, and HL7 FHIR JSON export.',
            icon: FileText,
            accent: 'text-orange-600 bg-orange-50',
          },
          {
            to: '/architecture',
            title: 'Architecture & Sarvam AI',
            desc: 'Inspect the P90 endpointing math, Speech-Effort Index formula, and Sarvam Bulbul / Saaras pipeline.',
            icon: Cpu,
            accent: 'text-slate-700 bg-slate-100',
          },
        ].map(({ to, title, desc, icon: Icon, accent }) => (
          <Link
            key={to}
            to={to}
            className="surface-card p-5 hover:border-teal-400 transition group flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-slate-900 group-hover:text-teal-700 transition">
                {title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
            </div>
            <span className="text-xs font-bold text-teal-600 flex items-center gap-1">
              <span>Open Page</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
