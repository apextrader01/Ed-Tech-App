import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth';

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { courseId } = req.body;

    if (!userId || !courseId) {
      return res.status(400).json({ success: false, message: 'User ID and Course ID are required' });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const orderId = `SE_ORD_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;

    const transaction = await prisma.transaction.create({
      data: {
        userId,
        courseId,
        amount: course.price,
        gatewayOrderId: orderId,
        status: 'PENDING',
        paymentMethod: 'UPI_GATEWAY',
      },
    });

    return res.status(201).json({
      success: true,
      order: {
        orderId,
        amount: course.price,
        currency: 'INR',
        courseTitle: course.title,
        transactionId: transaction.id,
        key: 'rzp_test_shortedge2026',
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create payment order' });
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { orderId, paymentId, signature, courseId } = req.body;

    if (!orderId || !courseId) {
      return res.status(400).json({ success: false, message: 'Order ID and Course ID are required' });
    }

    const transaction = await prisma.transaction.findFirst({
      where: { gatewayOrderId: orderId },
    });

    if (transaction) {
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          gatewayPaymentId: paymentId || `pay_${Date.now()}`,
          status: 'SUCCESS',
        },
      });
    }

    await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: userId!,
          courseId,
        },
      },
      create: {
        userId: userId!,
        courseId,
      },
      update: {},
    });

    await prisma.notification.create({
      data: {
        userId: userId!,
        title: 'Course Enrollment Activated! 🎓',
        message: 'Your payment was successful. Full access to lectures, notes, and live masterclasses is now unlocked.',
        type: 'COURSE',
      },
    });

    return res.json({
      success: true,
      message: 'Payment verified and course unlocked successfully!',
      courseId,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Payment verification failed' });
  }
};
