import { Request } from 'express';

export type UserRole = 'STUDENT' | 'TUTOR' | 'COMPANY' | 'INVESTOR' | 'ADMIN';

export interface AuthUserPayload {
  id: string;
  email: string;
  phone: string;
  role: UserRole;
  name: string;
  deviceId?: string;
  isVerified?: boolean;
}

export interface AuthRequest extends Request {
  user?: AuthUserPayload;
}

export type IdeaStage = 'IDEA' | 'WIREFRAME' | 'WORKING_MVP' | 'EARLY_USERS';
export type IdeaDomain = 'FINTECH' | 'AI_SAAS' | 'HEALTHTECH' | 'EV_HARDWARE' | 'AGRITECH' | 'EDTECH';

export type ApplicationStatus =
  | 'APPLIED'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'SELECTED'
  | 'REJECTED';

export type PostCategory = 'NOTES' | 'EXAM_IMP' | 'LAB_CODE' | 'QUICK_DOUBT';
export type PitchRequestStatus = 'PENDING' | 'APPROVED' | 'DECLINED';
