import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const PORT = Number(process.env.PORT || 4000);
const MODERATION_PENALTY = 5;
const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_MAX_ATTEMPTS = 5;

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function generateOtpCode() {
  return String(crypto.randomInt(100000, 999999));
}

function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (header.toLowerCase().startsWith('bearer ')) {
    return header.slice(7).trim();
  }
  return '';
}

const ALLOWED_EMAIL_DOMAINS = (
  process.env.ALLOWED_EMAIL_DOMAINS || 'bmsit.in'
)
  .split(',')
  .map((d) => d.trim().toLowerCase().replace(/^@+/, ''))
  .filter(Boolean);

function formatAllowedDomains() {
  return ALLOWED_EMAIL_DOMAINS.map((d) => `@${d}`).join(', ');
}

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (process.env.SMTP_FROM || user).trim();
  const isPlaceholder =
    user.includes('your-sender-email') || pass.includes('your-16-char');

  if (!host || !user || !pass || isPlaceholder) {
    return null;
  }
  return { host, port, secure, user, pass, from };
}

async function sendOtpEmail({ to, code, name }) {
  const smtp = getSmtpConfig();
  if (!smtp) return { sent: false, reason: 'not-configured' };

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
  });

  const safeName = name ? ` ${name}` : '';
  await transporter.sendMail({
    from: smtp.from,
    to,
    subject: `${code} is your CampuSphere verification code`,
    text: `Hi${safeName},\n\nYour CampuSphere (BMSIT&M) email verification code is: ${code}\n\nThis code expires in 10 minutes. If you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; background: #FBE8D7; padding: 32px; color: #1E1B26;">
        <div style="max-width: 460px; margin: 0 auto; background: #FFFDFB; border: 1px solid #EDE0D4; border-radius: 20px; padding: 28px;">
          <h2 style="margin: 0 0 8px; font-size: 20px; color: #1E1B26;">CampuSphere Verification</h2>
          <p style="margin: 0 0 20px; font-size: 14px; color: #554D4A;">
            Hi${safeName}, use the 6-digit code below to verify your BMSIT&amp;M email and sign in.
          </p>
          <div style="background: #F6EBE1; border-radius: 14px; padding: 18px; text-align: center; font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #1E1B26; font-family: monospace;">
            ${code}
          </div>
          <p style="margin: 18px 0 0; font-size: 12px; color: #746A65;">
            This code expires in <strong>10 minutes</strong>. If you didn't request this email, you can safely ignore it.
          </p>
        </div>
      </div>
    `,
  });

  return { sent: true };
}

const BANNED_WORDS = [
  'idiot',
  'stupid',
  'dumb',
  'trash',
  'shut up',
  'crap',
  'sucks',
  'fool',
  'loser',
  'hate',
];

function sanitizeAndModerateText(rawText = '') {
  let moderated = String(rawText);
  let flagged = false;
  for (const word of BANNED_WORDS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    if (regex.test(moderated)) {
      flagged = true;
      moderated = moderated.replace(regex, '*'.repeat(word.length));
    }
  }
  return { cleanText: moderated, flagged };
}

function isAllowedEmail(email = '') {
  const normalized = String(email).trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex <= 0 || atIndex === normalized.length - 1) return false;
  return ALLOWED_EMAIL_DOMAINS.includes(normalized.slice(atIndex + 1));
}

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CS';
  return parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

function inferBranch(label = '') {
  if (label.startsWith('ISE')) return 'ISE';
  if (label.startsWith('AIML')) return 'AIML';
  if (label.startsWith('ECE')) return 'ECE';
  return 'CSE';
}

function createSeedData() {
  return {
    users: [
      {
        name: 'Sachi Shetty',
        usn: '1TD25CS253',
        branchLabel: 'CSE · 3rd Sem',
        branch: 'CSE',
        email: '1td25cs253@bmsit.in',
        initials: 'SS',
        role: 'student',
        verifiedAt: '2026-12-23T00:00:00.000Z',
        aictePointsEarned: 35,
        sessionsAttended: 7,
        wikiContributions: 11,
        wikiGuidesCreated: 2,
      },
      {
        name: 'Harshitha V',
        usn: '1TD25CS118',
        branchLabel: 'CSE · 3rd Sem',
        branch: 'CSE',
        email: '1td25cs118@bmsit.in',
        initials: 'HV',
        role: 'student',
        verifiedAt: '2026-12-22T10:15:00.000Z',
        aictePointsEarned: 45,
        sessionsAttended: 9,
        wikiContributions: 6,
        wikiGuidesCreated: 1,
      },
      {
        name: 'Arjun Nair',
        usn: '1TD25IS042',
        branchLabel: 'ISE · 5th Sem',
        branch: 'ISE',
        email: '1td25is042@bmsit.in',
        initials: 'AN',
        role: 'student',
        verifiedAt: '2026-12-21T14:00:00.000Z',
        aictePointsEarned: 60,
        sessionsAttended: 12,
        wikiContributions: 15,
        wikiGuidesCreated: 3,
      },
      {
        name: 'Diya Kulkarni',
        usn: '1TD25AI019',
        branchLabel: 'AIML · 3rd Sem',
        branch: 'AIML',
        email: '1td25ai019@bmsit.in',
        initials: 'DK',
        role: 'student',
        verifiedAt: '2026-12-20T09:30:00.000Z',
        aictePointsEarned: 30,
        sessionsAttended: 5,
        wikiContributions: 8,
        wikiGuidesCreated: 1,
      },
      {
        name: 'Pranav Joshi',
        usn: '1TD25EC067',
        branchLabel: 'ECE · 5th Sem',
        branch: 'ECE',
        email: '1td25ec067@bmsit.in',
        initials: 'PJ',
        role: 'student',
        verifiedAt: '2026-12-19T16:45:00.000Z',
        aictePointsEarned: 50,
        sessionsAttended: 8,
        wikiContributions: 9,
        wikiGuidesCreated: 2,
      },
    ],
    pendingOtps: [],
    sessions: [],
    user: {
      name: 'Sachi Shetty',
      usn: '1TD25CS253',
      branchLabel: 'CSE · 3rd Sem',
      branch: 'CSE',
      email: '1td25cs253@bmsit.in',
      initials: 'SS',
      aictePointsEarned: 35,
      sessionsAttended: 7,
      wikiContributions: 11,
      wikiGuidesCreated: 2,
    },
    mentorPoints: 85,
    mentorSessionsCount: 24,
    mentorRating: 4.8,
    mentors: [
      {
        id: 1,
        name: 'Rohan Kulkarni',
        year: '4th Year (7th Sem)',
        branch: 'CSE',
        recommended: true,
        subjects: ['Data Structures (BCS304)', 'Operating Systems', 'DBMS'],
        skills: ['Placement Prep', 'System Design', 'C++ / Java'],
        timings: 'Mon–Fri · 5:30 PM – 7:00 PM',
        intro:
          'Placed at a product MNC; helping 3rd & 5th sem students master DSA and VTU lab internals.',
        rating: 4.9,
        sessions: 32,
      },
      {
        id: 2,
        name: 'Ananya Deshmukh',
        year: '3rd Year (5th Sem)',
        branch: 'AIML',
        recommended: true,
        subjects: ['Machine Learning', 'Python Programming', 'Computer Organization'],
        skills: ['PyTorch', 'Hackathon Pitching', 'Research Papers'],
        timings: 'Tue, Thu · 6:00 PM – 8:00 PM',
        intro:
          'SIH Finalist guiding juniors on mini-projects, Python workflows, and COA concepts.',
        rating: 4.8,
        sessions: 24,
      },
      {
        id: 3,
        name: 'Karthik Nair',
        year: '4th Year (7th Sem)',
        branch: 'ECE',
        recommended: false,
        subjects: ['Digital Electronics', 'Microcontrollers', 'VLSI Basics'],
        skills: ['Embedded C', 'Arduino / ESP32', 'Lab Viva Prep'],
        timings: 'Wed, Sat · 4:30 PM – 6:30 PM',
        intro:
          'Helping 1st & 2nd year students debug hardware circuits and prepare for lab practicals.',
        rating: 4.7,
        sessions: 19,
      },
      {
        id: 4,
        name: 'Meghana Rao',
        year: '3rd Year (5th Sem)',
        branch: 'ISE',
        recommended: false,
        subjects: ['Design & Analysis of Algorithms', 'Computer Networks', 'Web Tech'],
        skills: ['Full-Stack React', 'Git & Open Source', 'Resume Review'],
        timings: 'Mon, Wed · 7:00 PM – 8:30 PM',
        intro:
          'Mentoring sophomores on building deployable full-stack projects and summer internships.',
        rating: 4.9,
        sessions: 28,
      },
      {
        id: 5,
        name: 'Vikram Bhat',
        year: '4th Year (7th Sem)',
        branch: 'CSE',
        recommended: true,
        subjects: ['Database Management (DBMS)', 'Cloud Computing', 'Computer Networks'],
        skills: ['SQL Tuning', 'Docker / Linux', 'Mock Interviews'],
        timings: 'Tue, Fri · 6:30 PM – 8:00 PM',
        intro:
          'GSoC contributor helping students crack backend internships and build clean SQL/API projects.',
        rating: 4.8,
        sessions: 21,
      },
      {
        id: 6,
        name: 'Tanvi Sharma',
        year: '4th Year (7th Sem)',
        branch: 'AIML',
        recommended: false,
        subjects: ['Deep Learning', 'NLP Basics', 'Engineering Mathematics III'],
        skills: ['TensorFlow', 'Kaggle', 'Research Writing'],
        timings: 'Sat, Sun · 11:00 AM – 1:00 PM',
        intro:
          'Published IEEE student paper author guiding juniors through math foundations and AI mini-projects.',
        rating: 4.9,
        sessions: 17,
      },
    ],
    groupSessions: [
      {
        id: 101,
        title: 'Placement Prep & DSA Workshop for 3rd/5th Sem',
        mentor: 'Rohan Kulkarni (CSE · 7th Sem)',
        branch: 'CSE',
        date: 'Thu, 24 Dec · 6:00 PM',
        isoDate: '2026-12-24',
        seatsFilled: 8,
        seatsTotal: 10,
        joined: false,
      },
      {
        id: 102,
        title: 'IoT Lab 4 Study Group & Viva Prep',
        mentor: 'Meghana Rao (ISE · 5th Sem)',
        branch: 'ISE',
        date: 'Wed, 23 Dec · 3:00 PM',
        isoDate: '2026-12-23',
        seatsFilled: 11,
        seatsTotal: 15,
        joined: false,
      },
      {
        id: 103,
        title: 'Full-Stack React & API Deployment Bootcamp',
        mentor: 'Vikram Bhat (CSE · 7th Sem)',
        branch: 'CSE',
        date: 'Fri, 25 Dec · 5:00 PM',
        isoDate: '2026-12-25',
        seatsFilled: 14,
        seatsTotal: 20,
        joined: false,
      },
      {
        id: 104,
        title: 'AIML Mini-Project Pitch & Paper Clinic',
        mentor: 'Tanvi Sharma (AIML · 7th Sem)',
        branch: 'AIML',
        date: 'Mon, 28 Dec · 4:00 PM',
        isoDate: '2026-12-28',
        seatsFilled: 6,
        seatsTotal: 12,
        joined: false,
      },
    ],
    resources: [
      {
        id: 201,
        title: 'Casio fx-991EX ClassWiz Calculator',
        category: 'Calculator',
        mode: 'Borrow',
        owner: 'Adithya S (CSE)',
        branch: 'CSE',
        status: 'Available',
        deposit: 'Free · Return after exam',
      },
      {
        id: 204,
        title: 'Engineering Drawing Mini-Drafter & Sheet Holder',
        category: 'Lab Equipment',
        mode: 'Borrow',
        owner: 'Pranav K (AIML)',
        branch: 'AIML',
        status: 'Available',
        deposit: 'Free · 7-day loan',
      },
      {
        id: 203,
        title: 'Arduino Uno + Breadboard + Sensor Lab Kit',
        category: 'Lab Equipment',
        mode: 'Rent',
        owner: 'Karthik N (ECE)',
        branch: 'ECE',
        status: 'Available',
        deposit: '₹50 / week',
      },
      {
        id: 206,
        title: 'ESP32 Wi-Fi Dev Board + OLED Display Kit',
        category: 'Lab Equipment',
        mode: 'Rent',
        owner: 'Rohan K (CSE)',
        branch: 'CSE',
        status: 'Available',
        deposit: '₹40 / week',
      },
      {
        id: 207,
        title: 'Casio fx-991CW Scientific Calculator (Like New)',
        category: 'Calculator',
        mode: 'Sell',
        owner: 'Varun G (CSE · 7th Sem)',
        branch: 'CSE',
        status: 'Available',
        deposit: '₹650 (MRP ₹1,395) · Direct campus handover',
      },
      {
        id: 208,
        title: 'CLRS Introduction to Algorithms (3rd Ed. Hardcover)',
        category: 'Textbooks',
        mode: 'Sell',
        owner: 'Meghana R (ISE)',
        branch: 'ISE',
        status: 'Available',
        deposit: '₹450 · Gently used · No online payment',
      },
      {
        id: 202,
        title: 'VTU 3rd Sem DSA & OS Printed Notes + Lab Record',
        category: 'Books & Notes',
        mode: 'Donate',
        owner: 'Sneha M (CSE)',
        branch: 'CSE',
        status: 'Available',
        deposit: 'Free Donation',
      },
      {
        id: 209,
        title: '1st Year Chemistry & Physics Cycle Lab Manuals',
        category: 'Lab Manuals',
        mode: 'Donate',
        owner: 'Divya P (AIML)',
        branch: 'AIML',
        status: 'Available',
        deposit: 'Free Donation',
      },
      {
        id: 210,
        title: 'Raspberry Pi 4 (4GB) + Case + Power Adapter',
        category: 'Lab Equipment',
        mode: 'Rent',
        owner: 'Vikram B (CSE)',
        branch: 'CSE',
        status: 'Available',
        deposit: '₹120 / week',
      },
      {
        id: 211,
        title: 'Operating System Concepts (Silberschatz 10th Ed.)',
        category: 'Textbooks',
        mode: 'Sell',
        owner: 'Arjun N (ISE)',
        branch: 'ISE',
        status: 'Available',
        deposit: '₹520 · Direct campus handover',
      },
      {
        id: 212,
        title: 'Digital Electronics Breadboard & IC Jumper Pack',
        category: 'Lab Equipment',
        mode: 'Borrow',
        owner: 'Pranav J (ECE)',
        branch: 'ECE',
        status: 'Available',
        deposit: 'Free · Return after lab exam',
      },
      {
        id: 213,
        title: 'Python for Machine Learning Printed Cheat Sheets',
        category: 'Books & Notes',
        mode: 'Donate',
        owner: 'Tanvi S (AIML)',
        branch: 'AIML',
        status: 'Available',
        deposit: 'Free Donation',
      },
    ],
    studentNeeds: [
      {
        id: 501,
        item: 'Casio fx-991CW / 991EX Scientific Calculator',
        requester: 'Harshitha V · 1TD25CS118',
        neededBy: 'Needed for IA-2 (28 Dec)',
        fulfilled: false,
      },
      {
        id: 502,
        item: '3rd Sem Operating Systems Reference Textbook',
        requester: 'Nikhil R · 1TD25CS194',
        neededBy: 'Looking to Borrow or Buy',
        fulfilled: false,
      },
      {
        id: 503,
        item: 'ESP32-CAM Module for Mini-Project Demo',
        requester: 'Diya K · 1TD25AI019',
        neededBy: 'Rent for 5 days (28 Dec)',
        fulfilled: false,
      },
      {
        id: 504,
        item: 'Engineering Graphics Drawing Sheet Tube',
        requester: 'Rhea S · 1TD25EC088',
        neededBy: 'Borrow for Friday Lab',
        fulfilled: false,
      },
    ],
    wikiPosts: [
      {
        id: 301,
        isGuide: true,
        branch: 'CSE',
        location: 'Lab Block',
        question: 'How to prepare for VTU BCS304 (Data Structures) Lab & Viva in 5 days?',
        answer:
          'Focus on Singly/Doubly Linked Lists, Circular Queue, BST traversals, and Graph BFS/DFS in Lab Block 2. Memorize time complexities and dry-run pointer swaps on paper.',
        author: 'Rohan Kulkarni · Verified Senior',
        likes: 68,
        liked: false,
        createdAt: '2026-12-10',
        replies: [],
      },
      {
        id: 302,
        isGuide: true,
        branch: 'ALL',
        location: 'Library',
        question: 'Where to borrow scientific calculators & previous-year VTU question banks?',
        answer:
          "Check the Central Library reference counter before 10 AM or use CampuSphere's Borrow section 3 days prior to internal assessments.",
        author: 'CampuSphere Admin · Campus Guide',
        likes: 84,
        liked: false,
        createdAt: '2026-10-12',
        replies: [],
      },
      {
        id: 303,
        isGuide: false,
        branch: 'AIML',
        location: 'Main Block',
        question: 'Best tech stack for 3rd-sem Societal Project submission?',
        answer:
          'React + TypeScript + Tailwind with an Express REST backend gives clean USN verification, persistent API storage, and fast deployment.',
        author: 'Ananya Deshmukh · AIML',
        likes: 41,
        liked: false,
        createdAt: '2026-12-20',
        replies: [],
      },
      {
        id: 304,
        isGuide: true,
        branch: 'ECE',
        location: 'Lab Block',
        question: 'Quick checklist before entering Digital Electronics & VLSI viva?',
        answer:
          'Verify K-map reductions, flip-flop excitation tables (JK/T/D), and keep pin diagrams of 7400/7402/7483 ICs handy.',
        author: 'Karthik Nair · ECE Senior',
        likes: 57,
        liked: false,
        createdAt: '2026-12-14',
        replies: [],
      },
      {
        id: 305,
        isGuide: false,
        branch: 'ISE',
        location: 'Hostel',
        question: 'Late-night quiet study rooms near Yelahanka hostel blocks?',
        answer:
          'The 2nd floor reading wing stays open until 10:30 PM during IA weeks, and BSN seminar lounge has power sockets for group prep.',
        author: 'Arjun Nair · ISE',
        likes: 34,
        liked: false,
        createdAt: '2026-12-22',
        replies: [],
      },
    ],
    newsItems: [
      {
        id: 801,
        category: 'AICTE Points',
        branch: 'ALL',
        title: 'Rural Digital Literacy & School Outreach Drive',
        description:
          'Teach basic computer & internet safety skills at Yelahanka government schools over two Saturdays.',
        date: 'Thu, 24 Dec · 8:30 AM',
        isoDate: '2026-12-24',
        venue: 'Assemble at Main Gate',
        badge: '+20 AICTE Pts',
        organizer: 'BMSIT&M NSS Unit',
      },
      {
        id: 802,
        category: 'AICTE Points',
        branch: 'CSE',
        title: 'Zero-Waste Campus & Surplus Food Audit Volunteer Program',
        description:
          'Coordinate canteen surplus tracking and sustainability awareness across hostel & academic blocks.',
        date: 'Mon, 28 Dec · 2:00 PM',
        isoDate: '2026-12-28',
        venue: 'BSN Block Seminar Hall',
        badge: '+15 AICTE Pts',
        organizer: 'Eco & Sustainability Cell',
      },
      {
        id: 803,
        category: 'Main College Events',
        branch: 'ALL',
        title: 'Kalarava 2026 — Annual Inter-Collegiate Cultural Fest',
        description:
          '3 days of battle of bands, fashion walk, theatre, coding sprints, and fine arts. Event coordinators also earn AICTE activity credits.',
        date: 'Thu, 10 Dec · 10:00 AM',
        isoDate: '2026-12-10',
        venue: 'Open Air Amphitheatre',
        badge: 'Flagship Fest · +15 Pts',
        organizer: 'BMSIT&M Cultural Committee',
      },
      {
        id: 804,
        category: 'Main College Events',
        branch: 'ALL',
        title: 'VTU Odd Semester IA-2 & Lab Internal Schedule Released',
        description:
          'All 3rd, 5th, and 7th sem students must verify hall tickets and lab batch timings on the VTU SEEL portal.',
        date: 'Mon, 21 Dec · 9:00 AM',
        isoDate: '2026-12-21',
        venue: 'All Academic Blocks',
        badge: 'Official Circular',
        organizer: 'Dean Academics · BMSIT&M',
      },
      {
        id: 805,
        category: 'Club Events',
        branch: 'CSE',
        title: 'OS Code Club — Open-Source Git & Linux InstallFest',
        description:
          'Hands-on session on contributing to open-source repositories, Docker basics, and winter hackathon team formation.',
        date: 'Fri, 25 Dec · 4:15 PM',
        isoDate: '2026-12-25',
        venue: 'CSE Lab Block · Lab 3',
        badge: 'Free Entry + Swag',
        organizer: 'OS Code Club BMSIT',
      },
      {
        id: 806,
        category: 'Club Events',
        branch: 'ECE',
        title: 'IEEE Student Branch — Edge AI & Embedded Robotics Workshop',
        description:
          'Build real-time object detection on ESP32-CAM modules with live hardware kits provided by the club.',
        date: 'Wed, 30 Dec · 3:30 PM',
        isoDate: '2026-12-30',
        venue: 'ECE Innovation Lab',
        badge: '+10 AICTE Pts',
        organizer: 'IEEE BMSIT&M',
      },
    ],
    pendingItems: [
      {
        id: 401,
        kind: 'Session',
        title: '1:1 DSA Mock Session',
        sub: 'With Rohan Kulkarni · 5:30 PM',
        status: 'Pending',
      },
      {
        id: 402,
        kind: 'Return Item',
        title: 'Return Casio fx-991EX Calc',
        sub: 'Borrowed from Adithya S · Due Today',
        status: 'To Return',
      },
      {
        id: 403,
        kind: 'Receive Item',
        title: 'Receive Arduino Sensor Kit',
        sub: 'Rented from Karthik N · Lab Block',
        status: 'To Receive',
      },
    ],
    notifications: [
      {
        id: 601,
        text: 'Kalarava 2026 volunteer registrations are open (+15 AICTE Pts)',
        time: '5m ago',
      },
      {
        id: 602,
        text: "Ananya Deshmukh answered your question on '3rd-sem Societal Project stack'",
        time: '18m ago',
      },
    ],
    reminders: [
      {
        id: 701,
        title: '1:1 DSA Mock Session',
        date: '5:30 PM · Rohan K. (CSE)',
        isoDate: '2026-12-23',
        dotColor: 'coral',
      },
      {
        id: 702,
        title: 'IoT Lab 4 Study Group',
        date: '3:00 PM · Lab Block 302',
        isoDate: '2026-12-23',
        dotColor: 'mint',
      },
      {
        id: 703,
        title: 'Return Drafter Kit',
        date: '11:00 AM · Main Block',
        isoDate: '2026-12-03',
        dotColor: 'coral',
      },
      {
        id: 704,
        title: 'OS Notes Submission',
        date: '2:00 PM · Library Counter',
        isoDate: '2026-12-04',
        dotColor: 'amber',
      },
      {
        id: 705,
        title: 'DBMS Revision Circle',
        date: '4:00 PM · CSE Seminar Hall',
        isoDate: '2026-12-07',
        dotColor: 'coral',
      },
      {
        id: 706,
        title: 'Kalarava 2026 Kickoff',
        date: '10:00 AM · Amphitheatre',
        isoDate: '2026-12-10',
        dotColor: 'mint',
      },
      {
        id: 707,
        title: 'AICTE Eco Audit Briefing',
        date: '3:30 PM · BSN Block',
        isoDate: '2026-12-10',
        dotColor: 'amber',
      },
      {
        id: 708,
        title: 'COA Mentor Check-in',
        date: '5:00 PM · Ananya D. (AIML)',
        isoDate: '2026-12-18',
        dotColor: 'amber',
      },
      {
        id: 709,
        title: 'IA-2 Hall Ticket Check',
        date: '9:00 AM · VTU Portal',
        isoDate: '2026-12-21',
        dotColor: 'amber',
      },
      {
        id: 710,
        title: 'Placement Prep DSA Workshop',
        date: '6:00 PM · Rohan K. (CSE)',
        isoDate: '2026-12-24',
        dotColor: 'coral',
      },
      {
        id: 711,
        title: 'Rural Digital Literacy Drive',
        date: '8:30 AM · Main Gate',
        isoDate: '2026-12-24',
        dotColor: 'mint',
      },
      {
        id: 712,
        title: 'OS Code Club InstallFest',
        date: '4:15 PM · CSE Lab 3',
        isoDate: '2026-12-25',
        dotColor: 'mint',
      },
      {
        id: 713,
        title: 'Zero-Waste Food Audit',
        date: '2:00 PM · BSN Hall',
        isoDate: '2026-12-28',
        dotColor: 'coral',
      },
      {
        id: 714,
        title: 'IEEE Edge AI Workshop',
        date: '3:30 PM · ECE Innovation Lab',
        isoDate: '2026-12-30',
        dotColor: 'mint',
      },
      {
        id: 715,
        title: 'Year-End Wiki Guide Review',
        date: '11:30 AM · Central Library',
        isoDate: '2026-12-31',
        dotColor: 'amber',
      },
    ],
    alumni: [
      {
        id: 901,
        name: 'Priya Menon',
        email: 'priya.menon@bmsit.in',
        initials: 'PM',
        branch: 'CSE',
        graduationYear: '2023',
        company: 'Microsoft',
        jobTitle: 'Software Engineer II',
        workLocation: 'Bengaluru',
        bio: 'Working on cloud backend services. Happy to review resumes, share referral tips, and talk distributed systems.',
        skills: ['Cloud', 'C# / Go', 'Interview Prep'],
        verified: true,
      },
      {
        id: 902,
        name: 'Siddharth Rao',
        email: 'siddharth.rao@bmsit.in',
        initials: 'SR',
        branch: 'ISE',
        graduationYear: '2022',
        company: 'Razorpay',
        jobTitle: 'Senior Backend Engineer',
        workLocation: 'Bengaluru',
        bio: 'Building payments infrastructure & developer APIs. Ping me for fintech internship advice or mock interviews.',
        skills: ['Node.js', 'PostgreSQL', 'System Design'],
        verified: true,
      },
      {
        id: 903,
        name: 'Kavya Hegde',
        email: 'kavya.hegde@bmsit.in',
        initials: 'KH',
        branch: 'ECE',
        graduationYear: '2024',
        company: 'Qualcomm',
        jobTitle: 'Embedded Systems Engineer',
        workLocation: 'Hyderabad',
        bio: 'Focused on firmware and edge AI hardware. Reach out for VLSI/embedded career paths and off-campus prep.',
        skills: ['Embedded C', 'RTOS', 'VLSI'],
        verified: true,
      },
      {
        id: 904,
        name: 'Aditya Deshpande',
        email: 'aditya.d@bmsit.in',
        initials: 'AD',
        branch: 'CSE',
        graduationYear: '2021',
        company: 'Google',
        jobTitle: 'Software Engineer (Search)',
        workLocation: 'Bengaluru',
        bio: 'Happy to guide BMSIT students on competitive programming, open-source contributions, and interview readiness.',
        skills: ['C++', 'Algorithms', 'Distributed Systems'],
        verified: true,
      },
      {
        id: 905,
        name: 'Neha Verma',
        email: 'neha.verma@bmsit.in',
        initials: 'NV',
        branch: 'AIML',
        graduationYear: '2023',
        company: 'Atlassian',
        jobTitle: 'ML Platform Engineer',
        workLocation: 'Remote · India',
        bio: 'Building internal ML tooling and evaluation pipelines. Ask me about transitioning from coursework to production ML.',
        skills: ['Python', 'MLOps', 'LLMs'],
        verified: true,
      },
      {
        id: 906,
        name: 'Ritesh Kumar',
        email: 'ritesh.k@bmsit.in',
        initials: 'RK',
        branch: 'ECE',
        graduationYear: '2022',
        company: 'Bosch',
        jobTitle: 'Automotive IoT Engineer',
        workLocation: 'Bengaluru',
        bio: 'Working on connected vehicle telemetry. Reach out for core engineering internships and hardware portfolios.',
        skills: ['CAN Bus', 'ESP32', 'Embedded Linux'],
        verified: true,
      },
    ],
    alumniChats: {
      901: [
        {
          id: 9101,
          senderName: 'Priya Menon',
          senderRole: 'alumni',
          senderEmail: 'priya.menon@bmsit.in',
          text: 'Hi everyone! Feel free to message here with questions about summer internships, DSA prep, or referrals at Microsoft.',
          createdAt: '2026-12-22 18:10',
        },
        {
          id: 9104,
          senderName: 'Sachi Shetty',
          senderRole: 'student',
          senderEmail: '1td25cs253@bmsit.in',
          text: 'Hi Priya! What projects stood out most when you applied for your SDE internship?',
          createdAt: '2026-12-22 19:02',
        },
        {
          id: 9105,
          senderName: 'Priya Menon',
          senderRole: 'alumni',
          senderEmail: 'priya.menon@bmsit.in',
          text: 'Clean end-to-end projects with real APIs, README docs, and solid DSA fundamentals matter the most!',
          createdAt: '2026-12-22 19:15',
        },
      ],
      902: [
        {
          id: 9102,
          senderName: 'Siddharth Rao',
          senderRole: 'alumni',
          senderEmail: 'siddharth.rao@bmsit.in',
          text: 'Welcome! Happy to share backend roadmap tips and review GitHub projects before placement season.',
          createdAt: '2026-12-22 20:05',
        },
      ],
      903: [
        {
          id: 9103,
          senderName: 'Kavya Hegde',
          senderRole: 'alumni',
          senderEmail: 'kavya.hegde@bmsit.in',
          text: 'Hey BMSIT juniors! Ask anything about core ECE placements, embedded firmware roles, or GATE prep.',
          createdAt: '2026-12-23 09:15',
        },
      ],
      904: [
        {
          id: 9106,
          senderName: 'Aditya Deshpande',
          senderRole: 'alumni',
          senderEmail: 'aditya.d@bmsit.in',
          text: 'Drop your LeetCode/Codeforces prep questions here—glad to help anyone targeting product companies.',
          createdAt: '2026-12-22 21:40',
        },
      ],
      905: [
        {
          id: 9107,
          senderName: 'Neha Verma',
          senderRole: 'alumni',
          senderEmail: 'neha.verma@bmsit.in',
          text: 'Hi AIML folks! Feel free to share your mini-project ideas for quick architecture feedback.',
          createdAt: '2026-12-23 08:30',
        },
      ],
      906: [
        {
          id: 9108,
          senderName: 'Ritesh Kumar',
          senderRole: 'alumni',
          senderEmail: 'ritesh.k@bmsit.in',
          text: 'Bosch Bengaluru opens summer embedded roles in January—happy to guide you on preparing a strong hardware CV.',
          createdAt: '2026-12-23 10:05',
        },
      ],
    },
    alumniPosts: [
      {
        id: 9201,
        type: 'Job / Referral',
        title: 'Software Engineering Intern — Summer 2027 Cohort',
        company: 'Microsoft · Bengaluru',
        dateOrDeadline: 'Apply by 15 Jan 2027',
        description:
          'Open to 2027 & 2028 CS/ISE/AIML graduates. Strong DSA and project portfolio preferred. Message Priya in chat for resume review before applying.',
        link: 'https://careers.microsoft.com',
        authorName: 'Priya Menon',
        authorCompany: 'Microsoft',
        authorEmail: 'priya.menon@bmsit.in',
        createdAt: '2026-12-22',
      },
      {
        id: 9202,
        type: 'Tech Event',
        title: 'Bengaluru Backend & Distributed Systems Meetup',
        company: 'Hosted by Alumni @ Razorpay',
        dateOrDeadline: 'Sat, 09 Jan 2027 · 10:30 AM',
        description:
          'Free student passes available for BMSIT&M students. Talks on scaling APIs, database indexing, and live Q&A with engineering leads.',
        authorName: 'Siddharth Rao',
        authorCompany: 'Razorpay',
        authorEmail: 'siddharth.rao@bmsit.in',
        createdAt: '2026-12-21',
      },
      {
        id: 9203,
        type: 'Job / Referral',
        title: 'Embedded Firmware Engineer (New Grad 2026/27)',
        company: 'Qualcomm · Hyderabad',
        dateOrDeadline: 'Rolling Applications',
        description:
          'Looking for ECE/CSE students comfortable with C, microcontrollers, and Linux fundamentals.',
        authorName: 'Kavya Hegde',
        authorCompany: 'Qualcomm',
        authorEmail: 'kavya.hegde@bmsit.in',
        createdAt: '2026-12-20',
      },
      {
        id: 9204,
        type: 'Tech Event',
        title: 'MLOps & Production AI Career AMA Session',
        company: 'Atlassian Alumni Circle (Online)',
        dateOrDeadline: 'Sun, 17 Jan 2027 · 6:00 PM',
        description:
          'Live Q&A covering MLOps internships, deploying FastAPI/Python pipelines, and building standout AI resumes.',
        authorName: 'Neha Verma',
        authorCompany: 'Atlassian',
        authorEmail: 'neha.verma@bmsit.in',
        createdAt: '2026-12-23',
      },
      {
        id: 9205,
        type: 'Job / Referral',
        title: 'Automotive IoT & Embedded Linux Intern',
        company: 'Bosch Global Software · Bengaluru',
        dateOrDeadline: 'Apply by 25 Jan 2027',
        description:
          '6-month paid internship for 3rd/4th year ECE & CSE students interested in ESP32, CAN protocol, and Linux drivers.',
        authorName: 'Ritesh Kumar',
        authorCompany: 'Bosch',
        authorEmail: 'ritesh.k@bmsit.in',
        createdAt: '2026-12-23',
      },
    ],
  };
}

function loadDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  // Backfill auth & alumni collections for existing db.json files
  const seed = createSeedData();
  if (!Array.isArray(parsed.users)) parsed.users = parsed.user ? [parsed.user] : [];
  if (!Array.isArray(parsed.pendingOtps)) parsed.pendingOtps = [];
  if (!Array.isArray(parsed.sessions)) parsed.sessions = [];
  if (!Array.isArray(parsed.alumni)) parsed.alumni = seed.alumni;
  if (!parsed.alumniChats || typeof parsed.alumniChats !== 'object') {
    parsed.alumniChats = seed.alumniChats;
  }
  if (!Array.isArray(parsed.alumniPosts)) parsed.alumniPosts = seed.alumniPosts;
  return parsed;
}

function getAuthenticatedUser(req) {
  const token = extractBearerToken(req);
  if (!token) return null;
  const tokenHash = sha256(token);
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) return null;
  return db.users.find((u) => u.email === session.email) || db.user || null;
}

function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

const db = loadDb();

const app = express();
app.use(cors());
app.use(express.json());

// Health & config
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'campusphere-backend',
    allowedEmailDomains: ALLOWED_EMAIL_DOMAINS,
    smtpEnabled: Boolean(getSmtpConfig()),
    timestamp: new Date().toISOString(),
  });
});

// Full bootstrap payload for the frontend (never leaks OTP hashes or session tokens)
app.get('/api/bootstrap', (req, res) => {
  const { pendingOtps: _otps, sessions: _sessions, users: _users, ...publicData } = db;
  const sessionUser = getAuthenticatedUser(req);
  res.json({
    ...publicData,
    authenticated: Boolean(sessionUser),
    smtpEnabled: Boolean(getSmtpConfig()),
    user: sessionUser || db.user,
    allowedEmailDomains: ALLOWED_EMAIL_DOMAINS,
  });
});

// Reset to seed (useful for testing)
app.post('/api/reset', (_req, res) => {
  const seed = createSeedData();
  Object.keys(db).forEach((k) => delete db[k]);
  Object.assign(db, seed);
  saveDb(db);
  const { pendingOtps: _otps, sessions: _sessions, users: _users, ...publicData } = db;
  res.json(publicData);
});

// Step 1: Request 6-digit email verification code (OTP) — works for both Student & Alumni login
app.post('/api/auth/request-otp', async (req, res) => {
  const {
    mode = 'signup',
    role = 'student',
    name,
    usn,
    branchLabel,
    branch,
    email,
    company,
    jobTitle,
    graduationYear,
    workLocation,
    bio,
    skills,
  } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const isAlumni = role === 'alumni';

  if (!cleanEmail) {
    return res.status(400).json({ error: 'Institutional email is required.' });
  }
  if (!isAllowedEmail(cleanEmail)) {
    return res.status(403).json({
      error: `Not applicable — only ${formatAllowedDomains()} institutional email IDs are permitted.`,
    });
  }

  const existingUser = db.users.find((u) => u.email === cleanEmail);
  const existingAlumni = db.alumni.find((a) => a.email === cleanEmail);

  if (mode === 'login') {
    if (isAlumni && !existingAlumni) {
      return res.status(404).json({
        error: 'No verified alumni account found for this email. Switch to "Register Alumni" to add your work details.',
      });
    }
    if (!isAlumni && !existingUser) {
      return res.status(404).json({
        error: 'No verified account found for this email yet. Switch to "New / Verify USN" to register.',
      });
    }
  }

  if (mode !== 'login') {
    if (isAlumni && existingAlumni) {
      return res.status(409).json({
        code: 'ACCOUNT_EXISTS',
        error: 'This alumni email is already registered. Switched you to Sign In.',
      });
    }
    if (!isAlumni && existingUser) {
      return res.status(409).json({
        code: 'ACCOUNT_EXISTS',
        error: 'This student email is already registered. Switched you to Sign In.',
      });
    }
    if (isAlumni) {
      if (
        !String(name || '').trim() ||
        !String(company || '').trim() ||
        !String(jobTitle || '').trim() ||
        !String(graduationYear || '').trim()
      ) {
        return res.status(400).json({
          error: 'Name, current company, job title, and graduation year are required for alumni registration.',
        });
      }
    } else if (!String(name || '').trim() || !String(usn || '').trim()) {
      return res.status(400).json({
        error: 'Full name and VTU USN are required for verification.',
      });
    }
  }

  const code = generateOtpCode();
  const expiresAt = Date.now() + OTP_EXPIRY_MS;

  const cleanName =
    mode === 'login' && (isAlumni ? existingAlumni : existingUser)
      ? (isAlumni ? existingAlumni : existingUser).name
      : String(name || '').trim();

  const profile = isAlumni
    ? {
        role: 'alumni',
        name: cleanName,
        usn:
          mode === 'login' && existingAlumni
            ? `ALUMNI-${existingAlumni.graduationYear}`
            : `ALUMNI-${String(graduationYear || '').trim()}`,
        branch:
          mode === 'login' && existingAlumni
            ? existingAlumni.branch
            : String(branch || 'CSE'),
        branchLabel:
          mode === 'login' && existingAlumni
            ? `${existingAlumni.branch} · ${existingAlumni.graduationYear} Batch`
            : `${String(branch || 'CSE')} · ${String(graduationYear || '').trim()} Batch`,
        company:
          mode === 'login' && existingAlumni
            ? existingAlumni.company
            : String(company || '').trim(),
        jobTitle:
          mode === 'login' && existingAlumni
            ? existingAlumni.jobTitle
            : String(jobTitle || '').trim(),
        graduationYear:
          mode === 'login' && existingAlumni
            ? existingAlumni.graduationYear
            : String(graduationYear || '').trim(),
        workLocation:
          mode === 'login' && existingAlumni
            ? existingAlumni.workLocation
            : String(workLocation || 'Bengaluru').trim(),
        bio:
          mode === 'login' && existingAlumni
            ? existingAlumni.bio
            : String(bio || '').trim(),
        skills:
          mode === 'login' && existingAlumni
            ? existingAlumni.skills
            : Array.isArray(skills)
              ? skills.filter(Boolean)
              : String(skills || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
      }
    : {
        role: 'student',
        name: cleanName,
        usn:
          mode === 'login' && existingUser
            ? existingUser.usn
            : String(usn || '').trim().toUpperCase(),
        branchLabel:
          mode === 'login' && existingUser
            ? existingUser.branchLabel
            : String(branchLabel || db.user.branchLabel),
      };

  // Replace any previous pending OTP for this email
  db.pendingOtps = db.pendingOtps.filter(
    (entry) => entry.email !== cleanEmail && entry.expiresAt > Date.now()
  );
  db.pendingOtps.push({
    email: cleanEmail,
    codeHash: sha256(code),
    expiresAt,
    attempts: 0,
    profile,
  });
  saveDb(db);

  const smtp = getSmtpConfig();
  if (smtp) {
    try {
      await sendOtpEmail({ to: cleanEmail, code, name: cleanName });
      console.log(`[SMTP] Verification email sent to ${cleanEmail}`);
      return res.json({
        ok: true,
        email: cleanEmail,
        expiresInSeconds: Math.floor(OTP_EXPIRY_MS / 1000),
        deliveryMode: 'smtp',
      });
    } catch (mailErr) {
      // Remove pending OTP if email delivery failed
      db.pendingOtps = db.pendingOtps.filter((e) => e.email !== cleanEmail);
      saveDb(db);
      console.error('[SMTP ERROR]', mailErr);
      return res.status(502).json({
        error: `Failed to send email via SMTP (${mailErr.message || 'check SMTP_HOST/USER/PASS in .env'}).`,
      });
    }
  }

  console.log(
    `[DEV OTP - SMTP NOT CONFIGURED] Code for ${cleanEmail}: ${code} (add SMTP_* in .env to email real codes)`
  );

  return res.json({
    ok: true,
    email: cleanEmail,
    expiresInSeconds: Math.floor(OTP_EXPIRY_MS / 1000),
    deliveryMode: 'dev-preview',
    devPreviewCode: code,
  });
});

// Step 2: Verify 6-digit OTP and issue persistent session token
app.post('/api/auth/verify-otp', (req, res) => {
  const { email, code } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanCode = String(code || '').trim();

  if (!cleanEmail || !/^\d{6}$/.test(cleanCode)) {
    return res.status(400).json({ error: 'Enter the 6-digit numeric verification code.' });
  }

  const record = db.pendingOtps.find((entry) => entry.email === cleanEmail);
  if (!record) {
    return res.status(400).json({
      error: 'No active code found for this email. Request a new verification code.',
    });
  }
  if (Date.now() > record.expiresAt) {
    db.pendingOtps = db.pendingOtps.filter((e) => e.email !== cleanEmail);
    saveDb(db);
    return res.status(400).json({ error: 'Verification code expired. Please request a new one.' });
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    db.pendingOtps = db.pendingOtps.filter((e) => e.email !== cleanEmail);
    saveDb(db);
    return res.status(429).json({ error: 'Too many invalid attempts. Request a new code.' });
  }

  if (sha256(cleanCode) !== record.codeHash) {
    record.attempts += 1;
    saveDb(db);
    const remaining = Math.max(0, OTP_MAX_ATTEMPTS - record.attempts);
    return res.status(401).json({
      error: `Incorrect verification code. ${remaining} attempt(s) remaining.`,
    });
  }

  // Consume OTP
  db.pendingOtps = db.pendingOtps.filter((e) => e.email !== cleanEmail);

  // Upsert verified user record (supports both Student and Alumni)
  const existingIdx = db.users.findIndex((u) => u.email === cleanEmail);
  const profile = record.profile;
  const isAlumni = profile.role === 'alumni';
  const baseUser = existingIdx >= 0 ? db.users[existingIdx] : null;

  const userObj = {
    name: profile.name,
    usn: profile.usn,
    branchLabel: profile.branchLabel,
    branch: profile.branch || inferBranch(profile.branchLabel),
    email: cleanEmail,
    initials: getInitials(profile.name),
    role: isAlumni ? 'alumni' : 'student',
    ...(isAlumni
      ? {
          company: profile.company,
          jobTitle: profile.jobTitle,
          graduationYear: profile.graduationYear,
          workLocation: profile.workLocation,
        }
      : {}),
    verifiedAt: new Date().toISOString(),
    aictePointsEarned: baseUser?.aictePointsEarned ?? 0,
    sessionsAttended: baseUser?.sessionsAttended ?? 0,
    wikiContributions: baseUser?.wikiContributions ?? 0,
    wikiGuidesCreated: baseUser?.wikiGuidesCreated ?? 0,
  };

  if (existingIdx >= 0) {
    db.users[existingIdx] = userObj;
  } else {
    db.users.push(userObj);
  }
  db.user = userObj;

  // Sync Alumni directory when an alumnus registers/logs in
  let alumniProfile = null;
  if (isAlumni) {
    const aIdx = db.alumni.findIndex((a) => a.email === cleanEmail);
    alumniProfile = {
      id: aIdx >= 0 ? db.alumni[aIdx].id : Date.now(),
      name: profile.name,
      email: cleanEmail,
      initials: getInitials(profile.name),
      branch: profile.branch || 'CSE',
      graduationYear: profile.graduationYear,
      company: profile.company,
      jobTitle: profile.jobTitle,
      workLocation: profile.workLocation || 'Bengaluru',
      bio:
        profile.bio ||
        `BMSIT&M ${profile.graduationYear} alumnus working at ${profile.company}.`,
      skills:
        Array.isArray(profile.skills) && profile.skills.length > 0
          ? profile.skills
          : ['Career Guidance', profile.branch || 'Tech'],
      verified: true,
    };
    if (aIdx >= 0) {
      db.alumni[aIdx] = alumniProfile;
    } else {
      db.alumni.unshift(alumniProfile);
      db.alumniChats[String(alumniProfile.id)] = [
        {
          id: Date.now() + 2,
          senderName: alumniProfile.name,
          senderRole: 'alumni',
          senderEmail: alumniProfile.email,
          text: `Hi BMSIT&M! I'm working as ${alumniProfile.jobTitle} at ${alumniProfile.company}. Feel free to message me here!`,
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
      ];
    }
  }

  // Create persistent bearer session token (store only SHA-256 hash)
  const token = generateSessionToken();
  db.sessions.push({
    tokenHash: sha256(token),
    email: cleanEmail,
    createdAt: new Date().toISOString(),
  });
  saveDb(db);

  return res.json({ token, user: userObj, ...(alumniProfile ? { alumniProfile } : {}) });
});

// Check current session token
app.get('/api/auth/me', (req, res) => {
  const sessionUser = getAuthenticatedUser(req);
  if (!sessionUser) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }
  return res.json({ user: sessionUser });
});

// Logout & revoke session token
app.post('/api/auth/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) {
    const tokenHash = sha256(token);
    db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
    saveDb(db);
  }
  return res.json({ ok: true });
});

// Legacy direct verify endpoint kept for compatibility (also enforces ALLOWED_EMAIL_DOMAINS)
app.post('/api/auth/verify', (req, res) => {
  const { name, usn, branchLabel, email } = req.body || {};
  if (!name || !usn || !email) {
    return res.status(400).json({ error: 'Name, USN, and email are required.' });
  }
  if (!isAllowedEmail(email)) {
    return res.status(403).json({
      error: `Not applicable — only ${formatAllowedDomains()} institutional email IDs are permitted.`,
    });
  }
  const cleanName = String(name).trim();
  const cleanBranchLabel = String(branchLabel || db.user.branchLabel);
  db.user = {
    ...db.user,
    name: cleanName,
    usn: String(usn).trim().toUpperCase(),
    branchLabel: cleanBranchLabel,
    branch: inferBranch(cleanBranchLabel),
    email: String(email).trim().toLowerCase(),
    initials: getInitials(cleanName),
  };
  saveDb(db);
  return res.json({ user: db.user });
});

// Mentors & bookings
app.post('/api/bookings', (req, res) => {
  const { mentorId, topic, date, time } = req.body || {};
  const mentor = db.mentors.find((m) => m.id === Number(mentorId));
  if (!mentor || !topic) {
    return res.status(400).json({ error: 'Mentor and topic are required.' });
  }
  const id = Date.now();
  const pendingItem = {
    id,
    kind: 'Session',
    title: String(topic).trim(),
    sub: `Mentor: ${mentor.name} · ${date} ${time}`,
    status: 'Pending',
  };
  const reminder = {
    id: id + 1,
    title: `1:1 Session: ${String(topic).trim()}`,
    date: `${time} · ${mentor.name} (${mentor.branch})`,
    isoDate: date || '2026-12-23',
    dotColor: 'mint',
  };
  db.pendingItems.unshift(pendingItem);
  db.reminders.unshift(reminder);
  saveDb(db);
  res.status(201).json({ pendingItem, reminder });
});

app.post('/api/mentors/:id/rate', (req, res) => {
  const mentor = db.mentors.find((m) => m.id === Number(req.params.id));
  if (!mentor) return res.status(404).json({ error: 'Mentor not found.' });
  mentor.sessions += 1;
  saveDb(db);
  res.json({ mentor });
});

// Group sessions
app.post('/api/groups', (req, res) => {
  const { title, date } = req.body || {};
  if (!title || !date) {
    return res.status(400).json({ error: 'Title and date are required.' });
  }
  const group = {
    id: Date.now(),
    title: String(title).trim(),
    mentor: `${db.user.name} (${db.user.branch})`,
    branch: db.user.branch,
    date: String(date).trim(),
    isoDate: '2026-12-23',
    seatsFilled: 1,
    seatsTotal: 10,
    joined: true,
  };
  db.groupSessions.unshift(group);
  db.mentorPoints += 15;
  db.mentorSessionsCount += 1;
  const reminder = {
    id: Date.now() + 1,
    title: group.title,
    date: group.date,
    isoDate: group.isoDate,
    dotColor: 'mint',
  };
  db.reminders.unshift(reminder);
  saveDb(db);
  res.status(201).json({
    group,
    reminder,
    mentorPoints: db.mentorPoints,
    mentorSessionsCount: db.mentorSessionsCount,
  });
});

app.post('/api/groups/:id/join', (req, res) => {
  const group = db.groupSessions.find((g) => g.id === Number(req.params.id));
  if (!group) return res.status(404).json({ error: 'Group session not found.' });
  if (group.joined) return res.json({ group });
  group.joined = true;
  group.seatsFilled = Math.min(group.seatsTotal, group.seatsFilled + 1);
  const reminder = {
    id: Date.now(),
    title: group.title,
    date: group.date,
    isoDate: group.isoDate || '2026-12-23',
    dotColor: 'mint',
  };
  db.reminders.unshift(reminder);
  saveDb(db);
  res.json({ group, reminder });
});

// Resources
app.post('/api/resources', (req, res) => {
  const { title, mode, branch, terms } = req.body || {};
  if (!title || !mode || !terms) {
    return res.status(400).json({ error: 'Title, mode, and terms are required.' });
  }
  const resource = {
    id: Date.now(),
    title: String(title).trim(),
    category: 'Student Listed',
    mode,
    owner: `${db.user.name} (${db.user.usn})`,
    branch: branch || db.user.branch,
    status: 'Available',
    deposit: String(terms).trim(),
  };
  db.resources.unshift(resource);
  saveDb(db);
  res.status(201).json({ resource });
});

app.post('/api/resources/:id/claim', (req, res) => {
  const resource = db.resources.find((r) => r.id === Number(req.params.id));
  if (!resource) return res.status(404).json({ error: 'Resource not found.' });
  if (resource.status !== 'Available') return res.json({ resource });
  resource.status = 'Requested';
  const pendingItem = {
    id: Date.now(),
    kind: `${resource.mode} Item`,
    title: resource.title,
    sub: `From ${resource.owner} (${resource.deposit})`,
    status: 'To Receive',
  };
  db.pendingItems.unshift(pendingItem);
  saveDb(db);
  res.json({ resource, pendingItem });
});

// Student needs
app.post('/api/needs', (req, res) => {
  const { item, neededBy } = req.body || {};
  if (!item || !neededBy) {
    return res.status(400).json({ error: 'Item and timeline are required.' });
  }
  const need = {
    id: Date.now(),
    item: String(item).trim(),
    requester: `${db.user.name} · ${db.user.usn}`,
    neededBy: String(neededBy).trim(),
    fulfilled: false,
  };
  db.studentNeeds.unshift(need);
  saveDb(db);
  res.status(201).json({ need });
});

app.post('/api/needs/:id/fulfill', (req, res) => {
  const need = db.studentNeeds.find((n) => n.id === Number(req.params.id));
  if (!need) return res.status(404).json({ error: 'Need not found.' });
  if (need.fulfilled) {
    return res.json({ need, mentorPoints: db.mentorPoints });
  }
  need.fulfilled = true;
  db.mentorPoints += 8; // Points only
  saveDb(db);
  res.json({ need, mentorPoints: db.mentorPoints });
});

// Wiki Q&A with server-side moderation
app.post('/api/wiki', (req, res) => {
  const { question, location, answer } = req.body || {};
  if (!question || !answer) {
    return res.status(400).json({ error: 'Question and details are required.' });
  }
  const qMod = sanitizeAndModerateText(question);
  const aMod = sanitizeAndModerateText(answer);
  const flagged = qMod.flagged || aMod.flagged;

  const post = {
    id: Date.now(),
    isGuide: false,
    branch: db.user.branch,
    location: location || 'Main Block',
    question: qMod.cleanText,
    answer: aMod.cleanText,
    author: `${db.user.name} · ${db.user.usn}`,
    likes: 1,
    liked: true,
    createdAt: new Date().toISOString().slice(0, 10),
    replies: [],
  };
  db.wikiPosts.unshift(post);
  db.user.wikiContributions += 1;
  if (flagged) {
    db.mentorPoints = Math.max(0, db.mentorPoints - MODERATION_PENALTY);
  }
  saveDb(db);
  res.status(201).json({
    post,
    flagged,
    mentorPoints: db.mentorPoints,
    user: db.user,
  });
});

app.post('/api/wiki/:id/like', (req, res) => {
  const post = db.wikiPosts.find((w) => w.id === Number(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  saveDb(db);
  res.json({ post });
});

app.post('/api/wiki/:id/reply', (req, res) => {
  const post = db.wikiPosts.find((w) => w.id === Number(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const { replyText } = req.body || {};
  if (!replyText) {
    return res.status(400).json({ error: 'Reply text is required.' });
  }
  const mod = sanitizeAndModerateText(replyText);
  const firstName = db.user.name.split(' ')[0] || 'Student';
  const reply = {
    id: Date.now(),
    author: `${firstName} (${db.user.usn})`,
    text: mod.cleanText,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  post.replies = post.replies || [];
  post.replies.push(reply);
  db.user.wikiContributions += 1;

  const notification = {
    id: Date.now() + 1,
    text: `New answer posted on "${post.question.slice(0, 42)}..."`,
    time: 'Just now',
  };
  db.notifications.unshift(notification);

  if (mod.flagged) {
    db.mentorPoints = Math.max(0, db.mentorPoints - MODERATION_PENALTY);
  } else {
    db.mentorPoints += 3; // Points only
  }
  saveDb(db);
  res.status(201).json({
    post,
    reply,
    notification,
    flagged: mod.flagged,
    mentorPoints: db.mentorPoints,
    user: db.user,
  });
});

app.post('/api/wiki/:id/promote', (req, res) => {
  const post = db.wikiPosts.find((w) => w.id === Number(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  if (!post.isGuide) {
    post.isGuide = true;
    db.user.wikiGuidesCreated += 1;
    db.mentorPoints += 10; // Points only
    saveDb(db);
  }
  res.json({ post, mentorPoints: db.mentorPoints, user: db.user });
});

// Campus News
app.post('/api/news', (req, res) => {
  const { title, category, badge, date, venue, description } = req.body || {};
  if (!title || !category || !description) {
    return res.status(400).json({ error: 'Title, category, and description are required.' });
  }
  const item = {
    id: Date.now(),
    category,
    branch: 'ALL',
    title: String(title).trim(),
    description: String(description).trim(),
    date: String(date || 'Fri, 25 Dec · 10:00 AM').trim(),
    isoDate: '2026-12-23',
    venue: String(venue || 'Main Block').trim(),
    badge: String(badge || 'Campus Update').trim(),
    organizer: `${db.user.name} · Student Coordinator`,
  };
  const notification = {
    id: Date.now() + 1,
    text: `New ${category} notice: "${item.title}"`,
    time: 'Just now',
  };
  db.newsItems.unshift(item);
  db.notifications.unshift(notification);
  saveDb(db);
  res.status(201).json({ item, notification });
});

// Mentor Rewards (sessions strictly separate from points)
app.post('/api/rewards/log', (req, res) => {
  const { points, countsAsSession } = req.body || {};
  const delta = Number(points) || 0;
  if (delta <= 0) {
    return res.status(400).json({ error: 'Points must be positive.' });
  }
  db.mentorPoints += delta;
  if (countsAsSession) {
    db.mentorSessionsCount += 1;
  }
  saveDb(db);
  res.json({
    mentorPoints: db.mentorPoints,
    mentorSessionsCount: db.mentorSessionsCount,
  });
});

// Pending queue & Reminders
app.delete('/api/pending/:id', (req, res) => {
  const id = Number(req.params.id);
  db.pendingItems = db.pendingItems.filter((p) => p.id !== id);
  saveDb(db);
  res.json({ pendingItems: db.pendingItems });
});

app.post('/api/reminders', (req, res) => {
  const { title, date, isoDate, dotColor } = req.body || {};
  if (!title || !date) {
    return res.status(400).json({ error: 'Title and date are required.' });
  }
  const reminder = {
    id: Date.now(),
    title: String(title).trim(),
    date: String(date).trim(),
    isoDate: isoDate || '2026-12-23',
    dotColor: dotColor || 'amber',
  };
  db.reminders.unshift(reminder);
  saveDb(db);
  res.status(201).json({ reminder });
});

app.delete('/api/reminders/:id', (req, res) => {
  const id = Number(req.params.id);
  db.reminders = db.reminders.filter((r) => r.id !== id);
  saveDb(db);
  res.json({ reminders: db.reminders });
});

// ==================== ALUMNI NETWORK, SEPARATE CHAT & JOBS/TECH EVENTS ====================
app.get('/api/alumni', (_req, res) => {
  res.json({
    alumni: db.alumni,
    alumniChats: db.alumniChats,
    alumniPosts: db.alumniPosts,
  });
});

app.post('/api/alumni/:id/messages', (req, res) => {
  const alumniId = String(req.params.id);
  const target = db.alumni.find((a) => String(a.id) === alumniId);
  if (!target) return res.status(404).json({ error: 'Alumni profile not found.' });

  const { text } = req.body || {};
  const rawText = String(text || '').trim();
  if (!rawText) return res.status(400).json({ error: 'Message cannot be empty.' });

  const mod = sanitizeAndModerateText(rawText);
  const sessionUser = getAuthenticatedUser(req) || db.user;
  const message = {
    id: Date.now(),
    senderName: sessionUser.name,
    senderRole: sessionUser.role === 'alumni' ? 'alumni' : 'student',
    senderEmail: sessionUser.email,
    text: mod.cleanText,
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
  };

  if (!Array.isArray(db.alumniChats[alumniId])) {
    db.alumniChats[alumniId] = [];
  }
  db.alumniChats[alumniId].push(message);
  saveDb(db);
  res.status(201).json({ message, messages: db.alumniChats[alumniId], flagged: mod.flagged });
});

app.post('/api/alumni/posts', (req, res) => {
  const { type, title, company, dateOrDeadline, description, link } = req.body || {};
  if (!title || !company || !description) {
    return res.status(400).json({ error: 'Title, company/host, and description are required.' });
  }
  const sessionUser = getAuthenticatedUser(req) || db.user;
  const post = {
    id: Date.now(),
    type: type === 'Tech Event' ? 'Tech Event' : 'Job / Referral',
    title: String(title).trim(),
    company: String(company).trim(),
    dateOrDeadline: String(dateOrDeadline || 'Open now').trim(),
    description: String(description).trim(),
    ...(link && String(link).trim() ? { link: String(link).trim() } : {}),
    authorName: sessionUser.name,
    authorCompany: sessionUser.company || String(company).trim(),
    authorEmail: sessionUser.email,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  const notification = {
    id: Date.now() + 1,
    text: `Alumni ${post.type}: "${post.title}" (${post.company})`,
    time: 'Just now',
  };
  db.alumniPosts.unshift(post);
  db.notifications.unshift(notification);
  saveDb(db);
  res.status(201).json({ post, notification });
});

app.listen(PORT, () => {
  console.log(`CampuSphere API running on http://localhost:${PORT}`);
  console.log(`Allowed email domains: ${ALLOWED_EMAIL_DOMAINS.join(', ')}`);
  console.log(
    getSmtpConfig()
      ? 'SMTP email delivery: ENABLED'
      : 'SMTP email delivery: NOT CONFIGURED (copy .env.example to .env and add SMTP_USER & SMTP_PASS)'
  );
});
