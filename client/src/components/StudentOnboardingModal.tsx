'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  X,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Building2,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Smartphone,
  BookOpen,
  Briefcase,
  Rocket,
  Target,
  Upload,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../lib/api';

const BRANCH_SUBJECT_MAP: Record<string, Record<number, string[]>> = {
  CSE: {
    1: ['Engineering Mathematics I', 'Programming in C', 'Engineering Physics', 'Basic Electrical'],
    2: ['Engineering Mathematics II', 'Data Structures & Algorithms', 'Digital Logic', 'Python Programming'],
    3: ['Discrete Mathematics', 'Computer Organization', 'Object Oriented Java', 'Data Structures Lab'],
    4: ['Design & Analysis of Algorithms', 'Operating Systems', 'Microprocessors', 'Database Management'],
    5: ['Computer Networks', 'Automata & Compiler Design', 'Software Engineering', 'Web Technologies'],
    6: ['Distributed Systems', 'Cloud Computing', 'Machine Learning', 'Network Security'],
    7: ['Deep Learning', 'High Performance Computing', 'Big Data Analytics', 'Cryptography'],
    8: ['DevOps & Microservices', 'Autonomous Systems', 'Major Capstone Project', 'Technical Seminar'],
  },
  ECE: {
    6: ['Digital Signal Processing', 'VLSI Design', 'Embedded Systems & IoT', 'Antenna & Wave Propagation'],
  },
  'AI & DS': {
    6: ['Deep Neural Networks', 'Natural Language Processing', 'Data Warehousing', 'Cloud AI Pipelines'],
  },
  Mechanical: {
    6: ['Heat Transfer & Thermodynamics', 'Finite Element Analysis', 'CAD/CAM Automation', 'Mechatronics'],
  },
};

const DEFAULT_SUBJECTS = ['Distributed Systems', 'Cloud Computing', 'Database Management Systems', 'Machine Learning'];

export const StudentOnboardingModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { user, refreshUser } = useAuth();
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Personal & ID
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Bengaluru');
  const [state, setState] = useState(user?.state || 'Karnataka');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(true);
  const [idCardUploaded, setIdCardUploaded] = useState(!!user?.isVerified);

  // Step 2: Academic Mapping
  const [university, setUniversity] = useState('Visvesvaraya Technological University (VTU)');
  const [college, setCollege] = useState('R.V. College of Engineering (RVCE)');
  const [branch, setBranch] = useState('CSE');
  const [semester, setSemester] = useState<number>(6);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'Distributed Systems',
    'Cloud Computing',
    'Database Management Systems',
  ]);
  const [cgpa, setCgpa] = useState<number>(8.85);
  const [activeBacklogs, setActiveBacklogs] = useState<number>(0);
  const [githubUrl, setGithubUrl] = useState('https://github.com/rohan-sharma-rvce');
  const [linkedinUrl, setLinkedinUrl] = useState('https://linkedin.com/in/rohan-sharma-shortedge');

  // Step 3: Intent & Goals
  const [selectedIntents, setSelectedIntents] = useState<string[]>([
    'Crack Semester Exams & Clear Backlogs',
    'Land Internships & Core/IT Placements',
  ]);
  const [referralCode, setReferralCode] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);

  if (!isOpen) return null;

  const currentAvailableSubjects =
    BRANCH_SUBJECT_MAP[branch]?.[semester] || BRANCH_SUBJECT_MAP['CSE']?.[6] || DEFAULT_SUBJECTS;

  const toggleSubject = (subj: string) => {
    if (selectedSubjects.includes(subj)) {
      setSelectedSubjects(selectedSubjects.filter((s) => s !== subj));
    } else {
      setSelectedSubjects([...selectedSubjects, subj]);
    }
  };

  const toggleIntent = (intent: string) => {
    if (selectedIntents.includes(intent)) {
      setSelectedIntents(selectedIntents.filter((i) => i !== intent));
    } else {
      setSelectedIntents([...selectedIntents, intent]);
    }
  };

  const handleSendOtp = async () => {
    if (!phone) return;
    try {
      const res = await api.sendOtp(phone);
      if (res.success) {
        setOtpSent(true);
        setOtp(res.mockOtp || '123456');
      }
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const res = await api.verifyOtp(phone, otp);
      if (res.success) {
        setOtpVerified(true);
      }
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleCompleteOnboarding = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.completeOnboarding({
        college,
        university,
        branch,
        year: Math.ceil(semester / 2),
        semester,
        subjects: selectedSubjects,
        intents: selectedIntents,
        cgpa,
        activeBacklogs,
        githubUrl,
        linkedinUrl,
        referralCodeApplied: referralCode.trim() || undefined,
      });

      if (res.success) {
        setIsCompleted(true);
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
        });
        await refreshUser();
      }
    } catch (err: any) {
      setError(err.message || 'Onboarding failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden relative my-8">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Student Onboarding Wizard</h2>
              <p className="text-xs text-slate-400">&lt;60s Progressive Setup & Cohort Auto-Routing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Progress Bar */}
        {!isCompleted && (
          <div className="px-6 pt-4 pb-2 bg-slate-950/40 flex items-center justify-between border-b border-slate-800/60">
            {[
              { num: 1, title: 'Identity & ID Card' },
              { num: 2, title: 'Academic Mapping' },
              { num: 3, title: 'Intent & Routing' },
            ].map((s) => (
              <div key={s.num} className="flex items-center space-x-2">
                <div
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                    step === s.num
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-600/20'
                      : step > s.num
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {step > s.num ? <CheckCircle className="w-4 h-4" /> : s.num}
                </div>
                <span className={`text-xs font-semibold ${step === s.num ? 'text-white' : 'text-slate-400'}`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6">
          {isCompleted ? (
            /* Onboarding Success Completion Screen */
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white">You're All Set for Semester {semester}!</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Your academic profile is mapped. We automatically routed you into your verified peer rooms and credited starter rewards.
                </p>
              </div>

              {/* Automated Routing Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-lg mx-auto">
                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
                  <div className="text-[10px] text-indigo-400 font-bold uppercase">Automated Peer Hub</div>
                  <div className="text-sm font-bold text-white mt-1">{branch} Sem {semester} Hub</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Enrolled with peers</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
                  <div className="text-[10px] text-emerald-400 font-bold uppercase">Starter Rewards</div>
                  <div className="text-sm font-bold text-white mt-1">+100 Helper Karma</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Platform unlock</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
                  <div className="text-[10px] text-amber-400 font-bold uppercase">Placement Filter</div>
                  <div className="text-sm font-bold text-white mt-1">Class of 2026</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Eligible drives ready</div>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full max-w-sm mx-auto bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white py-3 rounded-xl font-bold text-sm shadow-xl shadow-indigo-600/30 transition"
              >
                Enter My Personalized Ecosystem
              </button>
            </div>
          ) : step === 1 ? (
            /* STEP 1: PERSONAL IDENTITY & VERIFICATION */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">College Email / Personal Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@rvce.edu.in"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Mobile OTP Verification */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile Number (OTP Verified)</label>
                <div className="flex space-x-2">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                  {!otpSent ? (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-xl font-semibold transition"
                    >
                      Send OTP
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-4 py-2 rounded-xl font-semibold transition"
                    >
                      Verify
                    </button>
                  )}
                </div>
                {otpSent && !otpVerified && (
                  <div className="mt-2 flex items-center space-x-2">
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                    />
                    <span className="text-[11px] text-emerald-400 font-mono">Demo OTP: 123456</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* College ID Card / .edu Upload for Verified Badge */}
              <div className="p-3.5 rounded-2xl bg-indigo-950/30 border border-indigo-800/40">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-indigo-300">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span>Upload College ID Card (Earn "Verified Student" Badge)</span>
                  </div>
                  {idCardUploaded && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                      Badge Ready
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mb-3">
                  Unlocks exclusive campus recruitment drives and verified founder deal room submissions.
                </p>
                <button
                  type="button"
                  onClick={() => setIdCardUploaded(true)}
                  className={`w-full py-2.5 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center space-x-2 transition ${
                    idCardUploaded
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 hover:border-indigo-500 text-slate-300'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>{idCardUploaded ? 'ID Card Attached (RVCE_ID_Verified.jpg)' : 'Select College ID Photo / .edu Email'}</span>
                </button>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shadow-lg shadow-indigo-600/30 transition"
                >
                  <span>Next: Academic Mapping</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : step === 2 ? (
            /* STEP 2: ACADEMIC MAPPING & DYNAMIC SUBJECT TAGS */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">University</label>
                  <input
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="e.g. VTU, Anna University"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">College Name</label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. R.V. College of Engineering"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Branch / Stream</label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="AI & DS">AI & DS</option>
                    <option value="ECE">ECE</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Sem {s} (Year {Math.ceil(s / 2)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">CGPA (0 - 10)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Dynamic Subject Tags Multi-Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Enrolled Semester Subjects (Click to select for peer rooms):</span>
                  <span className="text-[11px] text-indigo-400 font-bold">{selectedSubjects.length} selected</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {currentAvailableSubjects.map((subj) => {
                    const isSelected = selectedSubjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleSubject(subj)}
                        className={`text-xs px-3 py-1.5 rounded-xl font-semibold border transition ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                            : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">GitHub Profile Link</label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">LinkedIn Profile Link</label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shadow-lg shadow-indigo-600/30 transition"
                >
                  <span>Next: Intent & Goals</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* STEP 3: "WHY ARE YOU HERE?" INTENT SELECTION & ROUTING */
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white mb-2">
                  "Why Are You Here?" Select your primary platform goals:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'Crack Semester Exams & Clear Backlogs',
                      icon: BookOpen,
                      title: 'Crack Semester Exams',
                      desc: 'Formula sheets, lab codes, solved PYQs and live doubt rooms',
                    },
                    {
                      id: 'Land Internships & Core/IT Placements',
                      icon: Briefcase,
                      title: 'Land Placements & SDE Roles',
                      desc: 'Eligible drives, mock percentiles, and 1-click verified apply',
                    },
                    {
                      id: 'Build a Startup & Find Co-Founders',
                      icon: Rocket,
                      title: 'Build Startup & Find Co-Founders',
                      desc: 'SHA-256 IP protection, team recruit & investor deal room',
                    },
                    {
                      id: 'Prepare for GATE / Higher Studies',
                      icon: Target,
                      title: 'Prepare for GATE & Research',
                      desc: 'Deep theoretical derivations and faculty endorsements',
                    },
                  ].map((item) => {
                    const isChecked = selectedIntents.includes(item.id);
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        onClick={() => toggleIntent(item.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition ${
                          isChecked
                            ? 'bg-indigo-600/20 border-indigo-500 shadow-md ring-1 ring-indigo-500'
                            : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 mb-1">
                          <Icon className={`w-4 h-4 ${isChecked ? 'text-indigo-400' : 'text-slate-400'}`} />
                          <span className={`text-xs font-bold ${isChecked ? 'text-white' : 'text-slate-200'}`}>
                            {item.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 pl-6">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Campus Referral Loop */}
              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Have a Campus Peer Referral Code? (+50 Karma to your friend)
                </label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="e.g. SE-CSE-7721"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-indigo-300 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleCompleteOnboarding}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-6 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-600/30 transition disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{loading ? 'Configuring Ecosystem...' : 'Finish Setup & Auto-Enroll'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
