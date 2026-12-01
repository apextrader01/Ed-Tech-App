import prisma from '../src/config/prisma';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

async function main() {
  console.log('🌱 Starting ShortEdge 4-Sided Ecosystem Seed...');

  // Clean existing tables in proper order
  await prisma.notification.deleteMany();
  await prisma.dealRoomMessage.deleteMany();
  await prisma.digitalNDA.deleteMany();
  await prisma.pitchRequest.deleteMany();
  await prisma.microGrant.deleteMany();
  await prisma.jobApplication.deleteMany();
  await prisma.interviewDrive.deleteMany();
  await prisma.startupTeamMessage.deleteMany();
  await prisma.teamApplication.deleteMany();
  await prisma.ideaMember.deleteMany();
  await prisma.startupIdea.deleteMany();
  await prisma.postUpvote.deleteMany();
  await prisma.topicComment.deleteMany();
  await prisma.topicPost.deleteMany();
  await prisma.roomMembership.deleteMany();
  await prisma.cohortRoom.deleteMany();
  await prisma.pollResponse.deleteMany();
  await prisma.poll.deleteMany();
  await prisma.liveQuestion.deleteMany();
  await prisma.raiseHandQueue.deleteMany();
  await prisma.liveAttendance.deleteMany();
  await prisma.liveSession.deleteMany();
  await prisma.watchProgress.deleteMany();
  await prisma.lecture.deleteMany();
  await prisma.courseModule.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.course.deleteMany();
  await prisma.assessmentAttempt.deleteMany();
  await prisma.assessmentTest.deleteMany();
  await prisma.campusReferral.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.tutorProfile.deleteMany();
  await prisma.companyProfile.deleteMany();
  await prisma.investorProfile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Password@123', 10);

  // 1. ADMIN USER
  const adminUser = await prisma.user.create({
    data: {
      name: 'ShortEdge Admin',
      email: 'admin@shortedge.edu',
      phone: '9876543215',
      passwordHash,
      role: 'ADMIN',
      city: 'Bengaluru',
      state: 'Karnataka',
      isVerified: true,
      activeDeviceId: 'admin-device-master',
    },
  });

  // 2. TUTOR USER & PROFILE
  const tutorUser = await prisma.user.create({
    data: {
      name: 'Dr. Vikram Menon',
      email: 'tutor@shortedge.edu',
      phone: '9876543212',
      passwordHash,
      role: 'TUTOR',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80',
      city: 'Bengaluru',
      state: 'Karnataka',
      isVerified: true,
      activeDeviceId: 'tutor-device-01',
      tutorProfile: {
        create: {
          headline: 'Adjunct Professor at VTU & Former Principal Architect at Cisco',
          bio: '15+ years mentoring engineering undergraduates in Distributed Systems, Computer Networks, and Cloud Infrastructure.',
          university: 'Visvesvaraya Technological University (VTU)',
          degreesJson: JSON.stringify(['Ph.D. in Distributed Computing (IISc Bengaluru)', 'M.Tech CSE (NIT Surathkal)']),
          subjectsTaughtJson: JSON.stringify(['Distributed Systems', 'Cloud Computing', 'Computer Networks', 'Operating Systems']),
          experienceYears: 16,
          rating: 4.96,
          reviewCount: 184,
          isVerified: true,
        },
      },
    },
    include: { tutorProfile: true },
  });

  // 3. STUDENT 1 (Rohan Sharma - 6th Sem CSE)
  const student1 = await prisma.user.create({
    data: {
      name: 'Rohan Sharma',
      email: 'student@shortedge.edu',
      phone: '9876543210',
      passwordHash,
      role: 'STUDENT',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&q=80',
      city: 'Bengaluru',
      state: 'Karnataka',
      isVerified: true,
      activeDeviceId: 'student-rohan-dev',
      studentProfile: {
        create: {
          college: 'R.V. College of Engineering (RVCE)',
          university: 'Visvesvaraya Technological University (VTU)',
          branch: 'CSE',
          year: 3,
          semester: 6,
          subjectsJson: JSON.stringify(['Distributed Systems', 'Cloud Computing', 'Database Management Systems', 'Machine Learning']),
          intentsJson: JSON.stringify(['Crack Semester Exams & Clear Backlogs', 'Land Internships & Core/IT Placements']),
          cgpa: 8.85,
          activeBacklogs: 0,
          githubUrl: 'https://github.com/rohan-sharma-rvce',
          linkedinUrl: 'https://linkedin.com/in/rohan-sharma-shortedge',
          portfolioUrl: 'https://rohansharma.dev',
          studentIdCardUrl: 'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=600&q=80',
          isCollegeIdVerified: true,
          helperKarma: 340,
          consistencyStreakDays: 14,
          referralCode: 'SE-CSE-7721',
          codingPercentile: 91.5,
          quantPercentile: 88.0,
          corePercentile: 94.0,
        },
      },
    },
    include: { studentProfile: true },
  });

  // 4. STUDENT 2 - FOUNDER (Ananya Iyer - 7th Sem CSE)
  const founderUser = await prisma.user.create({
    data: {
      name: 'Ananya Iyer',
      email: 'founder@shortedge.edu',
      phone: '9876543211',
      passwordHash,
      role: 'STUDENT',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
      city: 'Bengaluru',
      state: 'Karnataka',
      isVerified: true,
      activeDeviceId: 'founder-ananya-dev',
      studentProfile: {
        create: {
          college: 'BMS College of Engineering (BMSCE)',
          university: 'Visvesvaraya Technological University (VTU)',
          branch: 'CSE',
          year: 4,
          semester: 7,
          subjectsJson: JSON.stringify(['Deep Learning', 'High Performance Computing', 'Distributed Cloud', 'Compiler Design']),
          intentsJson: JSON.stringify(['Build a Startup & Find Co-Founders', 'Land Internships & Core/IT Placements']),
          cgpa: 9.15,
          activeBacklogs: 0,
          githubUrl: 'https://github.com/ananya-iyer-bms',
          linkedinUrl: 'https://linkedin.com/in/ananya-iyer-founder',
          portfolioUrl: 'https://ananya.ai',
          studentIdCardUrl: 'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=600&q=80',
          isCollegeIdVerified: true,
          helperKarma: 620,
          consistencyStreakDays: 28,
          referralCode: 'SE-CSE-9904',
          codingPercentile: 97.8,
          quantPercentile: 93.4,
          corePercentile: 96.2,
        },
      },
    },
    include: { studentProfile: true },
  });

  // 5. RECRUITER USER & COMPANY PROFILE
  const recruiterUser = await prisma.user.create({
    data: {
      name: 'Priya Nair',
      email: 'recruiter@shortedge.edu',
      phone: '9876543213',
      passwordHash,
      role: 'COMPANY',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
      city: 'Bengaluru',
      state: 'Karnataka',
      isVerified: true,
      activeDeviceId: 'recruiter-priya-dev',
      companyProfile: {
        create: {
          companyName: 'NexGen Cloud Labs',
          cinGstin: '29ABCDE1234F1Z5',
          websiteUrl: 'https://nexgencloud.io',
          logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&q=80',
          description: 'Enterprise Cloud-Native infrastructure and Kubernetes management platform powering Fortune 500 tech stacks.',
          industry: 'Cloud Infrastructure & DevOps',
          headquarters: 'Indiranagar, Bengaluru',
          isApproved: true,
        },
      },
    },
    include: { companyProfile: true },
  });

  // 6. INVESTOR USER & PROFILE
  const investorUser = await prisma.user.create({
    data: {
      name: 'Arjun Singhania',
      email: 'investor@shortedge.edu',
      phone: '9876543214',
      passwordHash,
      role: 'INVESTOR',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
      city: 'Mumbai',
      state: 'Maharashtra',
      isVerified: true,
      activeDeviceId: 'investor-arjun-dev',
      investorProfile: {
        create: {
          fundName: 'Campus Catalyst Ventures',
          organizationType: 'MICRO_VC',
          linkedInUrl: 'https://linkedin.com/in/arjun-singhania-vc',
          websiteUrl: 'https://campuscatalyst.vc',
          investmentStagesJson: JSON.stringify(['IDEA', 'WORKING_MVP']),
          ticketSizeMin: 500000,
          ticketSizeMax: 3500000,
          portfolioSectorsJson: JSON.stringify(['AI_SAAS', 'FINTECH', 'EV_HARDWARE', 'EDTECH']),
          isApproved: true,
        },
      },
    },
    include: { investorProfile: true },
  });

  // 7. COURSE: Distributed Systems & Cloud Microservices (VOD + Live)
  const course = await prisma.course.create({
    data: {
      tutorId: tutorUser.id,
      title: 'Distributed Systems & Cloud Microservices for Semester 6',
      description: 'Comprehensive VTU & Autonomous syllabus breakdown: Raft Consensus, CAP Theorem, Kafka Event Streaming, and Kubernetes orchestration.',
      university: 'Visvesvaraya Technological University (VTU)',
      branch: 'CSE',
      semester: 6,
      subject: 'Distributed Systems',
      price: 0.0, // Free for enrolled semester peers
      thumbnailUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80',
      isPublished: true,
      modules: {
        create: [
          {
            title: 'Module 1: Foundations of Distributed Architectures',
            description: 'Clock synchronization, Lamport Timestamps, and Consensus protocols.',
            orderIndex: 1,
            lectures: {
              create: [
                {
                  title: 'Lecture 1: Distributed Clocks, Vector Clocks & Failure Models',
                  description: 'Detailed analysis of clock drift, Cristian algorithm, and Berkeley algorithm with exam proof derivations.',
                  videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                  durationMinutes: 52,
                  orderIndex: 1,
                  isFreePreview: true,
                  isLiveRecording: false,
                  timestampsJson: JSON.stringify([
                    { seconds: 0, title: 'Exam Blueprint & Syllabus Weightage' },
                    { seconds: 480, title: 'Physical Clocks vs Logical Clocks' },
                    { seconds: 1220, title: 'Lamport Timestamp Theorem & Proof' },
                    { seconds: 2150, title: 'Vector Clock Matrix Derivation' },
                    { seconds: 2850, title: 'Solved VTU Previous Year Questions (PYQs)' },
                  ]),
                  attachmentsJson: JSON.stringify([
                    { name: 'Module 1 Hand-Annotated Formula Sheet.pdf', url: 'https://example.com/mod1-notes.pdf', size: '3.4 MB' },
                    { name: 'VTU 2021-2024 Solved PYQ Compilation.pdf', url: 'https://example.com/pyqs-dist.pdf', size: '5.1 MB' },
                  ]),
                  practiceQuizJson: JSON.stringify([
                    {
                      question: 'In Lamport timestamps, if event A happens before event B (A -> B), then:',
                      options: ['C(A) < C(B)', 'C(A) > C(B)', 'C(A) == C(B)', 'Cannot be determined'],
                      answerIndex: 0,
                      explanation: 'By the Clock Condition, if A -> B then C(A) < C(B).',
                    },
                    {
                      question: 'Which consistency model permits stale reads under network partition?',
                      options: ['Strict Consistency', 'Sequential Consistency', 'Eventual Consistency', 'Linearizability'],
                      answerIndex: 2,
                      explanation: 'Eventual consistency sacrifices immediate consistency for high availability according to the CAP theorem.',
                    },
                  ]),
                },
                {
                  title: 'Lecture 2: Raft Consensus Protocol & Leader Election Walkthrough',
                  description: 'Interactive animated walkthrough of Raft heartbeats, log replication, and term timeouts.',
                  videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                  durationMinutes: 64,
                  orderIndex: 2,
                  isFreePreview: false,
                  isLiveRecording: true,
                  timestampsJson: JSON.stringify([
                    { seconds: 0, title: 'Why Paxos is Hard: Introducing Raft' },
                    { seconds: 600, title: 'State Transitions: Follower, Candidate, Leader' },
                    { seconds: 1650, title: 'Log Replication & Majority Quorums' },
                    { seconds: 2700, title: 'Handling Network Partitions (Split-Brain Prevention)' },
                  ]),
                  attachmentsJson: JSON.stringify([
                    { name: 'Raft State Machine Cheatsheet.pdf', url: 'https://example.com/raft-cheatsheet.pdf', size: '1.8 MB' },
                  ]),
                },
              ],
            },
          },
          {
            title: 'Module 2: Practical Cloud Microservices with Go & Docker',
            description: 'Hands-on lab simulations and production REST/gRPC implementations.',
            orderIndex: 2,
            lectures: {
              create: [
                {
                  title: 'Lecture 3: Building Resilient gRPC Microservices with Circuit Breakers',
                  description: 'Zero-downtime microservice architecture with resilience4j and Envoy proxy.',
                  videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                  durationMinutes: 48,
                  orderIndex: 1,
                  isFreePreview: true,
                  isLiveRecording: false,
                  timestampsJson: JSON.stringify([
                    { seconds: 0, title: 'Protocol Buffers vs JSON Benchmarks' },
                    { seconds: 750, title: 'Writing .proto Contracts & CodeGen' },
                    { seconds: 1800, title: 'Implementing Circuit Breaker Pattern' },
                  ]),
                  attachmentsJson: JSON.stringify([
                    { name: 'Complete Microservice Code Repository.zip', url: 'https://example.com/code.zip', size: '8.2 MB' },
                  ]),
                },
              ],
            },
          },
        ],
      },
    },
  });

  // Enroll students into course
  await prisma.enrollment.createMany({
    data: [
      { userId: student1.id, courseId: course.id },
      { userId: founderUser.id, courseId: course.id },
    ],
  });

  // Create watch progress for Rohan
  const firstLecture = await prisma.lecture.findFirst({
    where: { module: { courseId: course.id } },
  });
  if (firstLecture) {
    await prisma.watchProgress.create({
      data: {
        userId: student1.id,
        lectureId: firstLecture.id,
        watchedSeconds: 2400,
        totalSeconds: 3120,
        completionPercentage: 77,
        isCompleted: false,
        lastPositionSec: 2400,
      },
    });
  }

  // 8. LIVE CLASSROOM SESSION
  const liveSession = await prisma.liveSession.create({
    data: {
      courseId: course.id,
      tutorId: tutorUser.id,
      title: 'Live Masterclass: CAP Theorem Proofs & Kafka Partitioning Deep-Dive',
      status: 'LIVE',
      scheduledStartTime: new Date(),
      startedAt: new Date(Date.now() - 25 * 60 * 1000), // started 25 mins ago
      id: 'room-vtu-dist-sys-live-01',
      roomToken: 'room-vtu-dist-sys-live-01',
      whiteboardState: JSON.stringify({
        pages: [
          { pageNumber: 1, strokes: [{ type: 'text', x: 80, y: 100, text: 'CAP Theorem: Consistency, Availability, Partition Tolerance', color: '#6366f1' }] },
          { pageNumber: 2, strokes: [{ type: 'path', color: '#10b981', points: [[120, 200], [280, 200], [200, 320], [120, 200]] }] },
        ],
      }),
      recordingVodUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    },
  });

  // Add Live Poll to active classroom
  const livePoll = await prisma.poll.create({
    data: {
      liveSessionId: liveSession.id,
      question: 'Which database design guarantees Consistency and Partition Tolerance (CP) in CAP theorem?',
      optionsJson: JSON.stringify(['Apache Cassandra', 'Google Cloud Spanner / HBase', 'Amazon DynamoDB (Default)', 'CouchDB']),
      correctOptionIndex: 1,
      durationSeconds: 45,
      isActive: true,
      responses: {
        create: [
          { studentId: student1.id, selectedOption: 1, isCorrect: true },
          { studentId: founderUser.id, selectedOption: 1, isCorrect: true },
        ],
      },
    },
  });

  // Add Live Q&A Question
  await prisma.liveQuestion.create({
    data: {
      liveSessionId: liveSession.id,
      studentId: student1.id,
      questionText: 'Sir, how does Spanner overcome speed-of-light latency with TrueTime GPS atomic clocks?',
      upvotes: 18,
      isAnswered: false,
    },
  });

  // Add Raise Hand Queue
  await prisma.raiseHandQueue.create({
    data: {
      liveSessionId: liveSession.id,
      studentId: student1.id,
      status: 'PENDING',
    },
  });

  // 9. COHORT ROOMS & PEER SHARING FEED
  const cohortRoom = await prisma.cohortRoom.create({
    data: {
      name: 'CSE Semester 6 Hub',
      branch: 'CSE',
      semester: 6,
      subject: 'General Peer Lounge',
      description: 'Official collaborative study hub for VTU & Autonomous 6th Semester CSE students.',
    },
  });

  const subjectRoom = await prisma.cohortRoom.create({
    data: {
      name: 'CSE - Distributed Systems',
      branch: 'CSE',
      semester: 6,
      subject: 'Distributed Systems',
      description: 'Exam formulas, lab source code, and doubt clearing for Distributed Systems.',
    },
  });

  // Add memberships
  await prisma.roomMembership.createMany({
    data: [
      { userId: student1.id, roomId: cohortRoom.id },
      { userId: founderUser.id, roomId: cohortRoom.id },
      { userId: student1.id, roomId: subjectRoom.id },
      { userId: founderUser.id, roomId: subjectRoom.id },
    ],
  });

  // Add Topic Post with Code Snippet
  const topicPost = await prisma.topicPost.create({
    data: {
      roomId: subjectRoom.id,
      authorId: student1.id,
      category: 'LAB_CODE',
      title: 'Lab 4: Complete Working RPC Implementation in Python with Multi-Threaded Server',
      content: 'Here is the clean, modular Python RPC code tested for Lab Exam 1. Handles concurrent client calls with ThreadPoolExecutor.',
      codeSnippet: `import xmlrpc.server
from concurrent.futures import ThreadPoolExecutor

class MathService:
    def calculate_fibonacci(self, n):
        a, b = 0, 1
        for _ in range(n):
            a, b = b, a + b
        return a

server = xmlrpc.server.SimpleXMLRPCServer(("0.0.0.0", 8000))
server.register_instance(MathService())
print("🚀 RPC Server running on port 8000...")
server.serve_forever()`,
      codeLanguage: 'python',
      upvotes: 24,
      attachmentsJson: JSON.stringify([
        { name: 'lab4-rpc-testcases.py', url: 'https://example.com/testcases.py', size: '12 KB' },
      ]),
    },
  });

  await prisma.postUpvote.create({
    data: { userId: founderUser.id, postId: topicPost.id },
  });

  await prisma.topicComment.create({
    data: {
      postId: topicPost.id,
      authorId: founderUser.id,
      content: 'Verified this on Linux VM! Make sure to open port 8000 in your local firewall before testing with your peer client.',
    },
  });

  // 10. STARTUP IDEA & CO-FOUNDER LAUNCHPAD
  const rawHashInput = 'NeuroPulse AI:Brain-Computer Interface:Non-invasive EEG neural headband:' + founderUser.id;
  const originalityHash = crypto.createHash('sha256').update(rawHashInput).digest('hex');

  const startupIdea = await prisma.startupIdea.create({
    data: {
      founderId: founderUser.id,
      title: 'NeuroPulse AI',
      oneLineHook: 'Low-cost non-invasive EEG neural band detecting early epileptic seizure signals with edge AI.',
      problem: 'Over 12 million epilepsy patients in India suffer unpredictable seizure episodes without advance warning, leading to severe injury.',
      solution: 'A 4-channel lightweight EEG headband running ultra-quantized TinyML models predicting anomalous spike-wave discharges 90 seconds prior to onset.',
      domain: 'HEALTHTECH',
      stage: 'WORKING_MVP',
      openRolesJson: JSON.stringify(['React Native Dev (Mobile Dashboard)', 'Embedded Systems / C++ Firmware Dev']),
      demoUrl: 'https://neuropulse-ai.demo.shortedge.edu',
      pitchDeckUrl: 'https://shortedge.edu/decks/neuropulse-v2.pdf',
      githubUrl: 'https://github.com/ananya-iyer-bms/neuropulse-edge-firmware',
      originalityHash,
      isMentorEndorsed: true,
      endorsedByTutorId: tutorUser.id,
      mentorNotes: 'Technically vetted in IISc EEG signal processing lab. High signal-to-noise ratio and sound hardware architecture.',
      members: {
        create: [
          { userId: founderUser.id, roleTitle: 'Founder & Chief Architect' },
        ],
      },
    },
  });

  // Rohan applies to join NeuroPulse AI as React Native Dev
  await prisma.teamApplication.create({
    data: {
      ideaId: startupIdea.id,
      applicantId: student1.id,
      appliedRole: 'React Native Dev (Mobile Dashboard)',
      pitchNote: 'I have built 3 cross-platform BLE applications and have 8.85 CGPA with a strong passion for medical telemetry.',
      portfolioUrl: 'https://github.com/rohan-sharma-rvce/bluetooth-telemetry',
      status: 'PENDING',
    },
  });

  // 11. COMPANY INTERVIEW DRIVE & ATS
  const drive = await prisma.interviewDrive.create({
    data: {
      companyId: recruiterUser.companyProfile!.id,
      roleTitle: 'Associate Cloud Engineer / Backend SDE',
      jobType: 'FULL_TIME',
      ctcOrStipend: '₹14.5 LPA (Fixed ₹12 LPA + ₹2.5 LPA Joining Bonus)',
      interviewMode: 'ONLINE',
      location: 'Bengaluru / Hybrid',
      roundsJson: JSON.stringify(['Aptitude & DSA Screening', 'Live Systems Coding (Go/Node.js)', 'Technical Architectural Round', 'Cultural & Leadership Interview']),
      eligibilityRulesJson: JSON.stringify({
        allowedBranches: ['CSE', 'IT', 'AI & DS'],
        minCgpa: 8.0,
        maxBacklogs: 0,
        gradYears: [2025, 2026],
      }),
      description: 'Join NexGen Cloud Labs infrastructure team building high-throughput event meshes and container scheduling platforms.',
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });

  // Rohan applies to the drive (eligible)
  await prisma.jobApplication.create({
    data: {
      driveId: drive.id,
      studentId: student1.id,
      status: 'SHORTLISTED',
      studentSnapshotJson: JSON.stringify({
        name: student1.name,
        email: student1.email,
        phone: student1.phone,
        college: 'R.V. College of Engineering (RVCE)',
        branch: 'CSE',
        cgpa: 8.85,
        activeBacklogs: 0,
        helperKarma: 340,
        codingPercentile: 91.5,
        quantPercentile: 88.0,
        githubUrl: 'https://github.com/rohan-sharma-rvce',
      }),
      recruiterNotes: 'Exceptional academic record and active open-source contribution in peer cohort.',
      interviewSlot: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  });

  // 12. INVESTOR DEAL ROOM & DIGITAL NDA
  await prisma.digitalNDA.create({
    data: {
      investorId: investorUser.id,
      ideaId: startupIdea.id,
      ipAddress: '103.22.45.19',
      signedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      termsHash: 'TERMS_ACCEPTED_CONFIDENTIALITY_V1',
    },
  });

  await prisma.pitchRequest.create({
    data: {
      investorId: investorUser.id,
      ideaId: startupIdea.id,
      status: 'APPROVED',
      message: 'Campus Catalyst Ventures is keen to lead a ₹25 Lakh pre-seed grant/equity round based on your IISc lab validation.',
      requestedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      reviewedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
  });

  await prisma.dealRoomMessage.createMany({
    data: [
      {
        ideaId: startupIdea.id,
        senderId: investorUser.id,
        message: 'Hello Ananya! Impressed by your EEG firmware test results. What is the current bill of materials (BOM) cost per headset?',
      },
      {
        ideaId: startupIdea.id,
        senderId: founderUser.id,
        message: 'Hello Arjun! Our prototype BOM is currently ₹3,200 ($38 USD) at 100 units, scaling down to ₹1,850 at 1,000 unit batch runs.',
      },
    ],
  });

  // Micro-Grant challenge
  await prisma.microGrant.create({
    data: {
      sponsorId: recruiterUser.companyProfile!.id,
      title: 'NexGen Cloud Edge Computing BCI Hackathon Bounty',
      description: 'Deploy an ultra-low latency real-time telemetry streaming service on Kubernetes clusters with sub-10ms response.',
      prizeAmount: 75000,
      domain: 'AI/ML & Cloud Systems',
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });

  // 13. ASSESSMENT TESTS (MCQ + CODING SANDBOX)
  await prisma.assessmentTest.create({
    data: {
      title: 'Operating Systems & Concurrency Master Assessment',
      description: 'Standardized assessment covering Deadlocks, Virtual Memory Paging, Mutexes, and Thread Scheduling.',
      category: 'ENGINEERING_CORE',
      branch: 'CSE',
      durationMinutes: 30,
      totalMarks: 100,
      passingMarks: 60,
      questionsJson: JSON.stringify([
        {
          id: 1,
          question: 'Which condition is NOT strictly required for a deadlock to occur?',
          options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption Allowed', 'Circular Wait'],
          answerIndex: 2,
        },
        {
          id: 2,
          question: 'Thrashing occurs in an operating system when:',
          options: [
            'Processes spend more time paging than executing',
            'CPU utilization reaches 100%',
            'A deadlock is detected and cleared',
            'All disk I/O operations stall',
          ],
          answerIndex: 0,
        },
      ]),
      isPublished: true,
    },
  });

  const codingTest = await prisma.assessmentTest.create({
    data: {
      title: 'DSA Sandbox: Longest Substring Without Repeating Characters',
      description: 'Implement an optimal O(N) sliding window algorithm returning the length of the longest substring with unique characters.',
      category: 'CODING_SANDBOX',
      branch: 'CSE',
      durationMinutes: 45,
      totalMarks: 100,
      passingMarks: 70,
      testCasesJson: JSON.stringify([
        { input: 'abcabcbb', expectedOutput: '3' },
        { input: 'bbbbb', expectedOutput: '1' },
        { input: 'pwwkew', expectedOutput: '3' },
      ]),
      isPublished: true,
    },
  });

  // Attempt for Rohan
  await prisma.assessmentAttempt.create({
    data: {
      testId: codingTest.id,
      studentId: student1.id,
      score: 100,
      percentile: 96.5,
      passed: true,
      codeSubmission: `function lengthOfLongestSubstring(s: string): number {
  const map = new Map<string, number>();
  let maxLen = 0, start = 0;
  for (let i = 0; i < s.length; i++) {
    if (map.has(s[i]) && map.get(s[i])! >= start) {
      start = map.get(s[i])! + 1;
    }
    map.set(s[i], i);
    maxLen = Math.max(maxLen, i - start + 1);
  }
  return maxLen;
}`,
    },
  });

  // 14. TRANSACTIONS
  await prisma.transaction.create({
    data: {
      userId: student1.id,
      courseId: course.id,
      amount: 0.0,
      gatewayOrderId: 'SE_ORD_SEED_01',
      gatewayPaymentId: 'pay_free_unlock_01',
      status: 'SUCCESS',
      paymentMethod: 'CAMPUS_PEER_SCHEME',
    },
  });

  // 15. NOTIFICATIONS
  await prisma.notification.createMany({
    data: [
      {
        userId: student1.id,
        title: 'Interview Shortlisted! 🚀',
        message: 'NexGen Cloud Labs shortlisted your application for Associate Cloud Engineer. Interview scheduled in 3 days.',
        type: 'PLACEMENT',
      },
      {
        userId: student1.id,
        title: 'Class is LIVE Now! 🔴',
        message: 'Dr. Vikram Menon started "CAP Theorem Proofs & Kafka Partitioning Deep-Dive". Join now.',
        type: 'LIVE',
      },
      {
        userId: founderUser.id,
        title: 'Investor Deal Room Unlocked! 💼',
        message: 'Arjun Singhania (Campus Catalyst Ventures) entered your Deal Room after signing the NDA.',
        type: 'VENTURE',
      },
    ],
  });

  console.log('✅ ShortEdge Seed Completed Successfully!');
  console.log('Test Accounts available:');
  console.log('  Student:   student@shortedge.edu   / Password@123');
  console.log('  Founder:   founder@shortedge.edu   / Password@123');
  console.log('  Tutor:     tutor@shortedge.edu     / Password@123');
  console.log('  Recruiter: recruiter@shortedge.edu / Password@123');
  console.log('  Investor:  investor@shortedge.edu  / Password@123');
  console.log('  Admin:     admin@shortedge.edu     / Password@123');
}

main()
  .catch((e) => {
    console.error('Seed execution error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
