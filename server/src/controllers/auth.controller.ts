import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma';
import { generateTokens, AuthRequest } from '../middleware/auth';
import { sessionManager } from '../config/redis';

// Mock OTP store
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, deviceId } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        studentProfile: true,
        tutorProfile: true,
        companyProfile: true,
        investorProfile: true,
      },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const activeDeviceId = deviceId || (req.headers['x-device-id'] as string) || `web-${Date.now()}`;
    await sessionManager.bindUserDevice(user.id, activeDeviceId);
    await prisma.user.update({
      where: { id: user.id },
      data: { activeDeviceId },
    });

    const tokens = generateTokens({
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      name: user.name,
      deviceId: activeDeviceId,
      isVerified: user.isVerified,
    });

    return res.json({
      success: true,
      message: 'Login successful',
      tokens,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
        isVerified: user.isVerified,
        studentProfile: user.studentProfile,
        tutorProfile: user.tutorProfile,
        companyProfile: user.companyProfile,
        investorProfile: user.investorProfile,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during login' });
  }
};

export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }

    const otp = '123456';
    otpStore.set(phone, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });

    return res.json({
      success: true,
      message: `OTP sent successfully to ${phone}`,
      mockOtp: otp,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP are required' });
    }

    const record = otpStore.get(phone);
    if (!record || record.otp !== otp || Date.now() > record.expiresAt) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    otpStore.delete(phone);
    return res.json({ success: true, message: 'Phone verified successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to verify OTP' });
  }
};

export const registerStudentStep1 = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, city, state, studentIdCardUrl, deviceId } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, phone, and password are required' });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: email.toLowerCase().trim() }, { phone: phone.trim() }],
      },
    });

    if (existingUser) {
      return res.status(409).json({ success: false, message: 'User with this email or phone already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const activeDeviceId = deviceId || (req.headers['x-device-id'] as string) || `web-${Date.now()}`;

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        passwordHash,
        role: 'STUDENT',
        city: city || 'Bengaluru',
        state: state || 'Karnataka',
        activeDeviceId,
        isVerified: !!studentIdCardUrl,
      },
    });

    await sessionManager.bindUserDevice(user.id, activeDeviceId);

    const tokens = generateTokens({
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      name: user.name,
      deviceId: activeDeviceId,
      isVerified: user.isVerified,
    });

    return res.status(201).json({
      success: true,
      message: 'Step 1 complete. Proceed to academic mapping.',
      tokens,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error: any) {
    console.error('Registration Step 1 error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Registration failed' });
  }
};

export const completeStudentOnboarding = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const {
      college,
      university,
      branch,
      year,
      semester,
      subjects,
      intents,
      cgpa,
      activeBacklogs,
      githubUrl,
      linkedinUrl,
      referralCodeApplied,
    } = req.body;

    if (!college || !university || !branch || !semester) {
      return res.status(400).json({ success: false, message: 'Academic mapping details are required' });
    }

    const myReferralCode = `SE-${branch.toUpperCase().replace(/\s+/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const profile = await prisma.studentProfile.upsert({
      where: { userId },
      create: {
        userId,
        college,
        university,
        branch,
        year: Number(year) || Math.ceil(Number(semester) / 2),
        semester: Number(semester),
        subjectsJson: JSON.stringify(subjects || []),
        intentsJson: JSON.stringify(intents || []),
        cgpa: Number(cgpa) || 8.5,
        activeBacklogs: Number(activeBacklogs) || 0,
        githubUrl: githubUrl || null,
        linkedinUrl: linkedinUrl || null,
        helperKarma: 100,
        referralCode: myReferralCode,
        referredByCode: referralCodeApplied || null,
      },
      update: {
        college,
        university,
        branch,
        year: Number(year) || Math.ceil(Number(semester) / 2),
        semester: Number(semester),
        subjectsJson: JSON.stringify(subjects || []),
        intentsJson: JSON.stringify(intents || []),
        cgpa: Number(cgpa) || 8.5,
        activeBacklogs: Number(activeBacklogs) || 0,
        githubUrl: githubUrl || null,
        linkedinUrl: linkedinUrl || null,
      },
    });

    if (referralCodeApplied) {
      const referrerProfile = await prisma.studentProfile.findUnique({
        where: { referralCode: referralCodeApplied },
      });
      if (referrerProfile && referrerProfile.userId !== userId) {
        await prisma.studentProfile.update({
          where: { id: referrerProfile.id },
          data: { helperKarma: { increment: 50 } },
        });
        await prisma.campusReferral.create({
          data: {
            referrerId: referrerProfile.userId,
            refereeId: userId,
            referralCode: referralCodeApplied,
            karmaAwarded: 50,
            status: 'COMPLETED',
          },
        });
      }
    }

    const semesterRoom = await prisma.cohortRoom.upsert({
      where: {
        branch_semester_subject: {
          branch,
          semester: Number(semester),
          subject: 'General Peer Lounge',
        },
      },
      create: {
        name: `${branch} Semester ${semester} Hub`,
        branch,
        semester: Number(semester),
        subject: 'General Peer Lounge',
        description: `Official collaborative cohort room for ${branch} semester ${semester} peers.`,
      },
      update: {},
    });

    await prisma.roomMembership.upsert({
      where: {
        userId_roomId: {
          userId,
          roomId: semesterRoom.id,
        },
      },
      create: { userId, roomId: semesterRoom.id },
      update: {},
    });

    const subjectList: string[] = Array.isArray(subjects) ? subjects : [];
    for (const subj of subjectList.slice(0, 4)) {
      const subjRoom = await prisma.cohortRoom.upsert({
        where: {
          branch_semester_subject: {
            branch,
            semester: Number(semester),
            subject: subj,
          },
        },
        create: {
          name: `${branch} - ${subj}`,
          branch,
          semester: Number(semester),
          subject: subj,
          description: `Doubts, lab codes, exam formulas, and notes for ${subj}.`,
        },
        update: {},
      });

      await prisma.roomMembership.upsert({
        where: {
          userId_roomId: {
            userId,
            roomId: subjRoom.id,
          },
        },
        create: { userId, roomId: subjRoom.id },
        update: {},
      });
    }

    const matchingCourses = await prisma.course.findMany({
      where: { branch, semester: Number(semester) },
      take: 2,
    });
    for (const c of matchingCourses) {
      await prisma.enrollment.upsert({
        where: {
          userId_courseId: {
            userId,
            courseId: c.id,
          },
        },
        create: { userId, courseId: c.id },
        update: {},
      });
    }

    const updatedUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        roomMemberships: { include: { room: true } },
        enrollments: { include: { course: true } },
      },
    });

    return res.json({
      success: true,
      message: 'Onboarding completed! Welcome to ShortEdge.',
      user: updatedUser,
    });
  } catch (error: any) {
    console.error('Onboarding completion error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Onboarding failed' });
  }
};

export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        tutorProfile: true,
        companyProfile: true,
        investorProfile: true,
        enrollments: {
          include: {
            course: {
              include: {
                tutor: { include: { tutorProfile: true } },
                modules: { include: { lectures: true } },
              },
            },
          },
        },
        roomMemberships: {
          include: { room: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve user profile' });
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (userId) {
      await sessionManager.invalidateUserSession(userId);
      await prisma.user.update({
        where: { id: userId },
        data: { activeDeviceId: null },
      });
    }
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Logout failed' });
  }
};

export const authController = {
  login,
  sendOtp,
  verifyOtp,
  registerStudentStep1,
  completeStudentOnboarding,
  getCurrentUser,
  logout,
};
