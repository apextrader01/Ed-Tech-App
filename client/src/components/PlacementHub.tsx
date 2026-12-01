'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  DollarSign,
  Building2,
  Calendar,
  Sparkles,
  ShieldCheck,
  FileText,
  Download,
  Plus,
  Send,
  UserCheck,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { api } from '../lib/api';
import { InterviewDrive, JobApplication } from '../types';

export const PlacementHub: React.FC = () => {
  const { user, role, refreshUser } = useAuth();
  const [drives, setDrives] = useState<InterviewDrive[]>([]);
  const [recruiterDrives, setRecruiterDrives] = useState<InterviewDrive[]>([]);
  const [selectedDriveForAts, setSelectedDriveForAts] = useState<InterviewDrive | null>(null);
  const [applicants, setApplicants] = useState<JobApplication[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<JobApplication | null>(null);

  // Post Drive Modal State
  const [showPostDriveModal, setShowPostDriveModal] = useState(false);
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [newJobType, setNewJobType] = useState('FULL_TIME');
  const [newCtc, setNewCtc] = useState('₹14.5 LPA');
  const [newLocation, setNewLocation] = useState('Bengaluru / Hybrid');
  const [newMinCgpa, setNewMinCgpa] = useState(7.5);
  const [newMaxBacklogs, setNewMaxBacklogs] = useState(0);
  const [newAllowedBranches, setNewAllowedBranches] = useState('CSE, IT, AI & DS');
  const [newDescription, setNewDescription] = useState('');

  const isRecruiterOrAdmin = role === 'COMPANY' || role === 'ADMIN';

  useEffect(() => {
    loadDrives();
    if (isRecruiterOrAdmin) {
      loadRecruiterData();
    }
  }, [role]);

  const loadDrives = async () => {
    try {
      const res = await api.getDrives();
      if (res.success) {
        setDrives(res.drives || []);
        if (res.drives?.length > 0 && !selectedDriveForAts) {
          setSelectedDriveForAts(res.drives[0]);
          loadApplicants(res.drives[0].id);
        }
      }
    } catch (e) {}
  };

  const loadRecruiterData = async () => {
    try {
      const res = await api.getRecruiterDrives();
      if (res.success && res.drives?.length > 0) {
        setRecruiterDrives(res.drives);
        setSelectedDriveForAts(res.drives[0]);
        loadApplicants(res.drives[0].id);
      }
    } catch (e) {}
  };

  const loadApplicants = async (driveId: string) => {
    try {
      const res = await api.getDriveApplicants(driveId);
      if (res.success) {
        setApplicants(res.applicants || []);
      }
    } catch (e) {}
  };

  const handleApplyToDrive = async (driveId: string) => {
    try {
      const res = await api.applyToDrive(driveId);
      if (res.success) {
        alert('Application submitted! Verified profile snapshot delivered to recruiter.');
        loadDrives();
        await refreshUser();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to apply');
    }
  };

  const handleUpdateStatus = async (applicationId: string, newStatus: string) => {
    try {
      const res = await api.updateApplicantStatus(applicationId, { status: newStatus });
      if (res.success) {
        setApplicants((prev) =>
          prev.map((app) => (app.id === applicationId ? { ...app, status: newStatus as any } : app))
        );
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleExportCsv = (driveId: string) => {
    window.open(`/api/placement/drives/${driveId}/export-csv`, '_blank');
  };

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleTitle.trim()) return;

    try {
      const branchesArray = newAllowedBranches.split(',').map((b) => b.trim()).filter(Boolean);
      const res = await api.createDrive({
        roleTitle: newRoleTitle.trim(),
        jobType: newJobType,
        ctcOrStipend: newCtc.trim(),
        location: newLocation.trim(),
        description: newDescription.trim() || 'Software Engineer opening.',
        eligibilityRulesJson: JSON.stringify({
          allowedBranches: branchesArray,
          minCgpa: Number(newMinCgpa),
          maxBacklogs: Number(newMaxBacklogs),
          gradYears: [2025, 2026],
        }),
      });

      if (res.success) {
        setShowPostDriveModal(false);
        setNewRoleTitle('');
        loadDrives();
        loadRecruiterData();
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">
            <Briefcase className="w-4 h-4" />
            <span>Company Interview Hub & Recruiter ATS Engine</span>
          </div>
          <h1 className="text-xl font-extrabold text-white">
            {isRecruiterOrAdmin ? 'Recruiter Applicant Tracking Pipeline' : 'Verified Campus Placement Drives'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Strict academic eligibility filters (CGPA, Branch, Active Backlogs) with 1-click verified profile applications.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3">
          {isRecruiterOrAdmin && selectedDriveForAts && (
            <button
              onClick={() => handleExportCsv(selectedDriveForAts.id)}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-700 transition"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export CSV</span>
            </button>
          )}

          {isRecruiterOrAdmin && (
            <button
              onClick={() => setShowPostDriveModal(true)}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Post New Drive</span>
            </button>
          )}
        </div>
      </div>

      {/* STUDENT PERSPECTIVE: ELIGIBILITY CARDS & 1-CLICK APPLY */}
      {!isRecruiterOrAdmin ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {drives.map((drive) => {
            const hasApplied = !!drive.existingApplication;
            return (
              <div
                key={drive.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
              >
                <div className="space-y-3">
                  {/* Top Company Info & Eligibility Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-extrabold text-base">
                        {drive.company?.companyName?.substring(0, 2) || 'NG'}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-white leading-tight">{drive.roleTitle}</h3>
                        <div className="text-xs text-indigo-400 font-semibold">{drive.company?.companyName}</div>
                      </div>
                    </div>

                    {/* Strict Eligibility Badge */}
                    {drive.isEligible ? (
                      <span className="flex items-center space-x-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-2.5 py-1 rounded-full font-bold flex-shrink-0">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Eligible</span>
                      </span>
                    ) : (
                      <span className="flex items-center space-x-1 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs px-2.5 py-1 rounded-full font-bold flex-shrink-0">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Criteria Not Met</span>
                      </span>
                    )}
                  </div>

                  {/* Compensation & Location Badges */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="flex items-center space-x-1 bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700/80 font-medium">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{drive.ctcOrStipend}</span>
                    </span>
                    <span className="flex items-center space-x-1 bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700/80 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{drive.location}</span>
                    </span>
                    <span className="flex items-center space-x-1 bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700/80 font-medium">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>{drive.jobType}</span>
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 leading-relaxed">{drive.description}</p>

                  {/* Strict Criteria Reasons if Not Met */}
                  {!drive.isEligible && drive.eligibilityReasons && drive.eligibilityReasons.length > 0 && (
                    <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-800/40 text-[11px] text-rose-300 space-y-1">
                      <div className="font-bold">Missing Eligibility Requirements:</div>
                      {drive.eligibilityReasons.map((r, idx) => (
                        <div key={idx} className="flex items-center space-x-1.5">
                          <span>•</span>
                          <span>{r}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Application Actions */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="text-[11px] text-slate-400">
                    Deadline: {new Date(drive.deadline).toLocaleDateString()}
                  </div>

                  {hasApplied ? (
                    <div className="flex items-center space-x-1.5 bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 text-xs px-3.5 py-1.5 rounded-xl font-bold">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      <span>Status: {drive.existingApplication?.status || 'APPLIED'}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleApplyToDrive(drive.id)}
                      disabled={!drive.isEligible}
                      className={`text-xs px-4 py-2 rounded-xl font-bold shadow-md transition ${
                        drive.isEligible
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/30'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      1-Click Online Apply
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* RECRUITER PERSPECTIVE: ATS PIPELINE BOARD */
        <div className="space-y-6">
          {/* Drive Selector Pill Bar */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl flex items-center space-x-3 overflow-x-auto shadow-xl">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider whitespace-nowrap">
              Select Active Drive:
            </span>
            {recruiterDrives.map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  setSelectedDriveForAts(d);
                  loadApplicants(d.id);
                }}
                className={`text-xs px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
                  selectedDriveForAts?.id === d.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {d.roleTitle} ({d._count?.applications || 0})
              </button>
            ))}
          </div>

          {/* Kanban / Pipeline Columns: Applied -> Shortlisted -> Interview Scheduled -> Selected */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { id: 'APPLIED', label: '1. Applied Candidates', color: 'border-slate-700' },
              { id: 'SHORTLISTED', label: '2. Shortlisted for Rounds', color: 'border-indigo-500/50' },
              { id: 'INTERVIEW_SCHEDULED', label: '3. Technical Interview', color: 'border-amber-500/50' },
              { id: 'SELECTED', label: '4. Offer Extended', color: 'border-emerald-500/50' },
            ].map((col) => {
              const colApplicants = applicants.filter((a) => a.status === col.id);

              return (
                <div key={col.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex flex-col shadow-xl">
                  {/* Column Header */}
                  <div className={`pb-3 mb-3 border-b ${col.color} flex items-center justify-between`}>
                    <span className="text-xs font-bold text-white uppercase tracking-wider">{col.label}</span>
                    <span className="text-xs font-mono font-bold text-indigo-400 bg-slate-800 px-2 py-0.5 rounded-full">
                      {colApplicants.length}
                    </span>
                  </div>

                  {/* Applicants List */}
                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[520px] pr-1">
                    {colApplicants.length === 0 ? (
                      <p className="text-center text-slate-500 text-xs py-8">No candidates</p>
                    ) : (
                      colApplicants.map((app) => {
                        const snapshot = (() => {
                          try {
                            return JSON.parse(app.studentSnapshotJson || '{}');
                          } catch (e) {
                            return {};
                          }
                        })();

                        return (
                          <div
                            key={app.id}
                            className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3.5 space-y-2.5 text-xs hover:border-indigo-500/50 transition"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-white text-xs">{app.student?.name}</span>
                              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.2 rounded-full font-bold">
                                ⚡ {snapshot.helperKarma || 100} Karma
                              </span>
                            </div>

                            <div className="text-[11px] text-slate-400">
                              {snapshot.college || 'RVCE'} • {snapshot.branch || 'CSE'}
                            </div>

                            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                              <span>CGPA: {snapshot.cgpa?.toFixed(2) || '8.85'}</span>
                              <span className="text-indigo-400">Coding: {snapshot.codingPercentile || 91}%ile</span>
                            </div>

                            {/* Move to next stage buttons */}
                            <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between">
                              <button
                                onClick={() => setSelectedCandidate(app)}
                                className="text-[11px] text-indigo-400 hover:text-indigo-300 font-bold"
                              >
                                View Snapshot
                              </button>

                              {col.id === 'APPLIED' && (
                                <button
                                  onClick={() => handleUpdateStatus(app.id, 'SHORTLISTED')}
                                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] px-2.5 py-1 rounded-lg font-bold"
                                >
                                  Shortlist →
                                </button>
                              )}

                              {col.id === 'SHORTLISTED' && (
                                <button
                                  onClick={() => handleUpdateStatus(app.id, 'INTERVIEW_SCHEDULED')}
                                  className="bg-amber-600 hover:bg-amber-500 text-white text-[10px] px-2.5 py-1 rounded-lg font-bold"
                                >
                                  Schedule Call →
                                </button>
                              )}

                              {col.id === 'INTERVIEW_SCHEDULED' && (
                                <button
                                  onClick={() => handleUpdateStatus(app.id, 'SELECTED')}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] px-2.5 py-1 rounded-lg font-bold"
                                >
                                  Select Candidate ✓
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: POST INTERVIEW DRIVE */}
      {showPostDriveModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl my-8">
            <h3 className="text-base font-bold text-white mb-1">Post Campus Interview Drive</h3>
            <p className="text-xs text-slate-400 mb-4">
              Configure strict academic eligibility rules (minimum CGPA, allowed branches, max backlogs).
            </p>

            <form onSubmit={handleCreateDrive} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job / Role Title</label>
                <input
                  type="text"
                  value={newRoleTitle}
                  onChange={(e) => setNewRoleTitle(e.target.value)}
                  placeholder="e.g. Associate Cloud Engineer / Backend SDE"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Job Type</label>
                  <select
                    value={newJobType}
                    onChange={(e) => setNewJobType(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="FULL_TIME">Full-Time Placement</option>
                    <option value="INTERNSHIP">6-Month Internship</option>
                    <option value="WALK_IN">Walk-In Campus Drive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">CTC / Stipend Package</label>
                  <input
                    type="text"
                    value={newCtc}
                    onChange={(e) => setNewCtc(e.target.value)}
                    placeholder="e.g. ₹14.5 LPA"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMinCgpa}
                    onChange={(e) => setNewMinCgpa(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Max Active Backlogs</label>
                  <input
                    type="number"
                    value={newMaxBacklogs}
                    onChange={(e) => setNewMaxBacklogs(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Allowed Branches (Comma-separated)</label>
                <input
                  type="text"
                  value={newAllowedBranches}
                  onChange={(e) => setNewAllowedBranches(e.target.value)}
                  placeholder="CSE, IT, AI & DS"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Location</label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Bengaluru / Hybrid"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job Description</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe technical responsibilities and engineering requirements..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostDriveModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30"
                >
                  Publish Drive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CANDIDATE VERIFIED SNAPSHOT INSPECTOR */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Verified Digital Credential Snapshot</h3>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-1 bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                <div className="font-bold text-white text-sm">{selectedCandidate.student?.name}</div>
                <div className="text-slate-400">{selectedCandidate.student?.email} • +91 {selectedCandidate.student?.phone}</div>
                <div className="text-emerald-400 font-bold">✓ ShortEdge Institutional Verified Badge</div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-800/40 p-3.5 rounded-2xl border border-slate-800">
                <div>
                  <span className="text-slate-400">Current Standing:</span>
                  <div className="font-bold text-white">Sem 6 (Year 3)</div>
                </div>
                <div>
                  <span className="text-slate-400">Verified CGPA:</span>
                  <div className="font-bold text-emerald-400">8.85 / 10.0</div>
                </div>
                <div>
                  <span className="text-slate-400">Coding Percentile:</span>
                  <div className="font-bold text-indigo-400">91.5%ile</div>
                </div>
                <div>
                  <span className="text-slate-400">Helper Karma:</span>
                  <div className="font-bold text-amber-400">340 Points</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedCandidate(null)}
              className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold"
            >
              Close Snapshot
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
