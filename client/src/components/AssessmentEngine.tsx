'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  Code,
  Clock,
  CheckCircle,
  Play,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Brain,
  Terminal,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../lib/api';
import { AssessmentTest } from '../types';

export const AssessmentEngine: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [tests, setTests] = useState<AssessmentTest[]>([]);
  const [selectedTest, setSelectedTest] = useState<AssessmentTest | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [codeSubmission, setCodeSubmission] = useState<string>(
    `function lengthOfLongestSubstring(s: string): number {
  const map = new Map<string, number>();
  let maxLen = 0, start = 0;
  for (let i = 0; i < s.length; i++) {
    if (map.has(s[i]) && map.get(s[i])! >= start) {
      start = map.get(s[i])! + 1;
    }
    map.set(s[i], i);
    maxLen = Math.max(maxLen, i - start + 1);
  }
  return maxLen;
}`
  );
  const [testResult, setTestResult] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    try {
      const res = await api.getAssessments();
      if (res.success && res.tests?.length > 0) {
        setTests(res.tests);
        const detailed = await api.getAssessmentById(res.tests[0].id);
        if (detailed.success) {
          setSelectedTest(detailed.test);
        }
      }
    } catch (e) {}
  };

  const handleSelectTest = async (testId: string) => {
    try {
      const detailed = await api.getAssessmentById(testId);
      if (detailed.success) {
        setSelectedTest(detailed.test);
        setTestResult(null);
        setAnswers({});
      }
    } catch (e) {}
  };

  const handleSubmitAttempt = async () => {
    if (!selectedTest) return;
    setSubmitting(true);
    try {
      const res = await api.submitAssessment(selectedTest.id, {
        answers,
        codeSubmission,
      });

      if (res.success) {
        setTestResult(res.attempt);
        if (res.attempt?.passed) {
          confetti({
            particleCount: 100,
            spread: 60,
            origin: { y: 0.6 },
          });
        }
        await refreshUser();
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const questions = (() => {
    try {
      return JSON.parse(selectedTest?.questionsJson || '[]');
    } catch (e) {
      return [];
    }
  })();

  const testCases = (() => {
    try {
      return JSON.parse(selectedTest?.testCasesJson || '[]');
    } catch (e) {
      return [];
    }
  })();

  const studentProfile = user?.studentProfile;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">
            <Award className="w-4 h-4" />
            <span>Standardized Engineering Assessment & Coding Sandbox</span>
          </div>
          <h1 className="text-xl font-extrabold text-white">
            Verified Skill Percentiles & Technical Sandbox Evaluator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Scores automatically synchronize to your student profile and ATS resume, unlocking exclusive recruiter drives.
          </p>
        </div>

        {/* Current Verified Percentile Badges */}
        <div className="flex items-center space-x-2 bg-slate-800/80 border border-slate-700/80 p-2.5 rounded-2xl">
          <div className="text-center px-3 border-r border-slate-700">
            <div className="text-[10px] text-slate-400">Coding</div>
            <div className="text-sm font-extrabold text-indigo-400">
              {studentProfile?.codingPercentile || 91.5}%ile
            </div>
          </div>
          <div className="text-center px-3 border-r border-slate-700">
            <div className="text-[10px] text-slate-400">Quant</div>
            <div className="text-sm font-extrabold text-emerald-400">
              {studentProfile?.quantPercentile || 88.0}%ile
            </div>
          </div>
          <div className="text-center px-3">
            <div className="text-[10px] text-slate-400">Core Subject</div>
            <div className="text-sm font-extrabold text-amber-400">
              {studentProfile?.corePercentile || 94.0}%ile
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Test Selector (1 Col), Right Test Arena (2 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Test Catalog */}
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Available Standard Assessments
            </h3>
            <div className="space-y-2">
              {tests.map((t) => {
                const isSelected = selectedTest?.id === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTest(t.id)}
                    className={`p-3.5 rounded-2xl border text-xs cursor-pointer transition ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-500 text-white'
                        : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                        {t.category}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{t.durationMinutes} mins</span>
                    </div>
                    <div className="font-bold text-white text-xs mt-1 leading-snug">{t.title}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Test Engine / Coding Sandbox */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                  {selectedTest?.category} • {selectedTest?.totalMarks} Marks Total
                </span>
                <h2 className="text-base font-extrabold text-white mt-0.5">{selectedTest?.title}</h2>
              </div>
              <div className="flex items-center space-x-1.5 bg-slate-800 px-3 py-1.5 rounded-xl text-xs text-amber-400 font-bold border border-slate-700">
                <Clock className="w-4 h-4" />
                <span>Passing: {selectedTest?.passingMarks} Marks</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{selectedTest?.description}</p>

            {/* If Coding Sandbox */}
            {selectedTest?.category === 'CODING_SANDBOX' ? (
              <div className="space-y-4">
                {/* Code Editor Screen */}
                <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
                  <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
                    <div className="flex items-center space-x-2">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      <span>solution.ts</span>
                    </div>
                    <span className="text-[11px] text-slate-500">TypeScript / Node.js Runtime</span>
                  </div>
                  <textarea
                    rows={12}
                    value={codeSubmission}
                    onChange={(e) => setCodeSubmission(e.target.value)}
                    className="w-full bg-slate-950 p-4 font-mono text-xs text-emerald-400 focus:outline-none resize-none"
                  />
                </div>

                {/* Test Cases Preview */}
                {testCases.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-300">Automated Test Cases:</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {testCases.map((tc: any, idx: number) => (
                        <div key={idx} className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-xs font-mono">
                          <div className="text-slate-400 text-[10px]">Input: "{tc.input}"</div>
                          <div className="text-emerald-400 text-[11px] font-bold mt-1">Expected: {tc.expectedOutput}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* If MCQ Test */
              <div className="space-y-4">
                {questions.map((q: any, qIdx: number) => (
                  <div key={qIdx} className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/80 space-y-2.5 text-xs">
                    <div className="font-bold text-white text-xs">
                      {qIdx + 1}. {q.question}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt: string, optIdx: number) => {
                        const isChosen = answers[qIdx] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            onClick={() => setAnswers({ ...answers, [qIdx]: optIdx })}
                            className={`w-full text-left p-2.5 rounded-xl border text-xs font-medium transition ${
                              isChosen
                                ? 'bg-indigo-600/30 border-indigo-500 text-white'
                                : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Test Result Evaluation Card */}
            {testResult && (
              <div
                className={`p-4 rounded-2xl border text-xs space-y-1.5 ${
                  testResult.passed
                    ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-800 text-rose-300'
                }`}
              >
                <div className="font-bold text-sm flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4" />
                  <span>
                    Score: {testResult.score} / {testResult.totalMarks} ({testResult.passed ? 'PASSED' : 'NEEDS PRACTICE'})
                  </span>
                </div>
                <div>Calculated Performance: <strong className="text-white">{testResult.percentile}th Percentile</strong></div>
                <div className="text-[11px] text-slate-400">
                  Percentile badge and Helper Karma (+25) have been synchronized to your student profile!
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                disabled={submitting}
                onClick={handleSubmitAttempt}
                className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
              >
                {submitting ? 'Evaluating Test Cases...' : 'Submit Assessment & Sync Percentile'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
