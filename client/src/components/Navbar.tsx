'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  Bell,
  LogOut,
  ChevronDown,
  ShieldCheck,
  FileText,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import { Notification } from '../types';

const NAV_TABS = [
  { id: 'dashboard', label: 'Ecosystem Feed', icon: GraduationCap },
  { id: 'live', label: 'Live Classroom', icon: Video, badge: 'LIVE NOW' },
  { id: 'vod', label: 'Recorded Vault (VOD)', icon: BookOpen },
  { id: 'campus', label: 'Campus & Builders Hub', icon: Users, badge: 'Sub-Tabs A & B' },
  { id: 'placements', label: 'Company Placements & ATS', icon: Briefcase },
  { id: 'venture', label: 'Investor Venture Desk', icon: TrendingUp },
  { id: 'assessments', label: 'Assessments & Coding Sandbox', icon: Award },
];

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenOnboarding: () => void;
  onOpenResume: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenOnboarding,
  onOpenResume,
}) => {
  const { user, role, switchRoleDemo, logout, sessionError, clearSessionError } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [showRoleMenu, setShowRoleMenu] = useState<boolean>(false);
  const dropdownContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (user?.id) {
      loadNotifications();
    }
  }, [user?.id]);

  useEffect(() => {
    if (!showNotifications && !showRoleMenu) return;

    const handleOutside = (e: MouseEvent) => {
      if (dropdownContainerRef.current && !dropdownContainerRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
        setShowRoleMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowNotifications(false);
        setShowRoleMenu(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [showNotifications, showRoleMenu]);

  const loadNotifications = async () => {
    try {
      const res = await api.getNotifications();
      if (res.success) {
        setNotifications(res.notifications || []);
        setUnreadCount(res.unreadCount || 0);
      }
    } catch (e) {}
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await api.markNotificationAsRead('all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {}
  };

  const karma = user?.studentProfile?.helperKarma || 100;
  const isVerified = user?.isVerified || user?.studentProfile?.isCollegeIdVerified;

  return (
    <>
      {/* Session Concurrency Alert */}
      {sessionError && (
        <div className="bg-amber-500 text-white px-4 py-2.5 text-sm flex items-center justify-between shadow-md">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">{sessionError}</span>
          </div>
          <button
            onClick={clearSessionError}
            className="text-xs bg-black/20 hover:bg-black/30 px-3 py-1 rounded font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Bar: Brand + Role Switcher Bar */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
                    ShortEdge
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Phase 1: Engg
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">EdTech, Career & Campus Venture Ecosystem</p>
              </div>
            </div>

            {/* Quick 1-Click Role Switcher Demo Pills */}
            <div className="hidden lg:flex items-center space-x-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
              <span className="text-[11px] font-semibold text-slate-400 px-2 uppercase tracking-wider">Demo Switch:</span>
              {[
                { key: 'STUDENT', label: 'Student (Rohan)', active: role === 'STUDENT' && user?.name?.includes('Rohan') },
                { key: 'FOUNDER', label: 'Founder (Ananya)', active: role === 'STUDENT' && user?.name?.includes('Ananya') },
                { key: 'TUTOR', label: 'Tutor (Dr. Menon)', active: role === 'TUTOR' },
                { key: 'COMPANY', label: 'Recruiter (NexGen)', active: role === 'COMPANY' },
                { key: 'INVESTOR', label: 'Investor (Arjun)', active: role === 'INVESTOR' },
                { key: 'ADMIN', label: 'Admin', active: role === 'ADMIN' },
              ].map((item) => (
                <button
                  key={item.key}
                  onClick={() => switchRoleDemo(item.key as any)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                    item.active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Right Tools: Karma, Notifications, Profile, Onboarding */}
            <div ref={dropdownContainerRef} className="flex items-center space-x-3">
              {/* Helper Karma Pill (for Students) */}
              {role === 'STUDENT' && (
                <div className="flex items-center space-x-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{karma} Karma</span>
                </div>
              )}

              {/* Verified Badge */}
              {isVerified && (
                <div
                  title="Verified Institutional Credential"
                  className="hidden sm:flex items-center space-x-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 px-2.5 py-1 rounded-full text-xs font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Verified</span>
                </div>
              )}

              {/* ATS Resume Button */}
              {role === 'STUDENT' && (
                <button
                  onClick={onOpenResume}
                  className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="hidden sm:inline">ATS Resume</span>
                </button>
              )}

              {/* Onboarding Wizard Trigger */}
              <button
                onClick={onOpenOnboarding}
                className="hidden md:flex items-center space-x-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-indigo-600/20 transition"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Onboarding Wizard</span>
              </button>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    if (!showNotifications && unreadCount > 0) {
                      handleMarkNotificationsRead();
                    }
                  }}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 relative transition"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Drawer */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <span className="text-sm font-bold text-white">Notifications & Alerts</span>
                      <button
                        onClick={handleMarkNotificationsRead}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="mt-3 max-h-72 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-6">No new notifications</p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 rounded-xl border text-xs transition ${
                              n.isRead
                                ? 'bg-slate-800/40 border-slate-800 text-slate-400'
                                : 'bg-indigo-950/40 border-indigo-800/60 text-slate-200'
                            }`}
                          >
                            <div className="font-bold text-white mb-0.5">{n.title}</div>
                            <div>{n.message}</div>
                            <div className="text-[10px] text-slate-500 mt-1">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowRoleMenu(!showRoleMenu)}
                  className="flex items-center space-x-2 p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition"
                >
                  <img
                    src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80'}
                    alt="avatar"
                    className="w-7 h-7 rounded-lg object-cover ring-2 ring-indigo-500/50"
                  />
                  <div className="hidden xl:block text-left text-xs leading-tight">
                    <div className="font-bold text-white">{user?.name}</div>
                    <div className="text-slate-400 text-[10px] font-medium">{role}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showRoleMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-3 z-50">
                    <div className="px-3 py-2 border-b border-slate-800">
                      <div className="font-bold text-white text-sm">{user?.name}</div>
                      <div className="text-xs text-slate-400">{user?.email}</div>
                      <div className="mt-1 text-[11px] text-indigo-400 font-semibold uppercase">{role} ROLE</div>
                    </div>
                    <div className="pt-2 space-y-1">
                      <button
                        onClick={() => {
                          setShowRoleMenu(false);
                          setActiveTab('dashboard');
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 rounded-lg flex items-center space-x-2"
                      >
                        <UserCheck className="w-4 h-4 text-indigo-400" />
                        <span>My Dashboard</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowRoleMenu(false);
                          onOpenResume();
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 rounded-lg flex items-center space-x-2"
                      >
                        <FileText className="w-4 h-4 text-emerald-400" />
                        <span>View ATS Resume</span>
                      </button>
                      <button
                        onClick={logout}
                        className="w-full text-left px-3 py-2 text-xs text-rose-400 hover:bg-rose-950/40 rounded-lg flex items-center space-x-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Primary Navigation Tabs */}
        <nav className="bg-slate-950/80 backdrop-blur border-t border-slate-800/60 overflow-x-auto scrollbar-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 py-1.5">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded-full font-extrabold ${
                        tab.badge.includes('LIVE')
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-indigo-500/20 text-indigo-300'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>
    </>
  );
};
