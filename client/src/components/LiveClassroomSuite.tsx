'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  Monitor,
  Edit3,
  MessageSquare,
  HelpCircle,
  Hand,
  BarChart2,
  Send,
  ThumbsUp,
  Clock,
  ShieldAlert,
  Play,
  Square,
  Users,
  Award,
  ChevronRight,
  ChevronLeft,
  Trash2,
} from 'lucide-react';
import { getSocket } from '../lib/socket';
import { api } from '../lib/api';

interface LiveClassroomSuiteProps {
  sessionId?: string;
}

export const LiveClassroomSuite: React.FC<LiveClassroomSuiteProps> = ({ sessionId }) => {
  const { user, role } = useAuth();
  const socket = getSocket();

  // Classroom & Stream State
  const [session, setSession] = useState<any>(null);
  const [onlineCount, setOnlineCount] = useState<number>(14);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [isVideoOn, setIsVideoOn] = useState<boolean>(true);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'chat' | 'doubts' | 'hand' | 'polls'>('chat');
  const [showWhiteboard, setShowWhiteboard] = useState<boolean>(false);

  // Chat Tab State
  const [chatMessages, setChatMessages] = useState<any[]>([
    { id: '1', senderName: 'Dr. Vikram Menon', role: 'TUTOR', message: 'Welcome class! Today we prove the CAP theorem.', timestamp: '10:02 AM' },
    { id: '2', senderName: 'Ananya Iyer', role: 'STUDENT', message: 'Sir, will we also cover Kafka partition rebalancing?', timestamp: '10:04 AM' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [rateLimitWarning, setRateLimitWarning] = useState<string | null>(null);

  // Doubts Tab State
  const [doubts, setDoubts] = useState<any[]>([
    {
      id: 'q1',
      studentName: 'Rohan Sharma',
      questionText: 'How does Google Cloud Spanner overcome speed-of-light latency with TrueTime GPS atomic clocks?',
      upvotes: 18,
      isAnswered: false,
    },
    {
      id: 'q2',
      studentName: 'Kavya Rao',
      questionText: 'Can a system be both CA and P if network partitions never occur in local LANs?',
      upvotes: 12,
      isAnswered: true,
    },
  ]);
  const [doubtInput, setDoubtInput] = useState('');

  // Raise Hand Queue State
  const [raiseHandList, setRaiseHandList] = useState<any[]>([
    { id: 'rh1', studentId: 'student-rohan', studentName: 'Rohan Sharma', status: 'PENDING', requestedAt: '10:14 AM' },
  ]);
  const [hasRaisedHand, setHasRaisedHand] = useState(false);

  // Polls Tab State
  const [activePoll, setActivePoll] = useState<any>({
    id: 'poll-1',
    question: 'Which database design guarantees Consistency and Partition Tolerance (CP) in CAP theorem?',
    options: ['Apache Cassandra', 'Google Cloud Spanner / HBase', 'Amazon DynamoDB (Default)', 'CouchDB'],
    correctOptionIndex: 1,
    durationSeconds: 45,
    hasVoted: false,
    selectedOption: null as number | null,
    results: { 0: 3, 1: 18, 2: 4, 3: 1 },
    totalVotes: 26,
  });
  const [showPollModal, setShowPollModal] = useState(false);
  const [newPollQuestion, setNewPollQuestion] = useState('');
  const [newPollOptions, setNewPollOptions] = useState(['', '', '']);
  const [newPollCorrectIndex, setNewPollCorrectIndex] = useState(0);

  // Whiteboard Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [whiteboardColor, setWhiteboardColor] = useState('#4f46e5');
  const [isDrawing, setIsDrawing] = useState(false);
  const [whiteboardPage, setWhiteboardPage] = useState(1);

  // Dynamic DRM Watermark Position
  const [watermarkPos, setWatermarkPos] = useState({ top: 20, left: 30 });

  useEffect(() => {
    // Drifting watermark animation every 4 seconds to defeat canvas screen recorders
    const interval = setInterval(() => {
      setWatermarkPos({
        top: Math.floor(15 + Math.random() * 65),
        left: Math.floor(10 + Math.random() * 70),
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const activeSessionId = sessionId || 'room-vtu-dist-sys-live-01';

  useEffect(() => {
    // Join socket room
    socket.emit('classroom:join', {
      sessionId: activeSessionId,
      userId: user?.id || 'demo-user',
      role: role || 'STUDENT',
      name: user?.name || 'Class Participant',
    });

    socket.on('classroom:sync_state', (data: any) => {
      if (data?.session) setSession(data.session);
      if (data?.onlineCount) setOnlineCount(data.onlineCount);
    });

    socket.on('classroom:chat_broadcast', (msg: any) => {
      setChatMessages((prev) => [...prev, msg]);
    });

    socket.on('classroom:rate_limited', (data: any) => {
      setRateLimitWarning(data.message);
      setTimeout(() => setRateLimitWarning(null), 3500);
    });

    socket.on('classroom:doubt_new', (doubt: any) => {
      setDoubts((prev) => [doubt, ...prev]);
    });

    socket.on('classroom:doubt_updated', (updated: any) => {
      setDoubts((prev) => prev.map((d) => (d.id === updated.id ? { ...d, upvotes: updated.upvotes } : d)));
    });

    socket.on('classroom:poll_active', (pollData: any) => {
      setActivePoll({
        ...pollData,
        hasVoted: false,
        selectedOption: null,
        results: {},
        totalVotes: 0,
      });
    });

    socket.on('classroom:poll_results_update', (data: any) => {
      setActivePoll((prev: any) => ({
        ...prev,
        results: data.distribution,
        totalVotes: data.totalVotes,
      }));
    });

    return () => {
      socket.off('classroom:sync_state');
      socket.off('classroom:chat_broadcast');
      socket.off('classroom:rate_limited');
      socket.off('classroom:doubt_new');
      socket.off('classroom:doubt_updated');
      socket.off('classroom:poll_active');
      socket.off('classroom:poll_results_update');
    };
  }, [activeSessionId, user]);

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    socket.emit('classroom:chat_message', {
      sessionId: activeSessionId,
      senderId: user?.id || 'demo-id',
      senderName: user?.name || 'Anonymous',
      role: role || 'STUDENT',
      message: chatInput.trim(),
    });

    setChatInput('');
  };

  const handleAskDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtInput.trim()) return;

    socket.emit('classroom:doubt_ask', {
      sessionId: activeSessionId,
      studentId: user?.id || 'demo-id',
      studentName: user?.name || 'Rohan Sharma',
      questionText: doubtInput.trim(),
    });

    setDoubtInput('');
  };

  const handleUpvoteDoubt = (questionId: string) => {
    socket.emit('classroom:doubt_upvote', {
      sessionId: activeSessionId,
      questionId,
    });
  };

  const handleToggleRaiseHand = () => {
    const nextState = !hasRaisedHand;
    setHasRaisedHand(nextState);
    if (nextState) {
      socket.emit('classroom:raise_hand', {
        sessionId: activeSessionId,
        studentId: user?.id || 'demo-id',
        studentName: user?.name || 'Rohan Sharma',
      });
    }
  };

  const handleVotePoll = (optionIndex: number) => {
    if (activePoll.hasVoted) return;
    setActivePoll((prev: any) => ({
      ...prev,
      hasVoted: true,
      selectedOption: optionIndex,
    }));

    socket.emit('classroom:poll_vote', {
      sessionId: activeSessionId,
      pollId: activePoll.id,
      studentId: user?.id || 'demo-id',
      selectedOption: optionIndex,
    });
  };

  const handleEndClassLiveToVod = async () => {
    if (confirm('End live session now? This will automatically sync the recording into the VOD Study Vault with chapter timestamps.')) {
      try {
        await api.endLiveSession(activeSessionId, {
          lectureTitle: 'Live Masterclass: CAP Theorem Proofs & Kafka Partitioning Deep-Dive',
          chapterTimestamps: [
            { seconds: 0, title: 'Introduction & Raft Architecture' },
            { seconds: 600, title: 'CAP Theorem Formal Proof' },
            { seconds: 1500, title: 'Live MCQ Quiz & Results' },
            { seconds: 2400, title: 'Student Q&A on Cloud Spanner' },
          ],
        });
        alert('Live class ended! Synced automatically to VOD Study Vault with clickable topic timestamps.');
      } catch (e: any) {
        alert(e.message);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Classroom Status Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-3.5 h-3.5 rounded-full bg-rose-500 animate-pulse" />
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-rose-400">LIVE BROADCAST</span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-indigo-400 font-semibold">CSE Semester 6 • Distributed Systems</span>
            </div>
            <h1 className="text-lg font-extrabold text-white">
              CAP Theorem Proofs, Vector Clocks & Kafka Partitioning Deep-Dive
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 bg-slate-800 border border-slate-700/80 text-slate-300 px-3 py-1.5 rounded-xl text-xs font-bold">
            <Users className="w-4 h-4 text-emerald-400" />
            <span>{onlineCount} Peers Active</span>
          </div>

          {/* Tutor-Only End Class / Auto Live-to-VOD Sync */}
          {(role === 'TUTOR' || role === 'ADMIN') && (
            <button
              onClick={handleEndClassLiveToVod}
              className="bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-rose-600/30 transition"
            >
              <Square className="w-3.5 h-3.5 fill-white" />
              <span>End & Sync to VOD Vault</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Classroom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Video Stream / Whiteboard Screen Canvas */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex items-center justify-center">
            {showWhiteboard ? (
              /* Interactive Digital Whiteboard Canvas */
              <div className="absolute inset-0 bg-slate-950 flex flex-col">
                <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2 text-white font-bold">
                    <Edit3 className="w-4 h-4 text-indigo-400" />
                    <span>Digital Whiteboard (Page {whiteboardPage} of 3)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#ffffff'].map((color) => (
                      <button
                        key={color}
                        onClick={() => setWhiteboardColor(color)}
                        style={{ backgroundColor: color }}
                        className={`w-5 h-5 rounded-full border ${
                          whiteboardColor === color ? 'ring-2 ring-white scale-110' : 'border-transparent'
                        }`}
                      />
                    ))}
                    <button
                      onClick={() => setWhiteboardPage(Math.max(1, whiteboardPage - 1))}
                      className="p-1 bg-slate-800 rounded text-slate-300 hover:text-white"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setWhiteboardPage(whiteboardPage + 1)}
                      className="p-1 bg-slate-800 rounded text-slate-300 hover:text-white"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 p-6 relative flex flex-col justify-center items-center text-center">
                  <div className="border border-indigo-500/30 bg-indigo-950/20 rounded-2xl p-6 max-w-md w-full">
                    <div className="text-xs uppercase font-extrabold text-indigo-400 tracking-wider mb-2">
                      Live Mathematical Derivation
                    </div>
                    <div className="font-mono text-white text-sm bg-black/60 p-4 rounded-xl border border-slate-800 mb-3 text-left">
                      <div>// Vector Clock Rule:</div>
                      <div>VC_i(e)[i] = VC_i(e)[i] + 1</div>
                      <div className="text-emerald-400 mt-2">// On message receive:</div>
                      <div>VC_j[k] = max(VC_j[k], msg.VC[k])</div>
                    </div>
                    <p className="text-xs text-slate-400">
                      Synchronized real-time whiteboard canvas across all student viewports via WebSockets.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* Simulated WebRTC Stream / Screen Share */
              <>
                <video
                  src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                  autoPlay
                  loop
                  muted
                  className="w-full h-full object-cover"
                />
                {/* Floating dynamic academic DRM watermark: drifts across canvas */}
                <div
                  style={{ top: `${watermarkPos.top}%`, left: `${watermarkPos.left}%` }}
                  className="absolute pointer-events-none transition-all duration-1000 select-none z-30"
                >
                  <div className="bg-black/40 backdrop-blur-xs text-white/50 text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 tracking-widest">
                    ID: {user?.id.substring(0, 8)} • +91 {user?.phone || '9876543210'}
                  </div>
                </div>

                {/* Speaker Avatar Badge Overlay */}
                <div className="absolute top-4 left-4 z-20 flex items-center space-x-2 bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-xl border border-slate-700/60">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80"
                    alt="tutor"
                    className="w-6 h-6 rounded-lg object-cover ring-1 ring-indigo-400"
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold text-white leading-tight">Dr. Vikram Menon</div>
                    <div className="text-[10px] text-emerald-400 font-medium">Broadcasting 1080p 60FPS</div>
                  </div>
                </div>
              </>
            )}

            {/* Bottom Floating Control Bar */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20 flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-700/80 shadow-2xl">
              <button
                onClick={() => setIsMicOn(!isMicOn)}
                className={`p-2.5 rounded-xl transition ${
                  isMicOn ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-rose-600 text-white'
                }`}
              >
                {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsVideoOn(!isVideoOn)}
                className={`p-2.5 rounded-xl transition ${
                  isVideoOn ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-rose-600 text-white'
                }`}
              >
                {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsScreenSharing(!isScreenSharing)}
                className={`p-2.5 rounded-xl transition ${
                  isScreenSharing ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowWhiteboard(!showWhiteboard)}
                className={`p-2.5 rounded-xl transition ${
                  showWhiteboard ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <Edit3 className="w-4 h-4" />
              </button>

              {/* Student Raise Hand Toggle */}
              {role === 'STUDENT' && (
                <button
                  onClick={handleToggleRaiseHand}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition ${
                    hasRaisedHand
                      ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/40'
                      : 'bg-slate-800 text-amber-400 hover:bg-slate-700'
                  }`}
                >
                  <Hand className="w-4 h-4" />
                  <span>{hasRaisedHand ? 'Hand Raised' : 'Raise Hand'}</span>
                </button>
              )}

              {/* Tutor Trigger Poll Modal */}
              {(role === 'TUTOR' || role === 'ADMIN') && (
                <button
                  onClick={() => setShowPollModal(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition"
                >
                  <BarChart2 className="w-4 h-4" />
                  <span>Push MCQ Poll</span>
                </button>
              )}
            </div>
          </div>

          {/* Lecture Metadata Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-1.5">Lecture Blueprint & Core VTU Syllabus Outlines</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              This masterclass satisfies VTU Module 3 requirements on Distributed Consensus and Asynchronous Replication.
              Recorded copy will automatically publish into your VOD Study Vault with clickable topic timestamps.
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
                #CAPTheorem
              </span>
              <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
                #KafkaPartitioning
              </span>
              <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
                #VectorClocks
              </span>
              <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
                #VTU_Semester6
              </span>
            </div>
          </div>
        </div>

        {/* Right Col: Tabbed Interactive Real-Time Sidebar (Socket.IO + Redis) */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col h-[600px] shadow-2xl">
          {/* Sidebar Tab Selector */}
          <div className="grid grid-cols-4 bg-slate-950/80 border-b border-slate-800 p-1 text-xs font-bold text-center">
            {[
              { id: 'chat', label: 'Chat', icon: MessageSquare },
              { id: 'doubts', label: 'Q&A', icon: HelpCircle, badge: doubts.length },
              { id: 'hand', label: 'Mic', icon: Hand, badge: raiseHandList.length },
              { id: 'polls', label: 'Polls', icon: BarChart2, badge: 'Live' },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSidebarTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSidebarTab(tab.id as any)}
                  className={`py-2 rounded-xl transition flex flex-col items-center justify-center space-y-0.5 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-[10px]">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: LIVE CHAT (With 3s slow-mode rate limiting) */}
          {activeSidebarTab === 'chat' && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden p-4">
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {chatMessages.map((m) => (
                  <div key={m.id} className="text-xs">
                    <div className="flex items-center space-x-1.5 mb-0.5">
                      <span className="font-bold text-white">{m.senderName}</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-extrabold ${
                          m.role === 'TUTOR' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {m.role}
                      </span>
                      <span className="text-[10px] text-slate-500">{m.timestamp}</span>
                    </div>
                    <div className="text-slate-300 bg-slate-800/50 p-2.5 rounded-xl border border-slate-800">
                      {m.message}
                    </div>
                  </div>
                ))}
              </div>

              {rateLimitWarning && (
                <div className="p-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] mb-2 font-medium">
                  {rateLimitWarning}
                </div>
              )}

              <form onSubmit={handleSendChatMessage} className="pt-2">
                <div className="relative">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Message class peers (Slow-mode active: 3s)..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1.5 p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: MODERATED Q&A (Upvoting Top Peer Doubts) */}
          {activeSidebarTab === 'doubts' && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden p-4">
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                <div className="text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                  💡 Doubts with the most peer upvotes move to the top of the tutor's priority queue.
                </div>
                {doubts.map((d) => (
                  <div
                    key={d.id}
                    className={`p-3 rounded-2xl border text-xs transition ${
                      d.isAnswered ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-800/60 border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center space-x-1.5 mb-1">
                          <span className="font-bold text-white text-[11px]">{d.studentName}</span>
                          {d.isAnswered && (
                            <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                              Answered by Tutor
                            </span>
                          )}
                        </div>
                        <p className="text-slate-300 leading-snug">{d.questionText}</p>
                      </div>
                      <button
                        onClick={() => handleUpvoteDoubt(d.id)}
                        className="flex flex-col items-center justify-center bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 px-2 py-1.5 rounded-xl border border-indigo-500/30 transition flex-shrink-0"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold mt-0.5">{d.upvotes}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAskDoubt} className="pt-2">
                <div className="relative">
                  <input
                    type="text"
                    value={doubtInput}
                    onChange={(e) => setDoubtInput(e.target.value)}
                    placeholder="Submit a technical doubt for peer upvotes..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1.5 p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: RAISE HAND QUEUE */}
          {activeSidebarTab === 'hand' && (
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                ✋ Students requesting audio/mic stage access to clarify doubts verbally with the tutor.
              </div>
              {raiseHandList.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{item.studentName}</div>
                    <div className="text-[10px] text-amber-400">Requested at {item.requestedAt}</div>
                  </div>
                  {(role === 'TUTOR' || role === 'ADMIN') ? (
                    <div className="flex space-x-1.5">
                      <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold">
                        Approve Mic
                      </button>
                      <button className="bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded-lg text-[10px]">
                        Dismiss
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-mono">In Queue</span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: LIVE POLLS & TIMED QUIZZES */}
          {activeSidebarTab === 'polls' && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-800/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                    Live MCQ Quiz • {activePoll.durationSeconds}s Timer
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {activePoll.totalVotes} votes cast
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white mb-3 leading-snug">{activePoll.question}</h4>

                {/* Options List */}
                <div className="space-y-2">
                  {activePoll.options.map((opt: string, idx: number) => {
                    const isSelected = activePoll.selectedOption === idx;
                    const voteCount = activePoll.results[idx] || 0;
                    const percent = activePoll.totalVotes > 0 ? Math.round((voteCount / activePoll.totalVotes) * 100) : 0;
                    const isCorrect = activePoll.hasVoted && activePoll.correctOptionIndex === idx;

                    return (
                      <button
                        key={idx}
                        onClick={() => handleVotePoll(idx)}
                        disabled={activePoll.hasVoted}
                        className={`w-full text-left p-2.5 rounded-xl text-xs font-medium border relative overflow-hidden transition ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-600/30 text-white'
                            : isCorrect
                            ? 'border-emerald-500 bg-emerald-600/20 text-emerald-300'
                            : 'border-slate-700/80 bg-slate-800/70 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {/* Background Vote Percentage Bar */}
                        {activePoll.hasVoted && (
                          <div
                            style={{ width: `${percent}%` }}
                            className={`absolute inset-0 opacity-20 pointer-events-none transition-all duration-700 ${
                              isCorrect ? 'bg-emerald-500' : 'bg-indigo-500'
                            }`}
                          />
                        )}
                        <div className="relative z-10 flex items-center justify-between">
                          <span>{opt}</span>
                          {activePoll.hasVoted && (
                            <span className="text-[11px] font-mono font-bold">
                              {percent}% ({voteCount})
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activePoll.hasVoted && (
                  <div className="mt-3 text-center text-xs font-bold text-emerald-400">
                    ✓ Your answer has been logged! Top 5 fastest responders earn +15 Helper Karma.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
