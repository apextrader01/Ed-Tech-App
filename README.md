# ShortEdge — 4-Sided EdTech, Career & Campus Venture Ecosystem

A production-grade 4-sided engineering ecosystem connecting **Students**, **Tutors / Academic Admins**, **Companies / Recruiters**, and **Investors / Incubators**.

## Core Modules
1. **3-Step Student Onboarding Wizard (<60s):** OTP verification, University/Branch/Semester academic mapping, dynamic subject tagging, and auto-cohort routing with Helper Karma referrals.
2. **Interactive Live Classroom & Anti-Piracy DRM:** Real-time Socket.IO chat with slow-mode, moderated Q&A with peer upvoting, raise-hand stage queue, timed MCQ polls, multi-page synchronized digital whiteboard, and drifting dynamic DRM watermark.
3. **VOD Vault & Study Materials:** `University -> Branch -> Semester -> Subject -> Module -> Lecture` playlists, clickable topic timestamps, downloadable PDFs/PYQs, and post-lecture quizzes.
4. **Campus & Builders Hub:** Same-semester/subject peer rooms with syntax-highlighted code snippets and a Startup Idea Launchpad with SHA-256 IP fingerprinting and Mentor Endorsements.
5. **Placement & Eligibility Hub:** Automated CGPA/branch/backlog eligibility evaluation, 1-click verified student applications, and a Recruiter ATS Kanban pipeline with CSV export.
6. **Investor Venture Desk:** Curated startup discovery with verified founder execution signals, 1-click Digital NDA logging, encrypted Private Deal Rooms, and Micro-Grant challenges.
7. **Assessments & ATS Resume Builder:** Core engineering MCQs, Quantitative Aptitude, DSA Coding Sandbox, and single-page printable ATS resume generator.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp server/.env.example server/.env

# 3. Setup SQLite database & seed demo accounts
npm run db:generate
npm run db:push
npm run db:seed

# 4. Start backend (port 5000) & frontend (port 3000)
npm run server:dev
npm run client:dev
```

## Demo Accounts (`Password@123`)
- **Student:** `student@shortedge.edu`
- **Student Founder:** `founder@shortedge.edu`
- **Tutor:** `tutor@shortedge.edu`
- **Recruiter:** `recruiter@shortedge.edu`
- **Investor:** `investor@shortedge.edu`
- **Admin:** `admin@shortedge.edu`
