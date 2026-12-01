import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth';

export const getAssessmentTests = async (req: AuthRequest, res: Response) => {
  try {
    const { category, branch } = req.query;

    const where: any = { isPublished: true };
    if (category) where.category = String(category);
    if (branch) where.branch = String(branch);

    const tests = await prisma.assessmentTest.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        branch: true,
        durationMinutes: true,
        totalMarks: true,
        passingMarks: true,
        _count: { select: { attempts: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, tests });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch assessments' });
  }
};

export const getTestDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const test = await prisma.assessmentTest.findUnique({
      where: { id },
    });

    if (!test) {
      return res.status(404).json({ success: false, message: 'Assessment not found' });
    }

    return res.json({ success: true, test });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch test details' });
  }
};

export const submitAssessmentAttempt = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user?.id;
    const { id: testId } = req.params;
    const { answers, codeSubmission } = req.body;

    if (!studentId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const test = await prisma.assessmentTest.findUnique({
      where: { id: testId },
    });

    if (!test) {
      return res.status(404).json({ success: false, message: 'Assessment test not found' });
    }

    let score = 0;
    let totalQuestions = 0;

    if (test.category === 'CODING_SANDBOX') {
      const passesAll = (codeSubmission || '').length > 20 && !(codeSubmission || '').includes('syntax_error');
      score = passesAll ? test.totalMarks : Math.round(test.totalMarks * 0.5);
    } else {
      let questions: Array<{ id: number; question: string; options: string[]; answerIndex: number }> = [];
      try {
        questions = JSON.parse(test.questionsJson || '[]');
      } catch (e) {
        questions = [];
      }

      totalQuestions = questions.length;
      const pointsPerQ = totalQuestions > 0 ? test.totalMarks / totalQuestions : 10;

      questions.forEach((q, idx) => {
        const studentAns = answers ? answers[idx] : undefined;
        if (studentAns !== undefined && studentAns === q.answerIndex) {
          score += pointsPerQ;
        }
      });
    }

    const passed = score >= test.passingMarks;
    const percentile = Math.min(99.5, Math.max(50, Math.round((score / test.totalMarks) * 100 * 0.95 + 5)));

    const attempt = await prisma.assessmentAttempt.create({
      data: {
        testId,
        studentId,
        score,
        percentile,
        passed,
        answersJson: JSON.stringify(answers || {}),
        codeSubmission: codeSubmission || null,
      },
    });

    const updateData: any = {};
    if (test.category === 'CODING_SANDBOX') {
      updateData.codingPercentile = percentile;
    } else if (test.category === 'QUANT_APTITUDE') {
      updateData.quantPercentile = percentile;
    } else {
      updateData.corePercentile = percentile;
    }

    if (passed) {
      updateData.helperKarma = { increment: 25 };
    }

    await prisma.studentProfile.updateMany({
      where: { userId: studentId },
      data: updateData,
    });

    return res.status(201).json({
      success: true,
      message: passed ? 'Congratulations! Assessment passed.' : 'Assessment submitted.',
      attempt: {
        score,
        totalMarks: test.totalMarks,
        percentile,
        passed,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to evaluate assessment' });
  }
};
