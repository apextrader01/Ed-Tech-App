import { Server as SocketIOServer, Socket } from 'socket.io';
import prisma from '../config/prisma';

export function initSocketServer(io: SocketIOServer) {
  const lastMessageTimestamps = new Map<string, number>();

  io.on('connection', (socket: Socket) => {
    // -------------------------------------------------------------
    // 1. LIVE CLASSROOM PROTOCOLS
    // -------------------------------------------------------------
    socket.on('classroom:join', async (data: { sessionId: string; userId: string; role: string; name: string }) => {
      const { sessionId, userId, role, name } = data;
      const roomKey = `classroom:${sessionId}`;
      socket.join(roomKey);

      try {
        if (role === 'STUDENT' && userId) {
          const existing = await prisma.liveAttendance.findFirst({
            where: { liveSessionId: sessionId, studentId: userId },
          });
          if (!existing) {
            await prisma.liveAttendance.create({
              data: {
                liveSessionId: sessionId,
                studentId: userId,
                joinedAt: new Date(),
                minutesAttended: 1,
              },
            });
          }
        }

        const session = await prisma.liveSession.findUnique({
          where: { id: sessionId },
          include: {
            polls: {
              include: { responses: true },
              orderBy: { createdAt: 'desc' },
              take: 5,
            },
            questions: {
              orderBy: { upvotes: 'desc' },
              take: 30,
            },
            raiseHands: {
              where: { status: 'PENDING' },
              take: 20,
            },
          },
        });

        const roomSize = io.sockets.adapter.rooms.get(roomKey)?.size || 1;

        socket.emit('classroom:sync_state', {
          session,
          onlineCount: roomSize,
        });

        io.to(roomKey).emit('classroom:peer_joined', {
          userId,
          name,
          role,
          onlineCount: roomSize,
        });
      } catch (err) {
        console.error('Socket classroom join error:', err);
      }
    });

    // Chat with slow-mode rate limiting (3s)
    socket.on('classroom:chat_message', (data: { sessionId: string; senderId: string; senderName: string; role: string; message: string }) => {
      const { sessionId, senderId, senderName, role, message } = data;
      const roomKey = `classroom:${sessionId}`;

      const now = Date.now();
      const lastSent = lastMessageTimestamps.get(senderId) || 0;
      if (role === 'STUDENT' && now - lastSent < 3000) {
        socket.emit('classroom:rate_limited', {
          message: 'Slow mode active. Please wait 3 seconds between chat messages.',
        });
        return;
      }
      lastMessageTimestamps.set(senderId, now);

      io.to(roomKey).emit('classroom:chat_broadcast', {
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        senderId,
        senderName,
        role,
        message,
        timestamp: new Date().toISOString(),
      });
    });

    // Dedicated Moderated Q&A
    socket.on('classroom:doubt_ask', async (data: { sessionId: string; studentId: string; questionText: string; studentName: string }) => {
      const { sessionId, studentId, questionText } = data;
      try {
        const question = await prisma.liveQuestion.create({
          data: {
            liveSessionId: sessionId,
            studentId,
            questionText,
          },
          include: {
            student: { select: { name: true, avatarUrl: true } },
          },
        });

        io.to(`classroom:${sessionId}`).emit('classroom:doubt_new', question);
      } catch (err) {
        console.error('Error asking live doubt:', err);
      }
    });

    socket.on('classroom:doubt_upvote', async (data: { sessionId: string; questionId: string }) => {
      const { sessionId, questionId } = data;
      try {
        const updated = await prisma.liveQuestion.update({
          where: { id: questionId },
          data: { upvotes: { increment: 1 } },
        });

        io.to(`classroom:${sessionId}`).emit('classroom:doubt_updated', updated);
      } catch (err) {
        console.error('Error upvoting question:', err);
      }
    });

    // Raise Hand Queue
    socket.on('classroom:raise_hand', async (data: { sessionId: string; studentId: string; studentName: string }) => {
      const { sessionId, studentId, studentName } = data;
      try {
        const queueEntry = await prisma.raiseHandQueue.upsert({
          where: {
            liveSessionId_studentId: {
              liveSessionId: sessionId,
              studentId,
            },
          },
          create: {
            liveSessionId: sessionId,
            studentId,
            status: 'PENDING',
          },
          update: { status: 'PENDING', requestedAt: new Date() },
          include: {
            student: { select: { name: true, avatarUrl: true } },
          },
        });

        io.to(`classroom:${sessionId}`).emit('classroom:raise_hand_new', {
          queueEntry,
          studentName,
        });
      } catch (err) {
        console.error('Error raising hand:', err);
      }
    });

    socket.on('classroom:raise_hand_action', async (data: { sessionId: string; studentId: string; action: 'APPROVE' | 'REVOKE' }) => {
      const { sessionId, studentId, action } = data;
      try {
        const updated = await prisma.raiseHandQueue.update({
          where: {
            liveSessionId_studentId: { liveSessionId: sessionId, studentId },
          },
          data: { status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED' },
        });

        io.to(`classroom:${sessionId}`).emit('classroom:raise_hand_resolved', {
          studentId,
          status: updated.status,
        });
      } catch (err) {
        console.error('Error updating raise hand status:', err);
      }
    });

    // Live MCQ Polls & Quizzes
    socket.on('classroom:poll_launch', async (data: { sessionId: string; question: string; options: string[]; correctOptionIndex: number; durationSeconds: number }) => {
      const { sessionId, question, options, correctOptionIndex, durationSeconds } = data;
      try {
        const poll = await prisma.poll.create({
          data: {
            liveSessionId: sessionId,
            question,
            optionsJson: JSON.stringify(options),
            correctOptionIndex,
            durationSeconds: durationSeconds || 30,
            isActive: true,
          },
        });

        io.to(`classroom:${sessionId}`).emit('classroom:poll_active', {
          id: poll.id,
          question: poll.question,
          options,
          durationSeconds: poll.durationSeconds,
          createdAt: poll.createdAt,
        });
      } catch (err) {
        console.error('Error launching poll:', err);
      }
    });

    socket.on('classroom:poll_vote', async (data: { sessionId: string; pollId: string; studentId: string; selectedOption: number }) => {
      const { sessionId, pollId, studentId, selectedOption } = data;
      try {
        const poll = await prisma.poll.findUnique({ where: { id: pollId } });
        if (!poll) return;

        const isCorrect = poll.correctOptionIndex !== null ? poll.correctOptionIndex === selectedOption : null;

        await prisma.pollResponse.upsert({
          where: {
            pollId_studentId: { pollId, studentId },
          },
          create: {
            pollId,
            studentId,
            selectedOption,
            isCorrect,
          },
          update: {
            selectedOption,
            isCorrect,
          },
        });

        const allResponses = await prisma.pollResponse.findMany({ where: { pollId } });
        const distribution: Record<number, number> = {};
        allResponses.forEach((r) => {
          distribution[r.selectedOption] = (distribution[r.selectedOption] || 0) + 1;
        });

        io.to(`classroom:${sessionId}`).emit('classroom:poll_results_update', {
          pollId,
          totalVotes: allResponses.length,
          distribution,
        });
      } catch (err) {
        console.error('Error submitting poll vote:', err);
      }
    });

    // Whiteboard Multi-Page Sync
    socket.on('classroom:whiteboard_draw', (data: { sessionId: string; stroke: any; pageNumber: number }) => {
      const { sessionId, stroke, pageNumber } = data;
      socket.to(`classroom:${sessionId}`).emit('classroom:whiteboard_remote_draw', { stroke, pageNumber });
    });

    // -------------------------------------------------------------
    // 2. CO-FOUNDER TEAM WORKSPACE PROTOCOLS
    // -------------------------------------------------------------
    socket.on('team:join', (data: { ideaId: string; userId: string }) => {
      if (data?.ideaId) {
        socket.join(`team:${data.ideaId}`);
      }
    });

    socket.on('team:send_message', async (data: { ideaId: string; senderId: string; message: string }) => {
      const { ideaId, senderId, message } = data;
      try {
        const msg = await prisma.startupTeamMessage.create({
          data: { ideaId, senderId, message },
          include: {
            sender: { select: { id: true, name: true, avatarUrl: true } },
          },
        });

        io.to(`team:${ideaId}`).emit('team:new_message', msg);
      } catch (err) {
        console.error('Error sending team message:', err);
      }
    });

    // -------------------------------------------------------------
    // 3. INVESTOR PRIVATE DEAL ROOM PROTOCOLS
    // -------------------------------------------------------------
    socket.on('dealroom:join', (data: { ideaId: string; userId: string }) => {
      if (data?.ideaId) {
        socket.join(`dealroom:${data.ideaId}`);
      }
    });

    socket.on('dealroom:send_message', async (data: { ideaId: string; senderId: string; message: string; attachmentUrl?: string }) => {
      const { ideaId, senderId, message, attachmentUrl } = data;
      try {
        const msg = await prisma.dealRoomMessage.create({
          data: {
            ideaId,
            senderId,
            message,
            attachmentUrl: attachmentUrl || null,
          },
          include: {
            sender: { select: { id: true, name: true, role: true, avatarUrl: true } },
          },
        });

        io.to(`dealroom:${ideaId}`).emit('dealroom:new_message', msg);
      } catch (err) {
        console.error('Error sending deal room message:', err);
      }
    });

    socket.on('disconnect', () => {
      // Automatic cleanup
    });
  });
}
