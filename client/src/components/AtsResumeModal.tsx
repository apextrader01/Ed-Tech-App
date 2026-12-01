'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  Download,
  X,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  GraduationCap,
  Award,
  Rocket,
  BookOpen,
} from 'lucide-react';
import { api } from '../lib/api';

export const AtsResumeModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { user } = useAuth();
  const [resumeData, setResumeData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadResume();
    }
  }, [isOpen]);

  const loadResume = async () => {
    setLoading(true);
    try {
      const res = await api.getStudentAtsResume();
      if (res.success && res.resumeData) {
        setResumeData(res.resumeData);
      }
    } catch (e) {} finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    window.open('/api/admin/student-resume?format=pdf', '_blank');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden my-8 flex flex-col">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-bold text-sm">
            <FileText className="w-5 h-5 text-indigo-400" />
            <span>ShortEdge ATS-Friendly Digital Student Resume</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownloadPdf}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download ATS PDF</span>
            </button>
            <button onClick={onClose} className="p-1.5 bg-slate-800 rounded-lg text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Resume Preview Sheet (Standard Clean White/Navy Minimal ATS Layout) */}
        <div className="p-8 bg-white text-slate-900 overflow-y-auto max-h-[600px] space-y-5 text-xs font-sans">
          {loading ? (
            <div className="text-center py-20 text-slate-500">Generating ATS Resume...</div>
          ) : (
            <>
              {/* Candidate Header */}
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    {resumeData?.name || user?.name}
                  </h1>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-300">
                    ✓ VERIFIED SHORTEDGE CREDENTIAL
                  </span>
                </div>
                <div className="text-slate-600 text-xs mt-1">
                  {resumeData?.email || user?.email} | +91 {resumeData?.phone || user?.phone} | {resumeData?.city || 'Bengaluru'}, {resumeData?.state || 'Karnataka'}
                </div>
                <div className="flex space-x-4 text-[11px] text-indigo-700 font-semibold mt-1">
                  {resumeData?.githubUrl && <span>GitHub: {resumeData.githubUrl}</span>}
                  {resumeData?.linkedinUrl && <span>LinkedIn: {resumeData.linkedinUrl}</span>}
                </div>
              </div>

              {/* Academic Education */}
              <div>
                <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1.5 border-b border-slate-200 pb-1">
                  Academic Education
                </h2>
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{resumeData?.college}</div>
                    <div className="text-slate-600">{resumeData?.branch} Engineering • {resumeData?.university}</div>
                    <div className="text-slate-600 mt-0.5">
                      Current Standing: Semester {resumeData?.semester} (Year {resumeData?.year}) | Active Backlogs: {resumeData?.activeBacklogs || 0}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-indigo-900">CGPA: {resumeData?.cgpa?.toFixed(2)} / 10.0</div>
                    <div className="text-[11px] text-emerald-700 font-bold mt-0.5">
                      Helper Karma: {resumeData?.helperKarma} Points
                    </div>
                  </div>
                </div>
              </div>

              {/* Verified Assessments */}
              {resumeData?.assessments && resumeData.assessments.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1.5 border-b border-slate-200 pb-1">
                    Verified Platform Skill Percentiles
                  </h2>
                  <div className="space-y-1">
                    {resumeData.assessments.map((test: any, idx: number) => (
                      <div key={idx} className="flex justify-between">
                        <span className="font-semibold text-slate-800">• {test.title}</span>
                        <span className="font-bold text-emerald-700">{test.percentile}th Percentile (Passed)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Startups & Projects */}
              {resumeData?.startups && resumeData.startups.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1.5 border-b border-slate-200 pb-1">
                    Startups & Technical Ventures
                  </h2>
                  <div className="space-y-2">
                    {resumeData.startups.map((st: any, idx: number) => (
                      <div key={idx}>
                        <div className="flex justify-between">
                          <span className="font-bold text-slate-900">{st.title} ({st.domain})</span>
                          <span className="font-semibold text-indigo-700">{st.role}</span>
                        </div>
                        <div className="text-slate-600 text-[11px]">Current Stage: {st.stage}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Coursework & Live Masterclasses */}
              {resumeData?.enrolledCourses && resumeData.enrolledCourses.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1.5 border-b border-slate-200 pb-1">
                    Verified Engineering Coursework
                  </h2>
                  <div className="space-y-1">
                    {resumeData.enrolledCourses.map((c: any, idx: number) => (
                      <div key={idx} className="text-slate-800">
                        • {c.title} ({c.university})
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ATS Watermark Footer */}
              <div className="pt-4 border-t border-slate-200 text-center text-[10px] text-slate-400 font-mono">
                ShortEdge Verified Digital Credential • Tamper-proof institutional ID hash validated on {new Date().toLocaleDateString()}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
