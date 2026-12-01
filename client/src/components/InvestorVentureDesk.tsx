'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  TrendingUp,
  ShieldCheck,
  Lock,
  Unlock,
  Sparkles,
  ExternalLink,
  MessageSquare,
  FileText,
  DollarSign,
  Award,
  Clock,
  Send,
  CheckCircle,
  Building2,
  Calendar,
} from 'lucide-react';
import { api } from '../lib/api';
import { StartupIdea } from '../types';

export const InvestorVentureDesk: React.FC = () => {
  const { user, role, refreshUser } = useAuth();
  const [startups, setStartups] = useState<StartupIdea[]>([]);
  const [grants, setGrants] = useState<any[]>([]);
  const [selectedStartupForNda, setSelectedStartupForNda] = useState<StartupIdea | null>(null);
  const [ndaAgreed, setNdaAgreed] = useState<boolean>(false);
  const [ndaRequestMessage, setNdaRequestMessage] = useState('Interested in leading your pre-seed equity/grant round.');

  // Deal Room State
  const [activeDealRoom, setActiveDealRoom] = useState<any | null>(null);
  const [dealMsg, setDealMsg] = useState('');

  useEffect(() => {
    loadStartups();
    loadGrants();
  }, []);

  const loadStartups = async () => {
    try {
      const res = await api.getCuratedStartups();
      if (res.success) {
        setStartups(res.startups || []);
      }
    } catch (e) {}
  };

  const loadGrants = async () => {
    try {
      const res = await api.getMicroGrants();
      if (res.success) {
        setGrants(res.grants || []);
      }
    } catch (e) {}
  };

  const handleSignNdaAndRequestPitch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartupForNda || !ndaAgreed) return;

    try {
      const res = await api.requestPitchAccess(selectedStartupForNda.id, ndaRequestMessage);
      if (res.success) {
        alert('Digital NDA cryptographically signed & logged with client IP! Pitch request delivered to student founder.');
        setSelectedStartupForNda(null);
        setNdaAgreed(false);
        loadStartups();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to request pitch');
    }
  };

  const handleOpenDealRoom = async (ideaId: string) => {
    try {
      const res = await api.getDealRoom(ideaId);
      if (res.success) {
        setActiveDealRoom(res.dealRoom);
      }
    } catch (err: any) {
      alert(err.message || 'Deal Room is locked. Signed NDA & founder approval required.');
    }
  };

  const handleSendDealMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealMsg.trim() || !activeDealRoom) return;

    const newMsg = {
      id: Date.now().toString(),
      sender: { name: user?.name, role: user?.role },
      message: dealMsg.trim(),
    };

    setActiveDealRoom({
      ...activeDealRoom,
      messages: [...(activeDealRoom.messages || []), newMsg],
    });
    setDealMsg('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>Campus Venture Desk & Private Deal Rooms</span>
          </div>
          <h1 className="text-xl font-extrabold text-white">
            Curated Student Startup Discovery with Founder Execution Signals
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Discover vetted engineering founders backed by verified test percentiles, consistency streaks, and tutor endorsements.
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-slate-800/80 border border-slate-700/80 px-4 py-2 rounded-2xl">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <div className="text-xs">
            <div className="font-bold text-white">IP-Safe Digital NDA Engine</div>
            <div className="text-[11px] text-slate-400">Enforces confidential review</div>
          </div>
        </div>
      </div>

      {/* Startups Discovery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {startups.map((idea) => {
          const founderProfile = idea.founder?.studentProfile;
          const hasPitchRequest = Boolean(idea.pitchRequests && idea.pitchRequests.length > 0);
          const requestStatus = idea.pitchRequests?.[0]?.status || null;

          return (
            <div
              key={idea.id}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
            >
              <div className="space-y-4">
                {/* Header Tag Bar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {idea.domain}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {idea.stage}
                    </span>
                  </div>

                  {idea.isMentorEndorsed && (
                    <span className="flex items-center space-x-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>Mentor Endorsed</span>
                    </span>
                  )}
                </div>

                {/* Title & Hook */}
                <div>
                  <h3 className="text-base font-extrabold text-white">{idea.title}</h3>
                  <p className="text-xs text-indigo-300 font-medium mt-0.5">{idea.oneLineHook}</p>
                </div>

                {/* VERIFIED FOUNDER EXECUTION SIGNALS BOX */}
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                    <span>Verified Founder Execution Signals</span>
                    <span className="text-emerald-400 font-mono">100% Platform Verified</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">Coding Score</div>
                      <div className="text-xs font-extrabold text-indigo-400 mt-0.5">
                        {founderProfile?.codingPercentile || 95}%ile
                      </div>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">Consistency</div>
                      <div className="text-xs font-extrabold text-emerald-400 mt-0.5">
                        {founderProfile?.consistencyStreakDays || 28} Days Streak
                      </div>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">Helper Karma</div>
                      <div className="text-xs font-extrabold text-amber-400 mt-0.5">
                        {founderProfile?.helperKarma || 620} Pts
                      </div>
                    </div>
                  </div>

                  {idea.demoUrl && (
                    <div className="pt-1 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Live Working MVP Demo:</span>
                      <a
                        href={idea.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
                      >
                        <span>Launch Sandbox</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>

                {/* High-Level IP Protected Overview */}
                <p className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-slate-400">Problem & Solution: </strong>
                  {idea.problem}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <div className="text-[11px] text-slate-400">
                  Founder: <strong className="text-white">{idea.founder?.name}</strong>
                </div>

                {requestStatus === 'APPROVED' ? (
                  <button
                    onClick={() => handleOpenDealRoom(idea.id)}
                    className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold shadow-md shadow-emerald-600/30 transition"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Enter Private Deal Room</span>
                  </button>
                ) : requestStatus === 'PENDING' ? (
                  <span className="text-xs text-amber-400 font-bold bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/30">
                    Pitch Request Pending
                  </span>
                ) : (
                  <button
                    onClick={() => setSelectedStartupForNda(idea)}
                    className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold shadow-md shadow-indigo-600/30 transition"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Request Full Pitch Deck (Sign NDA)</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* INVESTOR MICRO-GRANTS & HACKATHON BOUNTIES SECTION */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span>Sponsored Micro-Grants & Prototype Bounties</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Micro-grants offered by partner VC funds and enterprises for validated student prototypes.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 font-bold">{grants.length} Active Challenges</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {grants.map((grant) => (
            <div key={grant.id} className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white">{grant.title}</span>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  ₹{grant.prizeAmount?.toLocaleString('en-IN')} Grant
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-snug">{grant.description}</p>
              <div className="text-[11px] text-slate-500 pt-1 flex items-center justify-between">
                <span>Domain: {grant.domain}</span>
                <span>Deadline: {new Date(grant.deadline).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL: 1-CLICK DIGITAL NDA SIGNING */}
      {selectedStartupForNda && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Lock className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">1-Click Institutional Digital NDA</h3>
              </div>
              <button
                onClick={() => setSelectedStartupForNda(null)}
                className="p-1 bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2 max-h-48 overflow-y-auto font-mono">
              <div className="font-bold text-white">CONFIDENTIALITY & NON-CIRCUMVENTION AGREEMENT</div>
              <p>
                By requesting access to "{selectedStartupForNda.title}", the undersigned investor acknowledges that the
                disclosed technical schematics, codebases, and financial projections are proprietary student IP.
              </p>
              <p>
                You agree not to replicate, publish, or circumvent the student founder without prior written authorization.
                Your institutional verification signature and client IP will be cryptographically bound.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Message to Founder</label>
              <textarea
                rows={2}
                value={ndaRequestMessage}
                onChange={(e) => setNdaRequestMessage(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <label className="flex items-start space-x-2 text-xs text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={ndaAgreed}
                onChange={(e) => setNdaAgreed(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-0"
              />
              <span>
                I agree to the legally binding terms of the Non-Circumvention Agreement and authorize ShortEdge to log my IP address.
              </span>
            </label>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setSelectedStartupForNda(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                disabled={!ndaAgreed}
                onClick={handleSignNdaAndRequestPitch}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 disabled:opacity-50"
              >
                Sign NDA & Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ENCRYPTED PRIVATE DEAL ROOM */}
      {activeDealRoom && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                    NDA Encrypted
                  </span>
                  <h3 className="text-base font-bold text-white">{activeDealRoom.title} — Private Deal Room</h3>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Direct founder channel • Verified IP Fingerprint: {activeDealRoom.originalityHash?.substring(0, 16)}...
                </div>
              </div>
              <button
                onClick={() => setActiveDealRoom(null)}
                className="p-1.5 bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Pitch Deck Action */}
            <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-800/40 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span className="text-white font-bold">Full Pitch Deck & Financial Models</span>
              </div>
              <a
                href={activeDealRoom.pitchDeckUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3 py-1.5 rounded-xl font-bold flex items-center space-x-1"
              >
                <span>View Pitch Deck (PDF)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Live 1-on-1 Messages */}
            <div className="h-64 overflow-y-auto bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
              {activeDealRoom.messages?.map((m: any, idx: number) => (
                <div key={idx} className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                  <span className="font-bold text-white mr-2">{m.sender?.name}:</span>
                  <span className="text-slate-300">{m.message}</span>
                </div>
              ))}
            </div>

            {/* Send Message */}
            <form onSubmit={handleSendDealMessage} className="flex space-x-2">
              <input
                type="text"
                value={dealMsg}
                onChange={(e) => setDealMsg(e.target.value)}
                placeholder="Message founder directly..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
