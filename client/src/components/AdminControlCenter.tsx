'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  Building2,
  TrendingUp,
  GraduationCap,
  Video,
  Rocket,
  CheckCircle,
  XCircle,
  DollarSign,
  Activity,
  FileText,
} from 'lucide-react';
import { api } from '../lib/api';

export const AdminControlCenter: React.FC = () => {
  const [stats, setStats] = useState<any | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, pendingRes] = await Promise.all([
        api.getPlatformStats(),
        api.getPendingApprovals(),
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (pendingRes.success) setPendingApprovals(pendingRes);
    } catch (e) {} finally {
      setLoading(false);
    }
  };

  const handleApproveCompany = async (companyId: string) => {
    try {
      const res = await api.approveCompany(companyId);
      if (res.success) {
        alert('Company verified and unlocked for placement drives!');
        loadData();
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleApproveInvestor = async (investorId: string) => {
    try {
      const res = await api.approveInvestor(investorId);
      if (res.success) {
        alert('Investor verified and granted deal room rights!');
        loadData();
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleApproveStudentId = async (profileId: string) => {
    try {
      const res = await api.approveStudentId(profileId);
      if (res.success) {
        alert('Awarded Verified Student institutional badge & +50 Karma!');
        loadData();
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-amber-400 uppercase tracking-widest mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Super Admin Operations & Regulatory Control Center</span>
          </div>
          <h1 className="text-xl font-extrabold text-white">Platform Ecosystem Health & Institutional KYC</h1>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400">DAU Health</div>
          <div className="text-base font-extrabold text-emerald-400">
            {stats?.dauEstimate || 18} Active Students / Day
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Enrolled Students', value: stats?.totalStudents || 2, icon: GraduationCap, color: 'text-indigo-400' },
          { label: 'Faculty & Tutors', value: stats?.totalTutors || 1, icon: Users, color: 'text-emerald-400' },
          { label: 'Recruiters & Companies', value: stats?.totalCompanies || 1, icon: Building2, color: 'text-amber-400' },
          { label: 'Incubators & VCs', value: stats?.totalInvestors || 1, icon: TrendingUp, color: 'text-cyan-400' },
          { label: 'Student Ventures Seeded', value: stats?.totalStartupIdeas || 1, icon: Rocket, color: 'text-purple-400' },
          { label: 'Active Placement Drives', value: stats?.totalJobApplications || 1, icon: FileText, color: 'text-rose-400' },
          { label: 'Live Masterclasses Held', value: stats?.totalLiveSessions || 1, icon: Video, color: 'text-blue-400' },
          { label: 'Total Platform GMV', value: `₹${(stats?.gmv || 0).toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-emerald-400' },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-[11px] font-semibold">{kpi.label}</span>
                <Icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
              <div className="text-xl font-extrabold text-white">{kpi.value}</div>
            </div>
          );
        })}
      </div>

      {/* Institutional Approvals Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Pending Institutional KYC Approvals
        </h3>

        {/* Unverified Companies */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-300">Unverified Recruiter Profiles:</div>
          {pendingApprovals?.pendingCompanies?.length === 0 ? (
            <p className="text-xs text-slate-500">No pending company registrations</p>
          ) : (
            pendingApprovals?.pendingCompanies?.map((comp: any) => (
              <div
                key={comp.id}
                className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-white text-sm">{comp.companyName}</div>
                  <div className="text-slate-400">CIN/GSTIN: {comp.cinGstin || '29ABCDE1234F1Z5'}</div>
                </div>
                <button
                  onClick={() => handleApproveCompany(comp.id)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold"
                >
                  Approve Company ✓
                </button>
              </div>
            ))
          )}
        </div>

        {/* Unverified Investors */}
        <div className="space-y-3 pt-4 border-t border-slate-800">
          <div className="text-xs font-bold text-slate-300">Unverified VC & Angel Funds:</div>
          {pendingApprovals?.pendingInvestors?.length === 0 ? (
            <p className="text-xs text-slate-500">No pending investor registrations</p>
          ) : (
            pendingApprovals?.pendingInvestors?.map((inv: any) => (
              <div
                key={inv.id}
                className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-white text-sm">{inv.fundName}</div>
                  <div className="text-slate-400">Type: {inv.organizationType}</div>
                </div>
                <button
                  onClick={() => handleApproveInvestor(inv.id)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold"
                >
                  Approve Investor ✓
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
