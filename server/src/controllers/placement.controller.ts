import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth';

interface EligibilityRules {
  allowedBranches?: string[];
  minCgpa?: number;
  maxBacklogs?: number;
  gradYears?: number[];
}

export function evaluateEligibility(
  rules: EligibilityRules,
  student: {
    branch?: string;
    cgpa?: number;
    activeBacklogs?: number;
    year?: number;
  }
): { isEligible: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (rules.allowedBranches && rules.allowedBranches.length > 0 && student.branch) {
    const isBranchAllowed = rules.allowedBranches.some(
      (b) => b.toLowerCase() === student.branch?.toLowerCase() || b.toLowerCase() === 'all'
    );
    if (!isBranchAllowed) {
      reasons.push(`Requires branch in: ${rules.allowedBranches.join(', ')}`);
    }
  }

  if (rules.minCgpa !== undefined && (student.cgpa || 0) < rules.minCgpa) {
    reasons.push(`Minimum CGPA required is ${rules.minCgpa} (Yours: ${student.cgpa || 'N/A'})`);
  }

  if (rules.maxBacklogs !== undefined && (student.activeBacklogs || 0) > rules.maxBacklogs) {
    reasons.push(`Max allowed active backlogs is ${rules.maxBacklogs} (Yours: ${student.activeBacklogs || 0})`);
  }

  return {
    isEligible: reasons.length === 0,
    reasons,
  };
}

export const getDrives = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { jobType, location, search } = req.query;

    const where: any = { isActive: true };
    if (jobType) where.jobType = String(jobType);
    if (location) where.location = { contains: String(location) };
    if (search) {
      where.OR = [
        { roleTitle: { contains: String(search) } },
        { company: { companyName: { contains: String(search) } } },
      ];
    }

    const drives = await prisma.interviewDrive.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            companyName: true,
            logoUrl: true,
            websiteUrl: true,
            isApproved: true,
          },
        },
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    let studentProfile: any = null;
    let appliedDriveMap = new Map<string, any>();

    if (userId && req.user?.role === 'STUDENT') {
      studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      const userApplications = await prisma.jobApplication.findMany({
        where: { studentId: userId },
      });
      userApplications.forEach((app) => appliedDriveMap.set(app.driveId, app));
    }

    const formattedDrives = drives.map((drive) => {
      let rules: EligibilityRules = {};
      try {
        rules = JSON.parse(drive.eligibilityRulesJson || '{}');
      } catch (e) {
        rules = {};
      }

      let eligibility = { isEligible: true, reasons: [] as string[] };
      if (studentProfile) {
        eligibility = evaluateEligibility(rules, {
          branch: studentProfile.branch,
          cgpa: studentProfile.cgpa,
          activeBacklogs: studentProfile.activeBacklogs,
          year: studentProfile.year,
        });
      }

      return {
        ...drive,
        rules,
        isEligible: eligibility.isEligible,
        eligibilityReasons: eligibility.reasons,
        existingApplication: appliedDriveMap.get(drive.id) || null,
      };
    });

    return res.json({ success: true, drives: formattedDrives });
  } catch (error) {
    console.error('Error fetching drives:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch interview drives' });
  }
};

export const getDriveById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const drive = await prisma.interviewDrive.findUnique({
      where: { id },
      include: {
        company: true,
        _count: { select: { applications: true } },
      },
    });

    if (!drive) {
      return res.status(404).json({ success: false, message: 'Drive not found' });
    }

    let existingApplication: any = null;
    let eligibility = { isEligible: true, reasons: [] as string[] };

    if (userId) {
      existingApplication = await prisma.jobApplication.findUnique({
        where: { driveId_studentId: { driveId: id, studentId: userId } },
      });

      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      if (studentProfile) {
        let rules: EligibilityRules = {};
        try {
          rules = JSON.parse(drive.eligibilityRulesJson || '{}');
        } catch (e) {}
        eligibility = evaluateEligibility(rules, studentProfile);
      }
    }

    return res.json({
      success: true,
      drive,
      existingApplication,
      isEligible: eligibility.isEligible,
      eligibilityReasons: eligibility.reasons,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch drive details' });
  }
};

export const applyToDrive = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user?.id;
    const { driveId } = req.params;

    if (!studentId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const drive = await prisma.interviewDrive.findUnique({
      where: { id: driveId },
    });

    if (!drive) {
      return res.status(404).json({ success: false, message: 'Interview drive not found' });
    }

    const student = await prisma.user.findUnique({
      where: { id: studentId },
      include: {
        studentProfile: true,
        enrollments: { include: { course: true } },
        assessmentAttempts: true,
      },
    });

    if (!student || !student.studentProfile) {
      return res.status(400).json({ success: false, message: 'Complete your student profile before applying' });
    }

    let rules: EligibilityRules = {};
    try {
      rules = JSON.parse(drive.eligibilityRulesJson || '{}');
    } catch (e) {}

    const evalResult = evaluateEligibility(rules, student.studentProfile);
    if (!evalResult.isEligible) {
      return res.status(400).json({
        success: false,
        message: 'Eligibility criteria not met for this drive',
        reasons: evalResult.reasons,
      });
    }

    const studentSnapshotJson = JSON.stringify({
      name: student.name,
      email: student.email,
      phone: student.phone,
      college: student.studentProfile.college,
      university: student.studentProfile.university,
      branch: student.studentProfile.branch,
      cgpa: student.studentProfile.cgpa,
      activeBacklogs: student.studentProfile.activeBacklogs,
      helperKarma: student.studentProfile.helperKarma,
      codingPercentile: student.studentProfile.codingPercentile,
      quantPercentile: student.studentProfile.quantPercentile,
      githubUrl: student.studentProfile.githubUrl,
      linkedinUrl: student.studentProfile.linkedinUrl,
      completedCoursesCount: student.enrollments.length,
    });

    const application = await prisma.jobApplication.create({
      data: {
        driveId,
        studentId,
        status: 'APPLIED',
        studentSnapshotJson,
      },
    });

    await prisma.notification.create({
      data: {
        userId: studentId,
        title: 'Application Submitted!',
        message: `Your verified profile was submitted for "${drive.roleTitle}".`,
        type: 'PLACEMENT',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Application successfully submitted with 1-click verified credentials!',
      application,
    });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: 'You have already applied to this drive' });
    }
    return res.status(500).json({ success: false, message: 'Failed to submit application' });
  }
};

export const createDrive = async (req: AuthRequest, res: Response) => {
  try {
    const recruiterId = req.user?.id;
    const company = await prisma.companyProfile.findUnique({
      where: { userId: recruiterId! },
    });

    if (!company) {
      return res.status(403).json({ success: false, message: 'Only registered companies can post interview drives' });
    }

    const {
      roleTitle,
      jobType,
      ctcOrStipend,
      interviewMode,
      location,
      roundsJson,
      eligibilityRulesJson,
      description,
      deadline,
    } = req.body;

    const drive = await prisma.interviewDrive.create({
      data: {
        companyId: company.id,
        roleTitle,
        jobType: jobType || 'FULL_TIME',
        ctcOrStipend: ctcOrStipend || 'Competitive',
        interviewMode: interviewMode || 'ONLINE',
        location: location || 'Pan-India / Remote',
        roundsJson: roundsJson || '["Aptitude", "Coding Challenge", "Technical Round", "HR Round"]',
        eligibilityRulesJson: eligibilityRulesJson || '{"minCgpa":7.0,"maxBacklogs":0,"allowedBranches":["CSE","IT"]}',
        description: description || 'Software Engineer opening for prospective graduates.',
        deadline: new Date(deadline || Date.now() + 30 * 24 * 60 * 60 * 1000),
        isActive: true,
      },
    });

    return res.status(201).json({ success: true, message: 'Interview drive posted successfully', drive });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create interview drive' });
  }
};

export const getRecruiterDrives = async (req: AuthRequest, res: Response) => {
  try {
    const recruiterId = req.user?.id;
    const company = await prisma.companyProfile.findUnique({
      where: { userId: recruiterId! },
    });

    if (!company) {
      return res.status(403).json({ success: false, message: 'Company profile not found' });
    }

    const drives = await prisma.interviewDrive.findMany({
      where: { companyId: company.id },
      include: {
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, drives });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch recruiter drives' });
  }
};

export const getDriveApplicants = async (req: AuthRequest, res: Response) => {
  try {
    const { driveId } = req.params;
    const { status } = req.query;

    const where: any = { driveId };
    if (status) where.status = String(status);

    const applicants = await prisma.jobApplication.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatarUrl: true,
            studentProfile: true,
          },
        },
      },
      orderBy: { appliedAt: 'desc' },
    });

    return res.json({ success: true, applicants });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch applicants' });
  }
};

export const updateApplicationStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { applicationId } = req.params;
    const { status, recruiterNotes, interviewSlot } = req.body;

    const application = await prisma.jobApplication.update({
      where: { id: applicationId },
      data: {
        status,
        recruiterNotes: recruiterNotes || undefined,
        interviewSlot: interviewSlot ? new Date(interviewSlot) : undefined,
      },
      include: {
        drive: true,
        student: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: application.studentId,
        title: `Application Update: ${status}`,
        message: `Your application status for "${application.drive.roleTitle}" was updated to ${status}.`,
        type: 'PLACEMENT',
      },
    });

    return res.json({ success: true, message: `Applicant moved to ${status}`, application });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update application status' });
  }
};

export const exportApplicantsCsv = async (req: AuthRequest, res: Response) => {
  try {
    const { driveId } = req.params;

    const applicants = await prisma.jobApplication.findMany({
      where: { driveId },
      include: {
        student: {
          include: { studentProfile: true },
        },
        drive: true,
      },
    });

    const header = 'Name,Email,Phone,College,Branch,CGPA,Active Backlogs,Helper Karma,Coding Percentile,Status,Applied At\n';
    const rows = applicants
      .map((app) => {
        const p = app.student.studentProfile;
        return `"${app.student.name}","${app.student.email}","${app.student.phone}","${p?.college || ''}","${p?.branch || ''}",${p?.cgpa || ''},${p?.activeBacklogs || 0},${p?.helperKarma || 0},${p?.codingPercentile || ''},"${app.status}","${app.appliedAt.toISOString()}"`;
      })
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="ShortEdge_Applicants_${driveId}.csv"`);
    return res.send(header + rows);
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to export CSV' });
  }
};
