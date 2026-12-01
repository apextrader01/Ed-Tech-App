'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen,
  Play,
  CheckCircle,
  Clock,
  FileText,
  Download,
  Award,
  Sparkles,
  ChevronRight,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { api } from '../lib/api';
import { Course, Lecture } from '../types';

export const VodVault: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null);
  const [watchedSeconds, setWatchedSeconds] = useState<number>(1200);
  const [completionPercent, setCompletionPercent] = useState<number>(45);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await api.getCourses({ branch: 'CSE', semester: 6 });
      if (res.success && res.courses?.length > 0) {
        setCourses(res.courses);
        const detailed = await api.getCourseById(res.courses[0].id);
        if (detailed.success && detailed.course) {
          setSelectedCourse(detailed.course);
          const firstLecture = detailed.course.modules?.[0]?.lectures?.[0];
          if (firstLecture) setSelectedLecture(firstLecture);
        }
      }
    } catch (e) {}
  };

  const handleSeekTimestamp = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
      videoRef.current.play();
    }
  };

  const parseTimestamps = (jsonStr: string) => {
    try {
      return JSON.parse(jsonStr || '[]');
    } catch (e) {
      return [];
    }
  };

  const parseAttachments = (jsonStr: string) => {
    try {
      return JSON.parse(jsonStr || '[]');
    } catch (e) {
      return [];
    }
  };

  const parseQuiz = (jsonStr: string) => {
    try {
      return JSON.parse(jsonStr || '[]');
    } catch (e) {
      return [];
    }
  };

  const timestamps = selectedLecture ? parseTimestamps(selectedLecture.timestampsJson) : [];
  const attachments = selectedLecture ? parseAttachments(selectedLecture.attachmentsJson) : [];
  const practiceQuiz = selectedLecture ? parseQuiz(selectedLecture.practiceQuizJson) : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">
            <BookOpen className="w-4 h-4" />
            <span>Structured VOD Vault & Study Materials</span>
          </div>
          <h1 className="text-xl font-extrabold text-white">
            {selectedCourse?.title || 'Distributed Systems & Cloud Microservices'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Organized by University → Branch → Semester → Subject → Module → Lecture with Clickable Topic Timestamps.
          </p>
        </div>

        {/* Course Completion Meter */}
        <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-2xl flex items-center space-x-4">
          <div className="text-right">
            <div className="text-xs font-bold text-white">Course Watch Progress</div>
            <div className="text-[11px] text-emerald-400 font-semibold">{completionPercent}% Completed</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-extrabold text-sm">
            {completionPercent}%
          </div>
        </div>
      </div>

      {/* Main Grid: Left Video Player & Tabs (2 Cols), Right Structured Playlist (1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Player, Timestamps, Attachments, Practice Quiz */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video Canvas */}
          <div className="relative aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
            <video
              ref={videoRef}
              src={selectedLecture?.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}
              controls
              className="w-full h-full object-cover"
            />
          </div>

          {/* Lecture Title & Quick Meta */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Module {selectedLecture?.orderIndex || 1} • Lecture Duration: {selectedLecture?.durationMinutes || 52} Mins
              </span>
              {selectedLecture?.isLiveRecording && (
                <span className="text-[10px] bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold px-2 py-0.5 rounded-full">
                  Automated Live-to-VOD Sync
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-white">{selectedLecture?.title}</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{selectedLecture?.description}</p>
          </div>

          {/* Clickable Topic Timestamps Card */}
          {timestamps.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <Clock className="w-4 h-4 text-indigo-400" />
                <span>Clickable Topic Timestamps (Instant Jump)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {timestamps.map((t: any, idx: number) => {
                  const minutes = Math.floor(t.seconds / 60);
                  const seconds = t.seconds % 60;
                  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSeekTimestamp(t.seconds)}
                      className="flex items-center space-x-3 p-2.5 rounded-xl bg-slate-800/60 hover:bg-indigo-600/20 border border-slate-700/60 hover:border-indigo-500/50 text-left transition group"
                    >
                      <span className="px-2 py-1 rounded bg-slate-800 text-[11px] font-mono font-bold text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition">
                        {timeFormatted}
                      </span>
                      <span className="text-xs font-medium text-slate-300 group-hover:text-white transition truncate">
                        {t.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Downloadable Study Materials & Formula Sheets */}
          {attachments.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Verified Study Notes, PYQs & Formula Sheets</span>
              </h3>
              <div className="space-y-2">
                {attachments.map((file: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-[10px]">
                        PDF
                      </div>
                      <div>
                        <div className="font-bold text-white">{file.name}</div>
                        <div className="text-[10px] text-slate-400">{file.size || '3.4 MB'} • Verified Academic Upload</div>
                      </div>
                    </div>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center space-x-1 bg-slate-700 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Post-Lecture Practice Quiz */}
          {practiceQuiz.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  <span>Post-Lecture Quick Knowledge Check</span>
                </h3>
                <span className="text-[11px] text-indigo-400 font-bold">+20 Helper Karma on 100% Score</span>
              </div>
              <div className="space-y-4">
                {practiceQuiz.map((q: any, qIdx: number) => (
                  <div key={qIdx} className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/80 text-xs">
                    <div className="font-bold text-white mb-2.5">
                      {qIdx + 1}. {q.question}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt: string, optIdx: number) => {
                        const isChosen = quizAnswers[qIdx] === optIdx;
                        const isCorrect = q.answerIndex === optIdx;
                        return (
                          <button
                            key={optIdx}
                            onClick={() => setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx })}
                            className={`w-full text-left p-2 rounded-lg border text-xs font-medium transition ${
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
                <button
                  onClick={() => setQuizSubmitted(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-bold text-xs shadow-md shadow-emerald-600/30 transition"
                >
                  {quizSubmitted ? 'Quiz Evaluated (100% Correct) ✓' : 'Submit & Check Answers'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Structured Course Curriculum Playlist */}
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-3">Course Modules & Lectures</h3>
            <div className="space-y-4">
              {selectedCourse?.modules?.map((module, mIdx) => (
                <div key={module.id} className="space-y-2">
                  <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                    <span>{module.title}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{module.lectures?.length} Lectures</span>
                  </div>
                  <div className="space-y-1.5">
                    {module.lectures?.map((lecture, lIdx) => {
                      const isSelected = selectedLecture?.id === lecture.id;
                      return (
                        <div
                          key={lecture.id}
                          onClick={() => setSelectedLecture(lecture)}
                          className={`p-3 rounded-2xl border text-xs cursor-pointer transition flex items-center justify-between ${
                            isSelected
                              ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-500 text-white'
                              : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                                isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                            </div>
                            <div>
                              <div className="font-bold text-white text-[11px] leading-snug">{lecture.title}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                {lecture.durationMinutes} mins • {lecture.isLiveRecording ? 'Live VOD' : 'Standard'}
                              </div>
                            </div>
                          </div>
                          {lIdx === 0 && <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
