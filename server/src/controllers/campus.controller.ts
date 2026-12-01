import { Response } from 'express';
import crypto from 'crypto';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth';

// SUB-TAB A: PEER ROOMS
export const getCohortRooms = async (req: AuthRequest, res: Response) => {
  try {
    const { branch, semester } = req.query;
    const where: any = {};
    if (branch) where.branch = String(branch);
    if (semester) where.semester = Number(semester);

    const rooms = await prisma.cohortRoom.findMany({
      where,
      include: {
        _count: {
          select: { members: true, posts: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, rooms });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch cohort rooms' });
  }
};

export const getRoomPosts = async (req: AuthRequest, res: Response) => {
  try {
    const { roomId } = req.params;
    const { category } = req.query;
    const userId = req.user?.id;

    const where: any = { roomId };
    if (category) where.category = String(category);

    const posts = await prisma.topicPost.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
            studentProfile: {
              select: {
                branch: true,
                semester: true,
                helperKarma: true,
                college: true,
              },
            },
          },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
                studentProfile: { select: { helperKarma: true } },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        upvotesList: {
          where: userId ? { userId } : undefined,
          select: { userId: true },
        },
      },
      orderBy: [{ upvotes: 'desc' }, { createdAt: 'desc' }],
    });

    const formatted = posts.map((p) => ({
      ...p,
      hasUpvoted: p.upvotesList.length > 0,
      upvotesList: undefined,
    }));

    return res.json({ success: true, posts: formatted });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch topic posts' });
  }
};

export const createTopicPost = async (req: AuthRequest, res: Response) => {
  try {
    const authorId = req.user?.id;
    if (!authorId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { roomId, category, title, content, codeSnippet, codeLanguage, attachmentsJson } = req.body;

    if (!roomId || !title || !content || !category) {
      return res.status(400).json({ success: false, message: 'Room ID, category, title, and content are required' });
    }

    const post = await prisma.topicPost.create({
      data: {
        roomId,
        authorId,
        category,
        title,
        content,
        codeSnippet: codeSnippet || null,
        codeLanguage: codeLanguage || 'typescript',
        attachmentsJson: attachmentsJson || '[]',
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            studentProfile: true,
          },
        },
      },
    });

    await prisma.studentProfile.updateMany({
      where: { userId: authorId },
      data: { helperKarma: { increment: 5 } },
    });

    return res.status(201).json({ success: true, post });
  } catch (error) {
    console.error('Create post error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create post' });
  }
};

export const upvotePost = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { postId } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const existing = await prisma.postUpvote.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await prisma.postUpvote.delete({
        where: { id: existing.id },
      });
      const post = await prisma.topicPost.update({
        where: { id: postId },
        data: { upvotes: { decrement: 1 } },
      });
      await prisma.studentProfile.updateMany({
        where: { userId: post.authorId },
        data: { helperKarma: { decrement: 10 } },
      });
      return res.json({ success: true, upvoted: false, upvotes: post.upvotes });
    }

    await prisma.postUpvote.create({
      data: { userId, postId },
    });
    const post = await prisma.topicPost.update({
      where: { id: postId },
      data: { upvotes: { increment: 1 } },
    });

    await prisma.studentProfile.updateMany({
      where: { userId: post.authorId },
      data: { helperKarma: { increment: 10 } },
    });

    return res.json({ success: true, upvoted: true, upvotes: post.upvotes });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to toggle upvote' });
  }
};

export const addComment = async (req: AuthRequest, res: Response) => {
  try {
    const authorId = req.user?.id;
    const { postId } = req.params;
    const { content } = req.body;

    if (!authorId || !content) {
      return res.status(400).json({ success: false, message: 'Content is required' });
    }

    const comment = await prisma.topicComment.create({
      data: {
        postId,
        authorId,
        content,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            studentProfile: { select: { helperKarma: true } },
          },
        },
      },
    });

    await prisma.studentProfile.updateMany({
      where: { userId: authorId },
      data: { helperKarma: { increment: 3 } },
    });

    return res.status(201).json({ success: true, comment });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add comment' });
  }
};

// SUB-TAB B: STARTUP IDEA & CO-FOUNDER LAUNCHPAD
export const getStartupIdeas = async (req: AuthRequest, res: Response) => {
  try {
    const { domain, stage, endorsedOnly } = req.query;
    const userId = req.user?.id;

    const where: any = {};
    if (domain) where.domain = String(domain);
    if (stage) where.stage = String(stage);
    if (endorsedOnly === 'true') where.isMentorEndorsed = true;

    const ideas = await prisma.startupIdea.findMany({
      where,
      include: {
        founder: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            studentProfile: true,
          },
        },
        endorsedByTutor: {
          select: {
            id: true,
            name: true,
            tutorProfile: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
                studentProfile: true,
              },
            },
          },
        },
        applications: userId
          ? {
              where: { applicantId: userId },
              select: { id: true, status: true, appliedRole: true },
            }
          : false,
        _count: {
          select: { applications: true, pitchRequests: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, ideas });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch startup ideas' });
  }
};

export const createStartupIdea = async (req: AuthRequest, res: Response) => {
  try {
    const founderId = req.user?.id;
    if (!founderId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const {
      title,
      oneLineHook,
      problem,
      solution,
      domain,
      stage,
      openRolesJson,
      demoUrl,
      pitchDeckUrl,
      githubUrl,
    } = req.body;

    if (!title || !problem || !solution || !domain || !stage) {
      return res.status(400).json({ success: false, message: 'Title, problem, solution, domain, and stage are required' });
    }

    const rawContent = `${title.trim()}:${problem.trim()}:${solution.trim()}:${founderId}:${Date.now()}`;
    const originalityHash = crypto.createHash('sha256').update(rawContent).digest('hex');

    const idea = await prisma.startupIdea.create({
      data: {
        founderId,
        title,
        oneLineHook: oneLineHook || title,
        problem,
        solution,
        domain,
        stage,
        openRolesJson: openRolesJson || '[]',
        demoUrl: demoUrl || null,
        pitchDeckUrl: pitchDeckUrl || null,
        githubUrl: githubUrl || null,
        originalityHash,
      },
      include: {
        founder: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            studentProfile: true,
          },
        },
      },
    });

    await prisma.ideaMember.create({
      data: {
        ideaId: idea.id,
        userId: founderId,
        roleTitle: 'Founder & CEO',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Startup idea registered with tamper-proof SHA-256 IP timestamp.',
      idea,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create startup idea' });
  }
};

export const applyToStartup = async (req: AuthRequest, res: Response) => {
  try {
    const applicantId = req.user?.id;
    const { ideaId } = req.params;
    const { appliedRole, pitchNote, portfolioUrl } = req.body;

    if (!applicantId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const existing = await prisma.teamApplication.findUnique({
      where: {
        ideaId_applicantId: {
          ideaId,
          applicantId,
        },
      },
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already applied to this startup team' });
    }

    const application = await prisma.teamApplication.create({
      data: {
        ideaId,
        applicantId,
        appliedRole: appliedRole || 'Team Member',
        pitchNote: pitchNote || 'Interested in collaborating and building MVP.',
        portfolioUrl: portfolioUrl || null,
        status: 'PENDING',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Application submitted to founder!',
      application,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to apply to startup' });
  }
};

export const reviewTeamApplication = async (req: AuthRequest, res: Response) => {
  try {
    const founderId = req.user?.id;
    const { applicationId } = req.params;
    const { status } = req.body;

    const application = await prisma.teamApplication.findUnique({
      where: { id: applicationId },
      include: { idea: true },
    });

    if (!application || application.idea.founderId !== founderId) {
      return res.status(403).json({ success: false, message: 'Only the founder can review applications' });
    }

    const updated = await prisma.teamApplication.update({
      where: { id: applicationId },
      data: { status },
    });

    if (status === 'ACCEPTED') {
      await prisma.ideaMember.upsert({
        where: {
          ideaId_userId: {
            ideaId: application.ideaId,
            userId: application.applicantId,
          },
        },
        create: {
          ideaId: application.ideaId,
          userId: application.applicantId,
          roleTitle: application.appliedRole,
        },
        update: {},
      });
    }

    return res.json({ success: true, message: `Application ${status.toLowerCase()}`, application: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to review application' });
  }
};

export const endorseStartupIdea = async (req: AuthRequest, res: Response) => {
  try {
    const tutorId = req.user?.id;
    const { ideaId } = req.params;
    const { mentorNotes } = req.body;

    const idea = await prisma.startupIdea.update({
      where: { id: ideaId },
      data: {
        isMentorEndorsed: true,
        endorsedByTutorId: tutorId,
        mentorNotes: mentorNotes || 'Endorsed for technical viability and sound architectural execution.',
      },
      include: {
        endorsedByTutor: { select: { name: true, tutorProfile: true } },
      },
    });

    await prisma.studentProfile.updateMany({
      where: { userId: idea.founderId },
      data: { helperKarma: { increment: 50 } },
    });

    return res.json({
      success: true,
      message: 'Startup idea endorsed with "Mentor Reviewed" badge!',
      idea,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to endorse startup idea' });
  }
};

export const getTeamWorkspace = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { ideaId } = req.params;

    const membership = await prisma.ideaMember.findUnique({
      where: { ideaId_userId: { ideaId, userId: userId! } },
    });

    const idea = await prisma.startupIdea.findUnique({
      where: { id: ideaId },
      include: {
        founder: { select: { id: true, name: true, avatarUrl: true } },
        members: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true, studentProfile: true } },
          },
        },
        teamMessages: {
          include: {
            sender: { select: { id: true, name: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'asc' },
          take: 100,
        },
      },
    });

    if (!idea) {
      return res.status(404).json({ success: false, message: 'Idea not found' });
    }

    const isAuthorized = idea.founderId === userId || !!membership;
    if (!isAuthorized) {
      return res.status(403).json({ success: false, message: 'Access restricted to approved team members' });
    }

    return res.json({ success: true, workspace: idea });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch team workspace' });
  }
};
