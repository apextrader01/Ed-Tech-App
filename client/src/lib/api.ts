const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

export function getDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  let deviceId = localStorage.getItem('shortedge_device_id');
  if (!deviceId) {
    deviceId = `dev-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    localStorage.setItem('shortedge_device_id', deviceId);
  }
  return deviceId;
}

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_token') : null;
  const deviceId = getDeviceId();

  const headers: Record<string, string> = {
    'x-device-id': deviceId,
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && data.code === 'CONCURRENT_LOGIN_DETECTED') {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('shortedge_token');
        localStorage.removeItem('shortedge_user');
        window.dispatchEvent(new CustomEvent('shortedge:session_expired', { detail: data.message }));
      }
    }
    throw new Error(data.message || data.error || 'Request failed');
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials: any) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ ...credentials, deviceId: getDeviceId() }),
    }),
  sendOtp: (phone: string) =>
    apiRequest('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),
  verifyOtp: (phone: string, otp: string) =>
    apiRequest('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    }),
  registerStep1: (userData: any) =>
    apiRequest('/auth/register-step1', {
      method: 'POST',
      body: JSON.stringify({ ...userData, deviceId: getDeviceId() }),
    }),
  completeOnboarding: (onboardingData: any) =>
    apiRequest('/auth/complete-onboarding', {
      method: 'POST',
      body: JSON.stringify(onboardingData),
    }),
  getCurrentUser: () => apiRequest('/auth/me'),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),

  // Courses & Live
  getCourses: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiRequest(`/courses?${q}`);
  },
  getCourseById: (id: string) => apiRequest(`/courses/${id}`),
  updateWatchProgress: (progressData: any) =>
    apiRequest('/courses/progress', {
      method: 'POST',
      body: JSON.stringify(progressData),
    }),
  createCourse: (courseData: any) =>
    apiRequest('/courses', {
      method: 'POST',
      body: JSON.stringify(courseData),
    }),
  getLiveSession: (sessionId: string) => apiRequest(`/courses/live/${sessionId}`),
  createLiveSession: (sessionData: any) =>
    apiRequest('/courses/live/schedule', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    }),
  startLiveSession: (sessionId: string) =>
    apiRequest(`/courses/live/${sessionId}/start`, { method: 'POST' }),
  endLiveSession: (sessionId: string, data: any) =>
    apiRequest(`/courses/live/${sessionId}/end-sync`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Campus Cohorts & Peer Rooms
  getCohortRooms: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiRequest(`/campus/rooms?${q}`);
  },
  getRoomPosts: (roomId: string, category?: string) => {
    const q = category ? `?category=${category}` : '';
    return apiRequest(`/campus/rooms/${roomId}/posts${q}`);
  },
  createTopicPost: (postData: any) =>
    apiRequest('/campus/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    }),
  upvotePost: (postId: string) =>
    apiRequest(`/campus/posts/${postId}/upvote`, { method: 'POST' }),
  addComment: (postId: string, content: string) =>
    apiRequest(`/campus/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  // Startup Launchpad
  getStartupIdeas: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiRequest(`/campus/startups?${q}`);
  },
  createStartupIdea: (ideaData: any) =>
    apiRequest('/campus/startups', {
      method: 'POST',
      body: JSON.stringify(ideaData),
    }),
  applyToStartup: (ideaId: string, appData: any) =>
    apiRequest(`/campus/startups/${ideaId}/apply`, {
      method: 'POST',
      body: JSON.stringify(appData),
    }),
  reviewTeamApplication: (applicationId: string, status: string) =>
    apiRequest(`/campus/startups/applications/${applicationId}/review`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),
  endorseStartupIdea: (ideaId: string, mentorNotes: string) =>
    apiRequest(`/campus/startups/${ideaId}/endorse`, {
      method: 'POST',
      body: JSON.stringify({ mentorNotes }),
    }),
  getTeamWorkspace: (ideaId: string) => apiRequest(`/campus/startups/${ideaId}/workspace`),

  // Placements & ATS
  getDrives: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiRequest(`/placement/drives?${q}`);
  },
  getDriveById: (id: string) => apiRequest(`/placement/drives/${id}`),
  applyToDrive: (driveId: string) =>
    apiRequest(`/placement/drives/${driveId}/apply`, { method: 'POST' }),
  createDrive: (driveData: any) =>
    apiRequest('/placement/drives', {
      method: 'POST',
      body: JSON.stringify(driveData),
    }),
  getRecruiterDrives: () => apiRequest('/placement/recruiter/my-drives'),
  getDriveApplicants: (driveId: string, status?: string) => {
    const q = status ? `?status=${status}` : '';
    return apiRequest(`/placement/drives/${driveId}/applicants${q}`);
  },
  updateApplicantStatus: (applicationId: string, statusData: any) =>
    apiRequest(`/placement/applicants/${applicationId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusData),
    }),

  // Investor Venture Desk
  getCuratedStartups: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiRequest(`/investor/startups?${q}`);
  },
  requestPitchAccess: (ideaId: string, message: string) =>
    apiRequest(`/investor/startups/${ideaId}/request-pitch`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
  reviewPitchRequest: (requestId: string, status: string) =>
    apiRequest(`/investor/pitch-requests/${requestId}/review`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),
  getDealRoom: (ideaId: string) => apiRequest(`/investor/startups/${ideaId}/deal-room`),
  getMicroGrants: () => apiRequest('/investor/micro-grants'),

  // Assessments
  getAssessments: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiRequest(`/assessments?${q}`);
  },
  getAssessmentById: (id: string) => apiRequest(`/assessments/${id}`),
  submitAssessment: (id: string, attemptData: any) =>
    apiRequest(`/assessments/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify(attemptData),
    }),

  // Admin & ATS Resume
  getPlatformStats: () => apiRequest('/admin/stats'),
  getPendingApprovals: () => apiRequest('/admin/pending-approvals'),
  approveCompany: (companyId: string) =>
    apiRequest(`/admin/approve-company/${companyId}`, { method: 'POST' }),
  approveInvestor: (investorId: string) =>
    apiRequest(`/admin/approve-investor/${investorId}`, { method: 'POST' }),
  approveStudentId: (studentProfileId: string) =>
    apiRequest(`/admin/approve-student/${studentProfileId}`, { method: 'POST' }),
  getStudentAtsResume: (studentId?: string, format?: 'json' | 'pdf') => {
    const p = studentId ? `/${studentId}` : '';
    const f = format === 'pdf' ? '?format=pdf' : '';
    return apiRequest(`/admin/student-resume${p}${f}`);
  },

  // Payments
  createPaymentOrder: (courseId: string) =>
    apiRequest('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ courseId }),
    }),
  verifyPayment: (paymentData: any) =>
    apiRequest('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    }),

  // Notifications
  getNotifications: () => apiRequest('/notifications'),
  markNotificationAsRead: (id: string = 'all') =>
    apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
};
