import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth';

export const getCourses = async (req: AuthRequest, res: Response) => {
  try {
    const { branch, semester, university, search } = req.query;

    const where: any = { isPublished: true };
    if (branch) where.branch = String(branch);
    if (semester) where.semester = Number(semester);
    if (university) where.university = { contains: String(university) };
    if (search) {
      where.OR = [
        { title: { contains: String(search) } },
        { subject: { contains: String(search) } },
        { description: { contains: String(search) } },
      ];
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        tutor: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            tutorProfile: true,
          },
        },
        modules: {
          include: {
            lectures: {
              select: {
                id: true,
                title: true,
                durationMinutes: true,
                isFreePreview: true,
                isLiveRecording: true,
              },
            },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, courses });
  } catch (error) {
    console.error('Error fetching courses:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch courses' });
  }
};

export const getCourseById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        tutor: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            tutorProfile: true,
          },
        },
        modules: {
          include: {
            lectures: {
              orderBy: { orderIndex: 'asc' },
            },
          },
          orderBy: { orderIndex: 'asc' },
        },
        liveSessions: {
          where: { status: { in: ['SCHEDULED', 'LIVE'] } },
          orderBy: { scheduledStartTime: 'asc' },
        },
      },
    });

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    let isEnrolled = false;
    let watchProgress: any[] = [];
    if (userId) {
      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId: id } },
      });
      isEnrolled = !!enrollment || course.price === 0;

      watchProgress = await prisma.watchProgress.findMany({
        where: {
          userId,
          lecture: {
            module: { courseId: id },
          },
        },
      });
    }

    return res.json({
      success: true,
      course,
      isEnrolled,
      watchProgress,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch course details' });
  }
};

export const updateWatchProgress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { lectureId, watchedSeconds, totalSeconds, completed } = req.body;

    if (!userId || !lectureId) {
      return res.status(400).json({ success: false, message: 'User and lecture ID required' });
    }

    const percentage = Math.min(100, Math.round(((watchedSeconds || 0) / (totalSeconds || 1)) * 100));

    const progress = await prisma.watchProgress.upsert({
      where: {
        userId_lectureId: { userId, lectureId },
      },
      create: {
        userId,
        lectureId,
        watchedSeconds: watchedSeconds || 0,
        totalSeconds: totalSeconds || 0,
        completionPercentage: percentage,
        isCompleted: completed || percentage >= 90,
        lastPositionSec: watchedSeconds || 0,
      },
      update: {
        watchedSeconds: watchedSeconds || 0,
        completionPercentage: percentage,
        isCompleted: completed || percentage >= 90,
        lastPositionSec: watchedSeconds || 0,
      },
    });

    return res.json({ success: true, progress });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update watch progress' });
  }
};

export const createCourse = async (req: AuthRequest, res: Response) => {
  try {
    const tutorId = req.user?.id;
    if (!tutorId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { title, description, university, branch, semester, subject, price, thumbnailUrl } = req.body;

    const course = await prisma.course.create({
      data: {
        tutorId,
        title,
        description,
        university,
        branch,
        semester: Number(semester),
        subject,
        price: Number(price) || 0,
        thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
        isPublished: true,
      },
    });

    return res.status(201).json({ success: true, course });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create course' });
  }
};

export const addCourseModule = async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.params;
    const { title, description, orderIndex } = req.body;

    const moduleRecord = await prisma.courseModule.create({
      data: {
        courseId,
        title,
        description,
        orderIndex: Number(orderIndex) || 0,
      },
    });

    return res.status(201).json({ success: true, module: moduleRecord });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add course module' });
  }
};

export const addLecture = async (req: AuthRequest, res: Response) => {
  try {
    const { moduleId } = req.params;
    const {
      title,
      description,
      videoUrl,
      durationMinutes,
      orderIndex,
      isFreePreview,
      timestampsJson,
      attachmentsJson,
      practiceQuizJson,
    } = req.body;

    const lecture = await prisma.lecture.create({
      data: {
        moduleId,
        title,
        description,
        videoUrl: videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        durationMinutes: Number(durationMinutes) || 45,
        orderIndex: Number(orderIndex) || 0,
        isFreePreview: !!isFreePreview,
        timestampsJson: timestampsJson || '[]',
        attachmentsJson: attachmentsJson || '[]',
        practiceQuizJson: practiceQuizJson || '[]',
      },
    });

    return res.status(201).json({ success: true, lecture });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add lecture' });
  }
};

export const getLiveSession = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const session = await prisma.liveSession.findUnique({
      where: { id: sessionId },
      include: {
        course: true,
        tutor: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            phone: true,
            tutorProfile: true,
          },
        },
        polls: {
          include: { responses: true },
          orderBy: { createdAt: 'desc' },
        },
        questions: {
          orderBy: { upvotes: 'desc' },
        },
        raiseHands: {
          where: { status: 'PENDING' },
        },
      },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Live session not found' });
    }

    return res.json({ success: true, session });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch live session' });
  }
};

export const createLiveSession = async (req: AuthRequest, res: Response) => {
  try {
    const tutorId = req.user?.id;
    const { courseId, title, scheduledStartTime } = req.body;

    const session = await prisma.liveSession.create({
      data: {
        courseId,
        tutorId: tutorId!,
        title,
        status: 'SCHEDULED',
        scheduledStartTime: new Date(scheduledStartTime || Date.now()),
        roomToken: `room-${Math.random().toString(36).substring(2, 9)}`,
      },
    });

    return res.status(201).json({ success: true, session });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to schedule live session' });
  }
};

export const startLiveSession = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const session = await prisma.liveSession.update({
      where: { id: sessionId },
      data: {
        status: 'LIVE',
        startedAt: new Date(),
      },
    });

    return res.json({ success: true, message: 'Class is now LIVE', session });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to start live session' });
  }
};

export const endLiveSessionAndSyncVod = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { recordingVodUrl, chapterTimestamps, lectureTitle } = req.body;

    const session = await prisma.liveSession.findUnique({
      where: { id: sessionId },
      include: { course: { include: { modules: true } } },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    await prisma.liveSession.update({
      where: { id: sessionId },
      data: {
        status: 'ENDED',
        endedAt: new Date(),
        recordingVodUrl: recordingVodUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      },
    });

    let targetModule = session.course.modules[0];
    if (!targetModule) {
      targetModule = await prisma.courseModule.create({
        data: {
          courseId: session.courseId,
          title: 'Recorded Live Masterclasses',
          orderIndex: 0,
        },
      });
    }

    const defaultTimestamps = JSON.stringify([
      { seconds: 0, title: 'Introduction & Core Concepts' },
      { seconds: 600, title: 'Deep-Dive Code Walkthrough' },
      { seconds: 1500, title: 'Live MCQ Quiz & Leaderboard' },
      { seconds: 2400, title: 'Student Doubt Clarification & Summary' },
    ]);

    const lecture = await prisma.lecture.create({
      data: {
        moduleId: targetModule.id,
        title: lectureTitle || `[Recorded Live] ${session.title}`,
        description: `Automated VOD synced from live classroom session held on ${new Date().toLocaleDateString()}`,
        videoUrl: recordingVodUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        durationMinutes: 60,
        orderIndex: targetModule.orderIndex + 1,
        isLiveRecording: true,
        isFreePreview: true,
        timestampsJson: chapterTimestamps ? JSON.stringify(chapterTimestamps) : defaultTimestamps,
        attachmentsJson: JSON.stringify([
          { name: 'Live Class Lecture Notes.pdf', url: 'https://example.com/notes.pdf', size: '2.4 MB' },
          { name: 'Classroom Whiteboard Export.pdf', url: 'https://example.com/whiteboard.pdf', size: '1.1 MB' },
        ]),
      },
    });

    return res.json({
      success: true,
      message: 'Live session ended and seamlessly converted to VOD vault lecture with clickable timestamps.',
      session,
      syncedLecture: lecture,
    });
  } catch (error) {
    console.error('End session error:', error);
    return res.status(500).json({ success: false, message: 'Failed to end live session' });
  }
};
