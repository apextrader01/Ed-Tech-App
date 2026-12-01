'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  Rocket,
  Code,
  ThumbsUp,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  Plus,
  Send,
  Copy,
  Check,
  ExternalLink,
  BookOpen,
  HelpCircle,
  Filter,
  Briefcase,
  Lock,
} from 'lucide-react';
import { api } from '../lib/api';
import { CohortRoom, TopicPost, StartupIdea } from '../types';

export const CampusBuildersHub: React.FC = () => {
  const { user, role, refreshUser } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'peers' | 'startups'>('peers');

  // Sub-Tab A: Peer Rooms State
  const [rooms, setRooms] = useState<CohortRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<CohortRoom | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [posts, setPosts] = useState<TopicPost[]>([]);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // New Post Form State
  const [showPostModal, setShowPostModal] = useState(false);
  const [newPostCategory, setNewPostCategory] = useState<'NOTES' | 'EXAM_IMP' | 'LAB_CODE' | 'QUICK_DOUBT'>('LAB_CODE');
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCode, setNewPostCode] = useState('');
  const [newPostLanguage, setNewPostLanguage] = useState('python');

  // Comment input per post
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Sub-Tab B: Startup Idea Launchpad State
  const [startups, setStartups] = useState<StartupIdea[]>([]);
  const [domainFilter, setDomainFilter] = useState<string>('ALL');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [showStartupModal, setShowStartupModal] = useState(false);
  const [selectedStartupForApply, setSelectedStartupForApply] = useState<StartupIdea | null>(null);
  const [applyRole, setApplyRole] = useState('');
  const [applyPitch, setApplyPitch] = useState('');
  const [applyPortfolio, setApplyPortfolio] = useState(user?.studentProfile?.githubUrl || '');

  // New Startup Pitch State
  const [newStartupTitle, setNewStartupTitle] = useState('');
  const [newStartupHook, setNewStartupHook] = useState('');
  const [newStartupProblem, setNewStartupProblem] = useState('');
  const [newStartupSolution, setNewStartupSolution] = useState('');
  const [newStartupDomain, setNewStartupDomain] = useState('AI_SAAS');
  const [newStartupStage, setNewStartupStage] = useState('WORKING_MVP');
  const [newStartupRoles, setNewStartupRoles] = useState('React Native Dev, UI/UX Designer');
  const [newStartupDemo, setNewStartupDemo] = useState('');
  const [newStartupDeck, setNewStartupDeck] = useState('');

  // Active Team Workspace Modal
  const [activeWorkspaceIdea, setActiveWorkspaceIdea] = useState<any | null>(null);
  const [workspaceMsg, setWorkspaceMsg] = useState('');

  useEffect(() => {
    loadRooms();
    loadStartups();
  }, []);

  const loadRooms = async () => {
    try {
      const res = await api.getCohortRooms({ branch: 'CSE', semester: 6 });
      if (res.success && res.rooms?.length > 0) {
        setRooms(res.rooms);
        setSelectedRoom(res.rooms[0]);
        loadPosts(res.rooms[0].id);
      }
    } catch (e) {}
  };

  const loadPosts = async (roomId: string, category?: string) => {
    try {
      const cat = category && category !== 'ALL' ? category : undefined;
      const res = await api.getRoomPosts(roomId, cat);
      if (res.success) {
        setPosts(res.posts || []);
      }
    } catch (e) {}
  };

  const loadStartups = async () => {
    try {
      const res = await api.getStartupIdeas();
      if (res.success) {
        setStartups(res.ideas || []);
      }
    } catch (e) {}
  };

  const handleSelectRoom = (room: CohortRoom) => {
    setSelectedRoom(room);
    loadPosts(room.id, categoryFilter);
  };

  const handleFilterCategory = (cat: string) => {
    setCategoryFilter(cat);
    if (selectedRoom) {
      loadPosts(selectedRoom.id, cat);
    }
  };

  const handleUpvotePost = async (postId: string) => {
    try {
      const res = await api.upvotePost(postId);
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, upvotes: res.upvotes, hasUpvoted: res.upvoted } : p
          )
        );
        await refreshUser();
      }
    } catch (e) {}
  };

  const handleAddComment = async (postId: string) => {
    const text = commentInputs[postId];
    if (!text?.trim()) return;

    try {
      const res = await api.addComment(postId, text.trim());
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  comments: [...(p.comments || []), res.comment],
                }
              : p
          )
        );
        setCommentInputs({ ...commentInputs, [postId]: '' });
        await refreshUser();
      }
    } catch (e) {}
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !newPostTitle.trim() || !newPostContent.trim()) return;

    try {
      const res = await api.createTopicPost({
        roomId: selectedRoom.id,
        category: newPostCategory,
        title: newPostTitle.trim(),
        content: newPostContent.trim(),
        codeSnippet: newPostCode.trim() || null,
        codeLanguage: newPostLanguage,
      });

      if (res.success) {
        setPosts([res.post, ...posts]);
        setShowPostModal(false);
        setNewPostTitle('');
        setNewPostContent('');
        setNewPostCode('');
        await refreshUser();
      }
    } catch (e) {}
  };

  const handleCreateStartup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStartupTitle.trim() || !newStartupProblem.trim() || !newStartupSolution.trim()) return;

    try {
      const rolesArray = newStartupRoles.split(',').map((r) => r.trim()).filter(Boolean);
      const res = await api.createStartupIdea({
        title: newStartupTitle.trim(),
        oneLineHook: newStartupHook.trim() || newStartupTitle.trim(),
        problem: newStartupProblem.trim(),
        solution: newStartupSolution.trim(),
        domain: newStartupDomain,
        stage: newStartupStage,
        openRolesJson: JSON.stringify(rolesArray),
        demoUrl: newStartupDemo.trim() || null,
        pitchDeckUrl: newStartupDeck.trim() || null,
      });

      if (res.success) {
        setStartups([res.idea, ...startups]);
        setShowStartupModal(false);
        setNewStartupTitle('');
        setNewStartupProblem('');
        setNewStartupSolution('');
      }
    } catch (e) {}
  };

  const handleApplyToTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartupForApply) return;

    try {
      const res = await api.applyToStartup(selectedStartupForApply.id, {
        appliedRole: applyRole || 'Core Contributor',
        pitchNote: applyPitch || 'Passionate about building the MVP.',
        portfolioUrl: applyPortfolio || null,
      });

      if (res.success) {
        alert('Application submitted to the founder! They will review your credentials and grant workspace access.');
        setSelectedStartupForApply(null);
        loadStartups();
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleEndorseIdea = async (ideaId: string) => {
    try {
      const res = await api.endorseStartupIdea(ideaId, 'Endorsed for technical viability and sound engineering architecture.');
      if (res.success) {
        setStartups((prev) => prev.map((s) => (s.id === ideaId ? res.idea : s)));
        alert('Awarded "Mentor Reviewed" badge to student startup!');
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleOpenWorkspace = async (ideaId: string) => {
    try {
      const res = await api.getTeamWorkspace(ideaId);
      if (res.success) {
        setActiveWorkspaceIdea(res.workspace);
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const copyCodeToClipboard = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Navigation Sub-Tabs Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 mb-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800/80">
          <button
            onClick={() => setActiveSubTab('peers')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeSubTab === 'peers'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Sub-Tab A: Same-Semester & Subject Peer Rooms</span>
          </button>
          <button
            onClick={() => setActiveSubTab('startups')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeSubTab === 'startups'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Rocket className="w-4 h-4" />
            <span>Sub-Tab B: Startup Idea & Co-Founder Launchpad</span>
          </button>
        </div>

        {/* Action Button depending on active tab */}
        {activeSubTab === 'peers' ? (
          <button
            onClick={() => setShowPostModal(true)}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Share Note / Lab Code (+5 Karma)</span>
          </button>
        ) : (
          <button
            onClick={() => setShowStartupModal(true)}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30 transition self-start sm:self-auto"
          >
            <Rocket className="w-4 h-4" />
            <span>Pitch Startup (SHA-256 IP Protected)</span>
          </button>
        )}
      </div>

      {/* SUB-TAB A: PEER ROOMS & TOPIC SHARING FEED */}
      {activeSubTab === 'peers' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Col: Cohort Room Selector */}
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                My Cohort Peer Rooms
              </h3>
              <div className="space-y-2">
                {rooms.map((room) => {
                  const isSelected = selectedRoom?.id === room.id;
                  return (
                    <div
                      key={room.id}
                      onClick={() => handleSelectRoom(room)}
                      className={`p-3 rounded-2xl border text-xs cursor-pointer transition ${
                        isSelected
                          ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-500 text-white'
                          : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600 text-slate-300'
                      }`}
                    >
                      <div className="font-bold text-white text-[11px] leading-snug">{room.name}</div>
                      <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
                        <span>{room.subject}</span>
                        <span className="font-mono text-indigo-400">{room._count?.posts || 0} posts</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Helper Karma Info Card */}
            <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-800/40 rounded-3xl p-5">
              <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Helper Karma Reward Engine</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Earn <strong className="text-white">+10 Karma</strong> whenever a peer upvotes your lab code, and <strong className="text-white">+3 Karma</strong> for answering doubts.
                Helper Karma is directly displayed on placement cards for recruiter shortlisting.
              </p>
            </div>
          </div>

          {/* Right 3 Cols: Category Filter + Feed of Posts */}
          <div className="lg:col-span-3 space-y-4">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-900 border border-slate-800 p-2 rounded-2xl">
              {[
                { id: 'ALL', label: 'All Discussions' },
                { id: 'LAB_CODE', label: '💻 Lab Code / Circuit Help' },
                { id: 'NOTES', label: '📝 Short Notes & Summaries' },
                { id: 'EXAM_IMP', label: '🎯 Exam Important Questions' },
                { id: 'QUICK_DOUBT', label: '❓ Quick Doubt' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleFilterCategory(cat.id)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-bold transition ${
                    categoryFilter === cat.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Posts Feed */}
            {posts.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
                No topic posts in this category yet. Be the first to share notes or lab code!
              </div>
            ) : (
              posts.map((post) => (
                <div
                  key={post.id}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 transition hover:border-slate-700"
                >
                  {/* Author Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img
                        src={post.author?.avatarUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&q=80'}
                        alt="author"
                        className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/40"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white text-xs">{post.author?.name}</span>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.2 rounded-full font-bold">
                            ⚡ {post.author?.studentProfile?.helperKarma || 100} Karma
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {post.author?.studentProfile?.college || 'Engineering Peer'} • Sem {post.author?.studentProfile?.semester || 6}
                        </div>
                      </div>
                    </div>

                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                      {post.category}
                    </span>
                  </div>

                  {/* Title & Body Content */}
                  <div>
                    <h3 className="text-sm font-extrabold text-white leading-snug">{post.title}</h3>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{post.content}</p>
                  </div>

                  {/* Inline Code Snippet Viewer with Copy Button */}
                  {post.codeSnippet && (
                    <div className="relative rounded-2xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs overflow-x-auto text-slate-200">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 text-[11px] text-slate-500">
                        <span>Language: {post.codeLanguage || 'python'}</span>
                        <button
                          onClick={() => copyCodeToClipboard(post.id, post.codeSnippet!)}
                          className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 transition"
                        >
                          {copiedCodeId === post.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400 font-bold">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap">{post.codeSnippet}</pre>
                    </div>
                  )}

                  {/* Actions & Karma Upvote */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                    <button
                      onClick={() => handleUpvotePost(post.id)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        post.hasUpvoted
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{post.upvotes} Upvotes (+10 Karma)</span>
                    </button>

                    <span className="text-xs text-slate-500 font-medium">
                      {post.comments?.length || 0} Replies
                    </span>
                  </div>

                  {/* Nested Comments Thread */}
                  {post.comments && post.comments.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-800/40">
                      {post.comments.map((comm) => (
                        <div key={comm.id} className="p-2.5 rounded-xl bg-slate-800/40 text-xs">
                          <span className="font-bold text-white text-[11px] mr-2">{comm.author?.name}:</span>
                          <span className="text-slate-300">{comm.content}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Input */}
                  <div className="flex space-x-2 pt-1">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                      placeholder="Write helpful answer (+3 Karma)..."
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAddComment(post.id)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-xl text-xs font-semibold transition"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB B: STARTUP IDEA & CO-FOUNDER LAUNCHPAD */}
      {activeSubTab === 'startups' && (
        <div className="space-y-6">
          {/* Filter Pills */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl flex flex-wrap items-center justify-between gap-3 shadow-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mr-1">Domain:</span>
              {['ALL', 'HEALTHTECH', 'AI_SAAS', 'FINTECH', 'EV_HARDWARE', 'EDTECH'].map((dom) => (
                <button
                  key={dom}
                  onClick={() => setDomainFilter(dom)}
                  className={`text-xs px-3 py-1 rounded-xl font-bold transition ${
                    domainFilter === dom
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {dom}
                </button>
              ))}
            </div>

            <div className="text-xs font-mono text-slate-400">
              Showing {startups.length} Student Ventures
            </div>
          </div>

          {/* Startups Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {startups.map((idea) => {
              const openRoles = (() => {
                try {
                  return JSON.parse(idea.openRolesJson || '[]');
                } catch (e) {
                  return [];
                }
              })();

              const isFounder = idea.founderId === user?.id;

              return (
                <div
                  key={idea.id}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
                >
                  <div className="space-y-3">
                    {/* Domain & Stage Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {idea.domain}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {idea.stage}
                        </span>
                      </div>

                      {/* Mentor Endorsement Badge */}
                      {idea.isMentorEndorsed && (
                        <div
                          title="Verified by faculty director"
                          className="flex items-center space-x-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-2 py-0.5 rounded-full text-[10px] font-bold"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                          <span>Mentor Reviewed</span>
                        </div>
                      )}
                    </div>

                    {/* Startup Title & Hook */}
                    <div>
                      <h3 className="text-base font-extrabold text-white">{idea.title}</h3>
                      <p className="text-xs text-indigo-300 font-medium mt-0.5">{idea.oneLineHook}</p>
                    </div>

                    {/* Problem & Solution Snaps */}
                    <div className="space-y-2 text-xs bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
                      <div>
                        <strong className="text-slate-400">Problem: </strong>
                        <span className="text-slate-300">{idea.problem}</span>
                      </div>
                      <div>
                        <strong className="text-slate-400">Proposed Solution: </strong>
                        <span className="text-slate-300">{idea.solution}</span>
                      </div>
                    </div>

                    {/* Cryptographic SHA-256 IP Protection Fingerprint */}
                    {idea.originalityHash && (
                      <div className="text-[10px] font-mono text-slate-500 bg-slate-800/40 px-3 py-1.5 rounded-xl border border-slate-800 truncate">
                        🔒 SHA-256 IP Fingerprint: {idea.originalityHash}
                      </div>
                    )}

                    {/* Open Roles Needed */}
                    {openRoles.length > 0 && (
                      <div>
                        <div className="text-[11px] font-bold text-slate-300 mb-1.5">Open Co-Founder Roles:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {openRoles.map((roleStr: string, idx: number) => (
                            <span
                              key={idx}
                              className="text-[10px] font-semibold bg-indigo-950/60 text-indigo-300 border border-indigo-800/60 px-2.5 py-1 rounded-lg"
                            >
                              Need: {roleStr}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <div className="text-[11px] text-slate-400">
                      Founder: <strong className="text-white">{idea.founder?.name}</strong>
                    </div>

                    <div className="flex space-x-2">
                      {/* Mentor Endorse Button (for Tutors) */}
                      {(role === 'TUTOR' || role === 'ADMIN') && !idea.isMentorEndorsed && (
                        <button
                          onClick={() => handleEndorseIdea(idea.id)}
                          className="bg-amber-600 hover:bg-amber-500 text-white text-xs px-3 py-1.5 rounded-xl font-bold transition"
                        >
                          Endorse Startup
                        </button>
                      )}

                      {/* Team Workspace if member or founder */}
                      <button
                        onClick={() => handleOpenWorkspace(idea.id)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-3 py-1.5 rounded-xl font-semibold transition"
                      >
                        Team Workspace
                      </button>

                      {/* 1-Click Apply to Join Team */}
                      {!isFounder && role === 'STUDENT' && (
                        <button
                          onClick={() => setSelectedStartupForApply(idea)}
                          className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold shadow-md shadow-indigo-600/30 transition"
                        >
                          Apply to Team
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: POST SHARING (Notes, Code, Doubts) */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">Share Topic / Code in {selectedRoom?.name}</h3>
            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={newPostCategory}
                  onChange={(e) => setNewPostCategory(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="LAB_CODE">💻 Lab Code / Circuit Help</option>
                  <option value="NOTES">📝 Short Notes & Summaries</option>
                  <option value="EXAM_IMP">🎯 Exam Important Questions</option>
                  <option value="QUICK_DOUBT">❓ Quick Doubt</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Post Title</label>
                <input
                  type="text"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder="e.g. Lab 4 Working Python RPC Server Implementation"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Explanation / Context</label>
                <textarea
                  rows={3}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Explain your approach, edge cases handled, or question..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Code Snippet (Optional)</label>
                <textarea
                  rows={4}
                  value={newPostCode}
                  onChange={(e) => setNewPostCode(e.target.value)}
                  placeholder="Paste syntax-highlighted code here..."
                  className="w-full bg-slate-950 font-mono border border-slate-700 rounded-xl p-3 text-xs text-emerald-400"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30"
                >
                  Publish (+5 Karma)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: APPLY TO JOIN STARTUP TEAM */}
      {selectedStartupForApply && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Join Team: {selectedStartupForApply.title}</h3>
            <p className="text-xs text-slate-400 mb-4">
              Submit your pitch to the student founder with your GitHub portfolio.
            </p>

            <form onSubmit={handleApplyToTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Role</label>
                <input
                  type="text"
                  value={applyRole}
                  onChange={(e) => setApplyRole(e.target.value)}
                  placeholder="e.g. React Native Dev"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Why are you a fit? (Pitch Note)</label>
                <textarea
                  rows={3}
                  value={applyPitch}
                  onChange={(e) => setApplyPitch(e.target.value)}
                  placeholder="Highlight your previous projects, stack proficiency, or hackathon wins..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">GitHub / Portfolio URL</label>
                <input
                  type="url"
                  value={applyPortfolio}
                  onChange={(e) => setApplyPortfolio(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedStartupForApply(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PITCH STARTUP IDEA (With SHA-256 IP Fingerprint) */}
      {showStartupModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl my-8">
            <h3 className="text-base font-bold text-white mb-1">Startup Idea & Co-Founder Pitch Composer</h3>
            <p className="text-xs text-slate-400 mb-4">
              Your submission is cryptographically hashed with SHA-256 to prove originality and protect student IP.
            </p>

            <form onSubmit={handleCreateStartup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Startup Title</label>
                <input
                  type="text"
                  value={newStartupTitle}
                  onChange={(e) => setNewStartupTitle(e.target.value)}
                  placeholder="e.g. NeuroPulse AI"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">One-Line Hook</label>
                <input
                  type="text"
                  value={newStartupHook}
                  onChange={(e) => setNewStartupHook(e.target.value)}
                  placeholder="e.g. Low-cost EEG neural headband predicting epileptic seizures."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Domain Tag</label>
                  <select
                    value={newStartupDomain}
                    onChange={(e) => setNewStartupDomain(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="AI_SAAS">AI / SaaS</option>
                    <option value="HEALTHTECH">HealthTech</option>
                    <option value="FINTECH">FinTech</option>
                    <option value="EV_HARDWARE">EV / Hardware</option>
                    <option value="AGRITECH">AgriTech</option>
                    <option value="EDTECH">EdTech</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Current Execution Stage</label>
                  <select
                    value={newStartupStage}
                    onChange={(e) => setNewStartupStage(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="IDEA">Idea Stage</option>
                    <option value="WIREFRAME">Wireframe / Specs</option>
                    <option value="WORKING_MVP">Working MVP</option>
                    <option value="EARLY_USERS">Early Users</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Problem Statement</label>
                <textarea
                  rows={2}
                  value={newStartupProblem}
                  onChange={(e) => setNewStartupProblem(e.target.value)}
                  placeholder="What critical bottleneck are you solving?"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Proposed Solution & Tech Stack</label>
                <textarea
                  rows={2}
                  value={newStartupSolution}
                  onChange={(e) => setNewStartupSolution(e.target.value)}
                  placeholder="How does your architecture or prototype solve this?"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Open Roles Needed (Comma-separated)</label>
                <input
                  type="text"
                  value={newStartupRoles}
                  onChange={(e) => setNewStartupRoles(e.target.value)}
                  placeholder="e.g. React Native Dev, C++ Firmware Dev, UI/UX Designer"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowStartupModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30"
                >
                  Register Pitch & Timestamp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TEAM WORKSPACE & CHAT */}
      {activeWorkspaceIdea && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white">{activeWorkspaceIdea.title} — Team Workspace</h3>
                <p className="text-xs text-emerald-400">Restricted to approved co-founders</p>
              </div>
              <button
                onClick={() => setActiveWorkspaceIdea(null)}
                className="p-1.5 bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="h-64 overflow-y-auto bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
              {activeWorkspaceIdea.teamMessages?.length === 0 ? (
                <p className="text-center text-slate-500 py-10">No team messages yet. Say hello to your co-founders!</p>
              ) : (
                activeWorkspaceIdea.teamMessages?.map((m: any) => (
                  <div key={m.id} className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                    <span className="font-bold text-white mr-2">{m.sender?.name}:</span>
                    <span className="text-slate-300">{m.message}</span>
                  </div>
                ))
              )}
            </div>

            <div className="flex space-x-2">
              <input
                type="text"
                value={workspaceMsg}
                onChange={(e) => setWorkspaceMsg(e.target.value)}
                placeholder="Message team workspace..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button
                onClick={() => {
                  if (workspaceMsg.trim()) {
                    setActiveWorkspaceIdea((prev: any) => ({
                      ...prev,
                      teamMessages: [
                        ...(prev.teamMessages || []),
                        { id: Date.now(), sender: { name: user?.name }, message: workspaceMsg.trim() },
                      ],
                    }));
                    setWorkspaceMsg('');
                  }
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
