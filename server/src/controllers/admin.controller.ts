import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth';
import { generateStudentResumePdf, StudentResumeData } from '../services/pdf.service';

export const getPlatformStats = async (req: AuthRequest, res: Response) => {
  try {
    const [
      totalStudents,
      totalTutors,
      totalCompanies,
      totalInvestors,
      totalCourses,
      totalLiveSessions,
      totalStartupIdeas,
      totalJobApplications,
      totalTransactions,
      transactionsSum,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'TUTOR' } }),
      prisma.user.count({ where: { role: 'COMPANY' } }),
      prisma.user.count({ where: { role: 'INVESTOR' } }),
      prisma.course.count(),
      prisma.liveSession.count(),
      prisma.startupIdea.count(),
      prisma.jobApplication.count(),
      prisma.transaction.count({ where: { status: 'SUCCESS' } }),
      prisma.transaction.aggregate({
        where: { status: 'SUCCESS' },
        _sum: { amount: true },
      }),
    ]);

    const gmv = transactionsSum._sum.amount || 0;

    return res.json({
      success: true,
      stats: {
        totalStudents,
        totalTutors,
        totalCompanies,
        totalInvestors,
        totalCourses,
        totalLiveSessions,
        totalStartupIdeas,
        totalJobApplications,
        totalTransactions,
        gmv,
        dauEstimate: Math.max(12, Math.round(totalStudents * 0.75)),
      },
    });
  } catch (error) {
    console.error('Platform stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load platform stats' });
  }
};

export const getPendingApprovals = async (req: AuthRequest, res: Response) => {
  try {
    const [pendingCompanies, pendingInvestors, unverifiedStudents] = await Promise.all([
      prisma.companyProfile.findMany({
        where: { isApproved: false },
        include: { user: true },
      }),
      prisma.investorProfile.findMany({
        where: { isApproved: false },
        include: { user: true },
      }),
      prisma.studentProfile.findMany({
        where: { isCollegeIdVerified: false, studentIdCardUrl: { not: null } },
        include: { user: true },
      }),
    ]);

    return res.json({
      success: true,
      pendingCompanies,
      pendingInvestors,
      unverifiedStudents,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch pending approvals' });
  }
};

export const approveCompany = async (req: AuthRequest, res: Response) => {
  try {
    const { companyId } = req.params;
    const company = await prisma.companyProfile.update({
      where: { id: companyId },
      data: { isApproved: true },
      include: { user: true },
    });
    await prisma.user.update({
      where: { id: company.userId },
      data: { isVerified: true },
    });

    return res.json({ success: true, message: 'Company approved successfully', company });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to approve company' });
  }
};

export const approveInvestor = async (req: AuthRequest, res: Response) => {
  try {
    const { investorId } = req.params;
    const investor = await prisma.investorProfile.update({
      where: { id: investorId },
      data: { isApproved: true },
      include: { user: true },
    });
    await prisma.user.update({
      where: { id: investor.userId },
      data: { isVerified: true },
    });

    return res.json({ success: true, message: 'Investor approved successfully', investor });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to approve investor' });
  }
};

export const approveStudentIdCard = async (req: AuthRequest, res: Response) => {
  try {
    const { studentProfileId } = req.params;
    const profile = await prisma.studentProfile.update({
      where: { id: studentProfileId },
      data: { isCollegeIdVerified: true, helperKarma: { increment: 50 } },
      include: { user: true },
    });
    await prisma.user.update({
      where: { id: profile.userId },
      data: { isVerified: true },
    });

    return res.json({ success: true, message: 'Student ID verified and badge awarded!', profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to verify student ID' });
  }
};

export const getStudentAtsResume = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.params.studentId || req.user?.id;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID required' });
    }

    const user = await prisma.user.findUnique({
      where: { id: studentId },
      include: {
        studentProfile: true,
        enrollments: { include: { course: true } },
        assessmentAttempts: { include: { test: true } },
        startupIdeasCreated: true,
      },
    });

    if (!user || !user.studentProfile) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const p = user.studentProfile;
    let intents: string[] = [];
    try {
      intents = JSON.parse(p.intentsJson || '[]');
    } catch (e) {
      intents = [];
    }

    const resumeData: StudentResumeData = {
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      state: user.state,
      college: p.college,
      university: p.university,
      branch: p.branch,
      year: p.year,
      semester: p.semester,
      cgpa: p.cgpa,
      activeBacklogs: p.activeBacklogs,
      githubUrl: p.githubUrl,
      linkedinUrl: p.linkedinUrl,
      portfolioUrl: p.portfolioUrl,
      helperKarma: p.helperKarma,
      isVerified: user.isVerified || p.isCollegeIdVerified,
      intents,
      enrolledCourses: user.enrollments.map((e) => ({
        title: e.course.title,
        university: e.course.university,
        completionRate: 100,
      })),
      assessments: user.assessmentAttempts.map((a) => ({
        title: a.test.title,
        category: a.test.category,
        percentile: a.percentile,
        passed: a.passed,
      })),
      startups: user.startupIdeasCreated.map((s) => ({
        title: s.title,
        domain: s.domain,
        stage: s.stage,
        role: 'Founder / Lead Engineer',
      })),
    };

    if (req.query.format === 'pdf') {
      const pdfBuffer = await generateStudentResumePdf(resumeData);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${user.name.replace(/\s+/g, '_')}_Resume.pdf"`);
      return res.send(pdfBuffer);
    }

    return res.json({ success: true, resumeData });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to generate ATS resume' });
  }
};

export const adminController = {
  getPlatformStats,
  getPendingApprovals,
  approveCompany,
  approveInvestor,
  approveStudentIdCard,
  getStudentAtsResume,
};
