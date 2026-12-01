'use client';

import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  Sparkles,
  Video,
  BookOpen,
  Users,
  Briefcase,
  TrendingUp,
  Award,
  ShieldCheck,
  Flame,
  ArrowRight,
  Share2,
  CheckCircle,
  Clock,
  Play,
  Rocket,
} from 'lucide-react';

interface StudentDashboardProps {
  onNavigate: (tab: string) => void;
  onOpenOnboarding: () => void;
  onOpenResume: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  onNavigate,
  onOpenOnboarding,
  onOpenResume,
}) => {
  const { user } = useAuth();
  const profile = user?.studentProfile;

  const karma = profile?.helperKarma || 340;
  const streak = profile?.consistencyStreakDays || 14;
  const referralCode = profile?.referralCode || 'SE-CSE-7721';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Hero Student Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {profile?.branch || 'CSE'} • Semester {profile?.semester || 6}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {profile?.college || 'R.V. College of Engineering (RVCE)'}
              </span>
              {(user?.isVerified || profile?.isCollegeIdVerified) && (
                <span className="flex items-center space-x-1 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Student</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name || 'Rohan Sharma'}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Your personalized academic workspace is synchronized. Live masterclasses, same-semester peer lounges, and placement drives are auto-filtered to your profile.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('live')}
                className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-rose-600/30 transition animate-pulse"
              >
                <Video className="w-4 h-4" />
                <span>Join Live Classroom (Dr. Menon)</span>
              </button>
              <button
                onClick={onOpenResume}
                className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-xl font-bold text-xs transition"
              >
                <Award className="w-4 h-4 text-indigo-400" />
                <span>Generate ATS Resume</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Widget */}
          <div className="grid grid-cols-2 gap-3 min-w-[240px]">
            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl text-center">
              <div className="flex items-center justify-center space-x-1 text-amber-400 text-xs font-bold mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Helper Karma</span>
              </div>
              <div className="text-2xl font-extrabold text-white">{karma}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Top 5% Peer Rank</div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl text-center">
              <div className="flex items-center justify-center space-x-1 text-rose-400 text-xs font-bold mb-1">
                <Flame className="w-4 h-4" />
                <span>Consistency</span>
              </div>
              <div className="text-2xl font-extrabold text-white">{streak} Days</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Daily Code Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* Campus Referral Loop & Viral Growth Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Your Campus Referral Loop (+50 Karma per Peer)</div>
            <p className="text-[11px] text-slate-400">Share your referral link with classmates entering Semester 6.</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 font-mono text-xs font-bold text-indigo-300 select-all">
            {referralCode}
          </span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(referralCode);
              alert('Copied campus referral code: ' + referralCode);
            }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold transition"
          >
            Copy Code
          </button>
        </div>
      </div>

      {/* Grid: 3 Quick Ecosystem Cards (Live Class, Peer Hub, Placement Drive) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Live Class Ongoing */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Live Now 🔴
              </span>
              <span className="text-xs text-slate-400 font-mono">14 Peers in Room</span>
            </div>
            <h3 className="text-base font-bold text-white">
              CAP Theorem Proofs, Vector Clocks & Kafka Partitioning
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dr. Vikram Menon is currently streaming live. Interactive whiteboard and timed MCQ quizzes active.
            </p>
          </div>
          <button
            onClick={() => onNavigate('live')}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition"
          >
            <span>Enter Live Classroom</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Card 2: Auto-Routed Peer Cohort */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Auto-Matched Cohort
              </span>
              <span className="text-xs text-emerald-400 font-bold">+10 Karma per Upvote</span>
            </div>
            <h3 className="text-base font-bold text-white">CSE - Distributed Systems Peer Lounge</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Latest shared code: Lab 4 Working Python RPC Server. 24 peer upvotes and solution verified.
            </p>
          </div>
          <button
            onClick={() => onNavigate('campus')}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition"
          >
            <span>Open Peer Discussions</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Card 3: Eligible Placement Drive */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Eligible Match ✓
              </span>
              <span className="text-xs text-slate-400 font-mono">NexGen Cloud Labs</span>
            </div>
            <h3 className="text-base font-bold text-white">Associate Cloud Engineer / Backend SDE</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Package: ₹14.5 LPA. Your CGPA (8.85) meets the &gt;8.0 threshold with 0 backlogs.
            </p>
          </div>
          <button
            onClick={() => onNavigate('placements')}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition"
          >
            <span>View Placement Details</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
