export type UserRole = 'STUDENT' | 'TUTOR' | 'COMPANY' | 'INVESTOR' | 'ADMIN';

export interface StudentProfile {
  id: string;
  userId: string;
  college: string;
  university: string;
  branch: string;
  year: number;
  semester: number;
  subjectsJson: string;
  intentsJson: string;
  cgpa: number;
  activeBacklogs: number;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  resumeUrl?: string | null;
  studentIdCardUrl?: string | null;
  isCollegeIdVerified: boolean;
  helperKarma: number;
  consistencyStreakDays: number;
  referralCode?: string | null;
  codingPercentile: number;
  quantPercentile: number;
  corePercentile: number;
}

export interface TutorProfile {
  id: string;
  userId: string;
  headline: string;
  bio?: string | null;
  university: string;
  degreesJson: string;
  subjectsTaughtJson: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
}

export interface CompanyProfile {
  id: string;
  userId: string;
  companyName: string;
  cinGstin?: string | null;
  websiteUrl?: string | null;
  logoUrl?: string | null;
  description?: string | null;
  industry: string;
  headquarters: string;
  isApproved: boolean;
}

export interface InvestorProfile {
  id: string;
  userId: string;
  fundName: string;
  organizationType: string;
  linkedInUrl?: string | null;
  websiteUrl?: string | null;
  investmentStagesJson: string;
  ticketSizeMin: number;
  ticketSizeMax: number;
  portfolioSectorsJson: string;
  isApproved: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string | null;
  city?: string | null;
  state?: string | null;
  isVerified: boolean;
  activeDeviceId?: string | null;
  studentProfile?: StudentProfile | null;
  tutorProfile?: TutorProfile | null;
  companyProfile?: CompanyProfile | null;
  investorProfile?: InvestorProfile | null;
}

export interface Lecture {
  id: string;
  moduleId: string;
  title: string;
  description?: string | null;
  videoUrl: string;
  durationMinutes: number;
  orderIndex: number;
  isFreePreview: boolean;
  isLiveRecording: boolean;
  timestampsJson: string;
  attachmentsJson: string;
  practiceQuizJson: string;
}

export interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  orderIndex: number;
  lectures: Lecture[];
}

export interface Course {
  id: string;
  tutorId: string;
  tutor?: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    tutorProfile?: TutorProfile | null;
  };
  title: string;
  description: string;
  university: string;
  branch: string;
  semester: number;
  subject: string;
  price: number;
  thumbnailUrl?: string | null;
  modules: CourseModule[];
  _count?: { enrollments: number };
}

export interface LiveSession {
  id: string;
  courseId: string;
  tutorId: string;
  title: string;
  status: 'SCHEDULED' | 'LIVE' | 'ENDED';
  scheduledStartTime: string;
  startedAt?: string | null;
  endedAt?: string | null;
  roomToken: string;
  whiteboardState?: string | null;
  recordingVodUrl?: string | null;
  tutor?: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    phone: string;
    tutorProfile?: TutorProfile | null;
  };
  course?: Course;
  polls?: any[];
  questions?: any[];
  raiseHands?: any[];
}

export interface CohortRoom {
  id: string;
  name: string;
  branch: string;
  semester: number;
  subject: string;
  description?: string | null;
  _count?: { members: number; posts: number };
}

export interface TopicPost {
  id: string;
  roomId: string;
  authorId: string;
  category: 'NOTES' | 'EXAM_IMP' | 'LAB_CODE' | 'QUICK_DOUBT';
  title: string;
  content: string;
  codeSnippet?: string | null;
  codeLanguage?: string | null;
  attachmentsJson: string;
  upvotes: number;
  hasUpvoted?: boolean;
  createdAt: string;
  author: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    role: string;
    studentProfile?: {
      branch: string;
      semester: number;
      helperKarma: number;
      college: string;
    } | null;
  };
  comments?: Array<{
    id: string;
    content: string;
    createdAt: string;
    author: {
      id: string;
      name: string;
      avatarUrl?: string | null;
      studentProfile?: { helperKarma: number } | null;
    };
  }>;
}

export interface StartupIdea {
  id: string;
  founderId: string;
  title: string;
  oneLineHook: string;
  problem: string;
  solution: string;
  domain: string;
  stage: string;
  openRolesJson: string;
  demoUrl?: string | null;
  pitchDeckUrl?: string | null;
  githubUrl?: string | null;
  originalityHash?: string | null;
  isMentorEndorsed: boolean;
  mentorNotes?: string | null;
  founder: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    city?: string | null;
    state?: string | null;
    studentProfile?: StudentProfile | null;
  };
  endorsedByTutor?: {
    id: string;
    name: string;
    tutorProfile?: TutorProfile | null;
  } | null;
  members?: Array<{
    id: string;
    roleTitle: string;
    user: { id: string; name: string; avatarUrl?: string | null };
  }>;
  applications?: any[];
  pitchRequests?: any[];
  _count?: { applications: number; pitchRequests: number };
}

export interface InterviewDrive {
  id: string;
  companyId: string;
  roleTitle: string;
  jobType: 'INTERNSHIP' | 'FULL_TIME' | 'WALK_IN';
  ctcOrStipend: string;
  interviewMode: 'ONLINE' | 'ON_CAMPUS' | 'OFF_CAMPUS';
  location: string;
  roundsJson: string;
  eligibilityRulesJson: string;
  description: string;
  deadline: string;
  isActive: boolean;
  company: {
    id: string;
    companyName: string;
    logoUrl?: string | null;
    websiteUrl?: string | null;
    isApproved: boolean;
  };
  _count?: { applications: number };
  isEligible?: boolean;
  eligibilityReasons?: string[];
  existingApplication?: any;
}

export interface JobApplication {
  id: string;
  driveId: string;
  studentId: string;
  status: 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW_SCHEDULED' | 'SELECTED' | 'REJECTED';
  studentSnapshotJson: string;
  recruiterNotes?: string | null;
  interviewSlot?: string | null;
  appliedAt: string;
  student: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatarUrl?: string | null;
    studentProfile?: StudentProfile | null;
  };
  drive?: InterviewDrive;
}

export interface AssessmentTest {
  id: string;
  title: string;
  description: string;
  category: 'ENGINEERING_CORE' | 'QUANT_APTITUDE' | 'CODING_SANDBOX';
  branch?: string | null;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  questionsJson: string;
  testCasesJson: string;
  _count?: { attempts: number };
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}
