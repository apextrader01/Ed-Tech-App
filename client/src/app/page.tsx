'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { StudentDashboard } from '../components/StudentDashboard';

const TabLoader = ({ label = 'Loading module...' }: { label?: string }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 animate-pulse space-y-4">
      <div className="h-6 w-48 bg-slate-800 rounded-lg" />
      <div className="h-4 w-80 bg-slate-800/80 rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="h-32 bg-slate-800/60 rounded-2xl" />
        <div className="h-32 bg-slate-800/60 rounded-2xl" />
        <div className="h-32 bg-slate-800/60 rounded-2xl" />
      </div>
      <p className="text-xs text-slate-500 font-mono">{label}</p>
    </div>
  </div>
);

const LiveClassroomSuite = dynamic(
  () => import('../components/LiveClassroomSuite').then((m) => m.LiveClassroomSuite),
  { ssr: false, loading: () => <TabLoader label="Connecting WebRTC & Live Classroom..." /> }
);
const VodVault = dynamic(
  () => import('../components/VodVault').then((m) => m.VodVault),
  { loading: () => <TabLoader label="Loading Recorded Study Vault..." /> }
);
const CampusBuildersHub = dynamic(
  () => import('../components/CampusBuildersHub').then((m) => m.CampusBuildersHub),
  { loading: () => <TabLoader label="Loading Campus & Builders Hub..." /> }
);
const PlacementHub = dynamic(
  () => import('../components/PlacementHub').then((m) => m.PlacementHub),
  { loading: () => <TabLoader label="Loading Company Placements & ATS..." /> }
);
const InvestorVentureDesk = dynamic(
  () => import('../components/InvestorVentureDesk').then((m) => m.InvestorVentureDesk),
  { loading: () => <TabLoader label="Loading Investor Venture Desk..." /> }
);
const AssessmentEngine = dynamic(
  () => import('../components/AssessmentEngine').then((m) => m.AssessmentEngine),
  { loading: () => <TabLoader label="Loading Assessments & Coding Sandbox..." /> }
);
const AdminControlCenter = dynamic(
  () => import('../components/AdminControlCenter').then((m) => m.AdminControlCenter),
  { loading: () => <TabLoader label="Loading Admin Control Center..." /> }
);
const StudentOnboardingModal = dynamic(
  () => import('../components/StudentOnboardingModal').then((m) => m.StudentOnboardingModal),
  { ssr: false }
);
const AtsResumeModal = dynamic(
  () => import('../components/AtsResumeModal').then((m) => m.AtsResumeModal),
  { ssr: false }
);

export default function HomePage() {
  const { role, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);
  const [showResume, setShowResume] = useState<boolean>(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 animate-spin flex items-center justify-center font-bold text-lg">
          SE
        </div>
        <p className="text-xs text-slate-400 font-mono tracking-wider">Synchronizing ShortEdge Ecosystem...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-600 selection:text-white">
      {/* Universal Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenOnboarding={() => setShowOnboarding(true)}
        onOpenResume={() => setShowResume(true)}
      />

      {/* Main Content View Switcher */}
      <main className="flex-1 pb-16">
        {activeTab === 'dashboard' && (
          <>
            {role === 'ADMIN' ? (
              <AdminControlCenter />
            ) : role === 'COMPANY' ? (
              <PlacementHub />
            ) : role === 'INVESTOR' ? (
              <InvestorVentureDesk />
            ) : (
              <StudentDashboard
                onNavigate={setActiveTab}
                onOpenOnboarding={() => setShowOnboarding(true)}
                onOpenResume={() => setShowResume(true)}
              />
            )}
          </>
        )}

        {activeTab === 'live' && <LiveClassroomSuite />}
        {activeTab === 'vod' && <VodVault />}
        {activeTab === 'campus' && <CampusBuildersHub />}
        {activeTab === 'placements' && <PlacementHub />}
        {activeTab === 'venture' && <InvestorVentureDesk />}
        {activeTab === 'assessments' && <AssessmentEngine />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>ShortEdge Phase 1: Engineering Ecosystem • VTU &amp; Autonomous Syllabi</div>
          <div className="flex space-x-4 text-[11px] text-slate-400">
            <span>Live WebRTC Classroom</span>
            <span>•</span>
            <span>SHA-256 IP Protection</span>
            <span>•</span>
            <span>Single-Device DRM</span>
          </div>
        </div>
      </footer>

      {/* Lazy-mounted Modals */}
      {showOnboarding && (
        <StudentOnboardingModal isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />
      )}
      {showResume && (
        <AtsResumeModal isOpen={showResume} onClose={() => setShowResume(false)} />
      )}
    </div>
  );
}
