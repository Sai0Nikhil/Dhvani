import React from 'react';
import { NavLink } from 'react-router-dom';
import { BarChart3, User, FileText, Cpu, Home, RotateCcw, Volume2 } from 'lucide-react';
import { useDhvani } from '../context/DhvaniContext';
import { UI_TEXT } from '../i18n';

export default function Navbar() {
  const {
    language,
    setLanguage,
    sarvamConfigured,
    customSarvamKey,
    setShowSarvamModal,
    resetAll,
  } = useDhvani();

  const t = UI_TEXT[language] || UI_TEXT.en;

  const navItems = [
    { to: '/', label: t.navOverview, icon: Home },
    { to: '/lab', label: t.navLab, icon: BarChart3 },
    { to: '/patient', label: t.navPatient, icon: User },
    { to: '/clinician', label: t.navClinician, icon: FileText },
    { to: '/architecture', label: t.navArchitecture, icon: Cpu },
  ];

  const isSarvamActive = sarvamConfigured || Boolean(customSarvamKey);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200 px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <NavLink to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0D9488] to-[#2563EB] text-white flex items-center justify-center font-black text-xl shadow-sm">
            ध्व
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight text-slate-900">Dhvani</span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                Healthcare AI
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">{t.tagline}</p>
          </div>
        </NavLink>

        {/* Multi-Page Navigation */}
        <nav className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`
              }
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-xs font-medium">
            {[
              { code: 'hi', label: 'हिन्दी' },
              { code: 'te', label: 'తెలుగు' },
              { code: 'en', label: 'EN' },
            ].map((item) => (
              <button
                key={item.code}
                onClick={() => setLanguage(item.code)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  language === item.code
                    ? 'bg-white text-slate-900 font-bold shadow-xs border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowSarvamModal(true)}
            className="px-3 py-1.5 text-[11px] font-mono font-bold rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 flex items-center gap-1.5 transition"
            title="View Voice Engine & Sarvam AI Integration"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isSarvamActive ? t.voiceSarvam : t.voiceNeural}</span>
          </button>

          <button
            onClick={resetAll}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
            title="Reset session"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
