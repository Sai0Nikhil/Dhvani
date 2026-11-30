import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DhvaniProvider, useDhvani } from './context/DhvaniContext';
import Navbar from './components/Navbar';
import SarvamModal from './components/SarvamModal';
import OverviewPage from './pages/OverviewPage';
import LabPage from './pages/LabPage';
import PatientPage from './pages/PatientPage';
import ClinicianPage from './pages/ClinicianPage';
import ArchitecturePage from './pages/ArchitecturePage';

function ToastBanner() {
  const { toast } = useDhvani();
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white font-semibold text-xs shadow-xl flex items-center gap-2">
      <span className="w-2 h-2 rounded-full bg-teal-400" />
      <span>{toast}</span>
    </div>
  );
}

export default function App() {
  return (
    <DhvaniProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <SarvamModal />
          <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/lab" element={<LabPage />} />
              <Route path="/patient" element={<PatientPage />} />
              <Route path="/clinician" element={<ClinicianPage />} />
              <Route path="/architecture" element={<ArchitecturePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="bg-white/80 border-t border-slate-200 py-5 text-center text-xs text-slate-500 space-y-1 px-4">
            <p className="font-bold text-slate-900">Dhvani (ध्वनि / ధ్వని) • The voice agent that waits for you</p>
            <p className="text-[11px]">
              Safety Disclaimer: Supportive speech trends only relative to speaker&apos;s own baseline.{' '}
              <strong>Dhvani never diagnoses.</strong> Acute triage flags trigger immediate handoff to human clinicians.
            </p>
          </footer>
          <ToastBanner />
        </div>
      </BrowserRouter>
    </DhvaniProvider>
  );
}
