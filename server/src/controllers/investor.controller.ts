import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth';

export const getCuratedStartups = async (req: AuthRequest, res: Response) => {
  try {
    const { domain, stage, endorsedOnly } = req.query;
    const investorUserId = req.user?.id;

    const where: any = {};
    if (domain) where.domain = String(domain);
    if (stage) where.stage = String(stage);
    if (endorsedOnly === 'true') where.isMentorEndorsed = true;

    const startups = await prisma.startupIdea.findMany({
      where,
      include: {
        founder: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            city: true,
            state: true,
            studentProfile: {
              select: {
                college: true,
                university: true,
                branch: true,
                cgpa: true,
                helperKarma: true,
                consistencyStreakDays: true,
                codingPercentile: true,
                quantPercentile: true,
                isCollegeIdVerified: true,
                githubUrl: true,
              },
            },
          },
        },
        endorsedByTutor: {
          select: {
            id: true,
            name: true,
            tutorProfile: { select: { university: true, experienceYears: true } },
          },
        },
        members: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
        pitchRequests: investorUserId
          ? {
              where: { investorId: investorUserId },
              select: { id: true, status: true, requestedAt: true },
            }
          : false,
      },
      orderBy: [{ isMentorEndorsed: 'desc' }, { createdAt: 'desc' }],
    });

    return res.json({ success: true, startups });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch curated startups' });
  }
};

export const requestPitchAccess = async (req: AuthRequest, res: Response) => {
  try {
    const investorId = req.user?.id;
    const { ideaId } = req.params;
    const { message, ipAddress } = req.body;

    if (!investorId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const idea = await prisma.startupIdea.findUnique({
      where: { id: ideaId },
      include: { founder: true },
    });

    if (!idea) {
      return res.status(404).json({ success: false, message: 'Startup idea not found' });
    }

    const clientIp = ipAddress || (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    await prisma.digitalNDA.upsert({
      where: {
        investorId_ideaId: {
          investorId,
          ideaId,
        },
      },
      create: {
        investorId,
        ideaId,
        ipAddress: clientIp,
        signedAt: new Date(),
        termsHash: 'TERMS_ACCEPTED_CONFIDENTIALITY_V1',
      },
      update: {
        ipAddress: clientIp,
        signedAt: new Date(),
      },
    });

    const pitchRequest = await prisma.pitchRequest.upsert({
      where: {
        investorId_ideaId: {
          investorId,
          ideaId,
        },
      },
      create: {
        investorId,
        ideaId,
        status: 'PENDING',
        message: message || 'Interested in reviewing technical architecture and discussing seed funding.',
      },
      update: {
        status: 'PENDING',
        message: message || 'Interested in reviewing technical architecture and discussing seed funding.',
      },
    });

    await prisma.notification.create({
      data: {
        userId: idea.founderId,
        title: 'New Investor Deal Room Request!',
        message: `An investor has signed an NDA and requested Deal Room access for "${idea.title}".`,
        type: 'VENTURE',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Digital NDA logged and pitch request delivered to founder.',
      pitchRequest,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to request pitch access' });
  }
};

export const reviewPitchRequest = async (req: AuthRequest, res: Response) => {
  try {
    const founderId = req.user?.id;
    const { requestId } = req.params;
    const { status } = req.body;

    const request = await prisma.pitchRequest.findUnique({
      where: { id: requestId },
      include: { idea: true, investor: true },
    });

    if (!request || request.idea.founderId !== founderId) {
      return res.status(403).json({ success: false, message: 'Only the founder can approve pitch requests' });
    }

    const updated = await prisma.pitchRequest.update({
      where: { id: requestId },
      data: { status },
    });

    await prisma.notification.create({
      data: {
        userId: request.investorId,
        title: `Deal Room Access ${status}`,
        message: `The founder of "${request.idea.title}" has ${status.toLowerCase()} your Deal Room access request.`,
        type: 'VENTURE',
      },
    });

    return res.json({
      success: true,
      message: `Request ${status.toLowerCase()}`,
      pitchRequest: updated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to review pitch request' });
  }
};

export const getDealRoom = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { ideaId } = req.params;

    const idea = await prisma.startupIdea.findUnique({
      where: { id: ideaId },
      include: {
        founder: {
          select: { id: true, name: true, avatarUrl: true, studentProfile: true },
        },
        pitchRequests: {
          where: {
            OR: [{ investorId: userId! }, { idea: { founderId: userId! } }],
          },
        },
        dealRoomMessages: {
          include: {
            sender: { select: { id: true, name: true, role: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!idea) {
      return res.status(404).json({ success: false, message: 'Startup idea not found' });
    }

    const isFounder = idea.founderId === userId;
    const isApprovedInvestor = idea.pitchRequests.some(
      (r) => r.investorId === userId && r.status === 'APPROVED'
    );
    const isAdmin = req.user?.role === 'ADMIN';

    if (!isFounder && !isApprovedInvestor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Private Deal Room is locked. An approved pitch request and signed NDA are required.',
      });
    }

    return res.json({
      success: true,
      dealRoom: {
        ideaId: idea.id,
        title: idea.title,
        problem: idea.problem,
        solution: idea.solution,
        stage: idea.stage,
        domain: idea.domain,
        demoUrl: idea.demoUrl,
        pitchDeckUrl: idea.pitchDeckUrl,
        founder: idea.founder,
        messages: idea.dealRoomMessages,
        originalityHash: idea.originalityHash,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to access Deal Room' });
  }
};

export const getMicroGrants = async (req: AuthRequest, res: Response) => {
  try {
    const grants = await prisma.microGrant.findMany({
      where: { isActive: true },
      include: {
        sponsor: {
          select: {
            companyName: true,
            websiteUrl: true,
            user: { select: { name: true, avatarUrl: true } },
          },
        },
      },
      orderBy: { deadline: 'asc' },
    });

    return res.json({ success: true, grants });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch micro-grants' });
  }
};
