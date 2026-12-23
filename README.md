# 🎓 CampuSphere – Campus Collaboration & Student Community Platform

**CampuSphere** is a full-stack campus collaboration platform designed to connect students, simplify peer-to-peer interactions, and create a shared digital campus environment.

It provides a centralized platform for mentorship, resource sharing, student discussions, campus updates, event reminders, and reward tracking.

The application is built using **React 19, TypeScript, Tailwind CSS, Node.js, and Express.js**.

---

## 📌 Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [AI/ML Usage](#-aiml-usage)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Authentication System](#-authentication-system)
- [Application Workflow](#-application-workflow)
- [Backend API Endpoints](#-backend-api-endpoints)
- [Database Structure](#-database-structure)
- [Project Structure](#-project-structure)
- [Installation and Setup](#-installation-and-setup)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [Production Build](#-production-build)
- [Security Implementation](#-security-implementation)
- [Testing and Verification](#-testing-and-verification)
- [Future Enhancements](#-future-enhancements)

---

## 🌟 Project Overview

CampusSphere aims to make campus life more organized, collaborative, and accessible.

Students can explore the platform without signing in. Authentication is required only when performing interactive actions such as booking mentorship sessions, listing resources, contributing to discussions, or claiming rewards.

The platform supports institutional email verification using a One-Time Password (OTP) authentication mechanism.

### Main Modules

1. **Mentorship:** Discover mentors, explore their skills, book sessions, and participate in group learning.
2. **Resource Sharing:** Borrow, rent, sell, or donate academic and other student resources.
3. **Student Needs:** Post requests for resources and help fulfill other students' needs.
4. **Campus Wiki:** Share knowledge, ask questions, reply to discussions, and create helpful guides.
5. **Campus News:** Access campus announcements, updates, and important information.
6. **Calendar & Reminders:** Track upcoming events and manage personal reminders.
7. **Rewards & Achievements:** Track mentor sessions, points, and student contributions.
8. **Notifications:** Stay updated about pending actions and platform activities.

---

## ✨ Key Features

### 1. Email-Based Authentication

- Two-step authentication modal.
- Sign In for returning users.
- New User / Verify USN registration.
- Institutional email domain validation.
- Six-digit OTP verification.
- 30-second OTP resend cooldown.
- Ten-minute OTP expiration.
- Maximum five verification attempts.
- Change email functionality.
- Persistent login across browser reloads.
- Server-side session revocation on logout.
- Automatic resumption of queued guest actions after successful verification.

**Allowed email domains by default:**
- `@bmsit.in`
- `@vtu.ac.in`

These can be configured using environment variables.

### 2. Mentorship Module

- Browse available student mentors.
- Explore mentor skills and subjects.
- View mentor ratings and availability.
- Book mentorship sessions.
- Join group learning sessions.
- Rate mentors.
- Track completed mentor sessions and points.

### 3. Resource Sharing

Supports four resource-sharing modes:

- Borrow
- Rent
- Sell
- Donate

Students can list resources, browse available items, and claim resources.

### 4. Student Needs

- Post resource requirements.
- Browse requests from other students.
- Fulfill existing student needs.
- Track fulfillment status.

### 5. Campus Wiki

- Ask academic and campus-related questions.
- Share answers and knowledge.
- Like useful posts.
- Reply to discussions.
- Create guides.
- Promote helpful contributions.
- Filter content based on relevance and branch.

**Top Relevance Ranking:**

Wiki posts use a deterministic weighted scoring algorithm based on:
- Keyword matches.
- Branch relevance.
- Guide status.
- Content recency.
- Log-scaled likes.

### 6. Automatic Content Moderation

The platform implements a rule-based moderation mechanism using predefined word lists and regular expressions.

- Detects listed inappropriate words.
- Censors matching content.
- Applies a five-point deduction when the moderation rule is triggered.

### 7. Campus News & Calendar

- Browse campus news and announcements.
- View an interactive calendar.
- Identify event dates using calendar indicators.
- View dynamically updated event lists.
- Save and manage reminders.
- Track important campus activities.

### 8. Rewards & Analytics

- Track mentor points.
- Track completed mentorship sessions.
- Monitor student contributions.
- View analytics and insights.
- Track pending tasks and completed activities.

### 9. Guest Access

- Browse all major sections without authentication.
- No login requirement for basic exploration.
- Authentication is requested only when an interactive action requires a verified user.
- Previously queued actions automatically resume after verification.

---

## 🤖 AI/ML Usage

**CampuSphere does not currently use any AI, Machine Learning, or Large Language Models.**

The application operates using deterministic algorithms and predefined business logic.

| Functionality | Implementation |
|---|---|
| Wiki Ranking | Weighted relevance scoring |
| Content Moderation | Regex-based word-list filtering |
| Email Verification | Domain validation and SHA-256 hashing |
| OTP Generation | Node.js crypto.randomInt |
| Session Management | Cryptographically generated tokens |
| Authentication | Server-side token verification |

All application decisions are handled by conventional programming logic without external AI API calls or ML inference.

---

## 🛠 Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | UI development |
| TypeScript 5.8 | Type safety |
| Vite 6 | Build tool and development server |
| Tailwind CSS 3.4 | Styling |
| PostCSS | CSS processing |
| Autoprefixer | Browser compatibility |
| Lucide React | Icons |
| Plus Jakarta Sans | Display typography |
| Inter | Body typography |

### Backend

| Technology | Purpose |
|---|---|
| Node.js v22.21.1 | JavaScript runtime |
| Express.js 4 | REST API framework |
| ES Modules | Module system |
| dotenv | Environment configuration |
| cors | Cross-origin resource sharing |
| crypto | OTP and session security |
| fs | File-based data persistence |

### Storage

- JSON-based document storage.
- File location: `server/data/db.json`.
- Persistent data across server restarts.
- Seed data initialization when the database file does not exist.

---

## 🏗 System Architecture

CampuSphere follows a client-server architecture.

```text
              STUDENT / USER
                     |
                     v
          REACT 19 FRONTEND
           TypeScript + Vite
           Tailwind CSS
                     |
                     v
              API REQUESTS
                     |
                     v
             EXPRESS SERVER
                Node.js
                     |
          +----------+----------+
          |          |          |
          v          v          v
       AUTH       BUSINESS    SECURITY
       ROUTES      LOGIC      SERVICES
          |          |          |
          +----------+----------+
                     |
                     v
              JSON DATABASE
              server/data/
                 db.json
```

### Frontend Architecture

- Single Page Application (SPA).
- Centralized application state in `App.tsx`.
- React hooks for state and lifecycle management.
- API communication through `api.ts`.
- Shared TypeScript models in `campus.ts`.
- Sample data fallback through `sampleData.ts`.

### Backend Architecture

The Express backend handles:

- Authentication and session management.
- Mentorship operations.
- Resource sharing.
- Wiki contributions and moderation.
- Campus news and reminders.
- Rewards and pending activities.
- Database persistence.

The Vite development server proxies `/api` requests to the Express backend.

---

## 🔐 Authentication System

CampuSphere uses a two-step institutional email OTP authentication system.

### Step 1: Request OTP

**Endpoint:** `POST /api/auth/request-otp`

1. User enters their institutional email.
2. New users additionally provide their full name, VTU USN, branch, and semester.
3. Backend validates the institutional email domain.
4. A random six-digit OTP is generated using `crypto.randomInt()`.
5. Only the SHA-256 hash of the OTP is stored.
6. OTP expires after ten minutes.
7. Maximum five verification attempts are allowed.

### Step 2: Verify OTP

**Endpoint:** `POST /api/auth/verify-otp`

1. User enters the six-digit OTP.
2. Backend hashes the submitted OTP.
3. The hash is compared with the stored OTP hash.
4. Expired or invalid OTPs are rejected.
5. On successful verification, the user record is created or updated.
6. A cryptographically secure 256-bit session token is generated.
7. Only the SHA-256 hash of the session token is stored on the server.
8. The original session token is returned to the frontend.

### Persistent Sessions

- Session token is stored in browser `localStorage`.
- Storage key: `campusphere_session_token`.
- API requests include the token through the Authorization header.
- Backend validates the session during authenticated requests.
- `/api/bootstrap` restores the authenticated user after reload.
- Sign Out revokes the session server-side and clears the local token.

### Development Email Delivery

SMTP credentials are not configured yet.

During local development:
- OTP is logged in the backend console.
- A clearly labeled **Local Dev Test Code** is displayed in the verification modal.
- A Fill Code button helps test authentication.
- No external email is sent.

SMTP configuration placeholders are available in `.env.example`.

---

## 🔄 Application Workflow

```text
          OPEN CAMPUSPHERE
                  |
                  v
           LOAD BOOTSTRAP
                  |
          +-------+-------+
          |               |
          v               v
      GUEST MODE      VERIFIED USER
          |               |
          v               v
     BROWSE MODULES    USE MODULES
          |               |
          v               |
    PERFORM ACTION         |
          |               |
          v               |
     AUTH REQUIRED?       |
          |               |
          v               |
      OTP MODAL            |
          |               |
          v               |
    REQUEST OTP            |
          |               |
          v               |
     VERIFY OTP             |
          |               |
          v               |
    CREATE SESSION         |
          |               |
          v               |
    RESUME QUEUED ACTION <-+
```

---

## 🔌 Backend API Endpoints

Base URL: `http://localhost:4000`

### System APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/bootstrap` | Load application data and authentication state |
| POST | `/api/reset` | Reset database to seed data |

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/request-otp` | Request email OTP |
| POST | `/api/auth/verify-otp` | Verify OTP and issue session |
| GET | `/api/auth/me` | Get authenticated user |
| POST | `/api/auth/logout` | Revoke active session |

### Mentorship APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Book a mentor session |
| POST | `/api/mentors/:id/rate` | Rate a mentor |
| POST | `/api/groups` | Create group session |
| POST | `/api/groups/:id/join` | Join group session |

### Resource APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/resources` | List a resource |
| POST | `/api/resources/:id/claim` | Claim a resource |
| POST | `/api/needs` | Create a student need |
| POST | `/api/needs/:id/fulfill` | Fulfill a student need |

### Wiki APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/wiki` | Create a wiki post |
| POST | `/api/wiki/:id/like` | Like a wiki post |
| POST | `/api/wiki/:id/reply` | Reply to a post |
| POST | `/api/wiki/:id/promote` | Promote a wiki post |

### News & Calendar APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/news` | Add campus news |
| POST | `/api/reminders` | Create reminder |
| DELETE | `/api/reminders/:id` | Delete reminder |

### Rewards & Tasks APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/rewards/log` | Log reward activity |
| DELETE | `/api/pending/:id` | Remove completed pending item |

---

## 🗄 Database Structure

**Current database:** JSON document store.

**Location:** `server/data/db.json`

The database is automatically initialized using seed data when the file does not exist.

### Collections

| Collection | Description |
|---|---|
| `users[]` | Registered and verified students |
| `pendingOtps[]` | OTP hashes, expiry, attempts, and registration profiles |
| `sessions[]` | Hashed authentication session tokens |
| `mentors[]` | Mentor profiles, skills, ratings, and availability |
| `groupSessions[]` | Group mentorship sessions |
| `resources[]` | Shared resources |
| `studentNeeds[]` | Student resource requests |
| `wikiPosts[]` | Questions, answers, guides, likes, and replies |
| `newsItems[]` | Campus news and announcements |
| `pendingItems[]` | Pending tasks and activities |
| `notifications[]` | User notifications |
| `reminders[]` | Saved reminders |

### Scalar Counters

- `mentorPoints`
- `mentorSessionsCount`
- `mentorRating`

### User Schema

```javascript
{
  name,
  usn,
  branchLabel,
  branch,
  email,
  initials,
  verifiedAt,
  aictePointsEarned,
  sessionsAttended,
  wikiContributions,
  wikiGuidesCreated
}
```

### OTP Schema

```javascript
{
  email,
  codeHash,
  expiresAt,
  attempts,
  profile
}
```

### Session Schema

```javascript
{
  tokenHash,
  email,
  createdAt
}
```

### Data Persistence

- Database file is created automatically.
- Seed data is loaded on first initialization.
- Mutations are persisted using `fs.writeFileSync`.
- Data survives browser reloads and backend restarts.

**Production upgrade path:** The JSON storage layer can be replaced with PostgreSQL (Supabase/Neon), Prisma, Drizzle, or MongoDB while retaining the existing REST API contracts.

---

## 📁 Project Structure

```text
CampuSphere/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── AuthModal.tsx
│   │   └── ...
│   │
│   ├── App.tsx
│   ├── api.ts
│   ├── campus.ts
│   ├── campusHelpers.ts
│   ├── sampleData.ts
│   ├── main.tsx
│   └── ...
│
├── server/
│   ├── index.mjs
│   └── data/
│       └── db.json
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## 🚀 Installation and Setup

### Prerequisites

Install the following:

- Node.js v22 or later.
- npm.
- Git.

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

### 2. Navigate to the Project

```bash
cd CampuSphere
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Example:

```env
ALLOWED_EMAIL_DOMAINS=bmsit.in,vtu.ac.in

# Optional SMTP Configuration
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

SMTP credentials are optional during local development.

### 5. Start the Backend

Open a terminal:

```bash
npm run server
```

Backend runs at:

`http://localhost:4000`

### 6. Start the Frontend

Open another terminal:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

---

## ⚙️ Environment Variables

| Variable | Description |
|---|---|
| `ALLOWED_EMAIL_DOMAINS` | Comma-separated list of permitted institutional domains |
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |
| `SMTP_FROM` | Sender email address |

**Note:** SMTP integration is a planned production enhancement. The current development authentication uses a local test OTP.

---

## ▶️ Running the Application

Start both services in separate terminals.

**Terminal 1 – Backend**

```bash
npm run server
```

**Terminal 2 – Frontend**

```bash
npm run dev
```

Open the application:

`http://localhost:5173`

The frontend communicates with the backend through Vite's `/api` proxy.

If the backend is unavailable, the frontend falls back to `sampleData.ts` and displays a **Demo Fallback** status instead of **API Connected**.

---

## 🏗 Production Build

Run:

```bash
npm run build
```

The build executes:

```bash
tsc -b && vite build
```

This performs TypeScript project compilation followed by the optimized Vite production build.

---

## 🔒 Security Implementation

CampuSphere implements several security mechanisms:

1. **Institutional Domain Validation:** Restricts registration to configured email domains.
2. **Secure OTP Generation:** Uses Node.js `crypto.randomInt()` to generate six-digit OTPs.
3. **Hashed OTP Storage:** Stores SHA-256 hashes instead of plaintext OTPs.
4. **OTP Expiration:** Verification codes expire after ten minutes.
5. **Attempt Limiting:** Limits OTP verification to five attempts.
6. **Secure Session Tokens:** Uses `crypto.randomBytes()` to generate 256-bit session tokens.
7. **Hashed Session Storage:** Stores only SHA-256 session token hashes.
8. **Server-Side Logout:** Revokes sessions on the backend.
9. **Authorization Header:** Uses Bearer token authentication for protected API requests.

**Production security considerations:**
- Use HTTPS.
- Add request rate limiting to authentication endpoints.
- Protect against CSRF and XSS attacks.
- Use secure cookie-based sessions where appropriate.
- Replace synchronous JSON persistence with a transactional database.
- Remove development OTP previews and console logging.
- Configure real SMTP delivery.
- Implement production-grade audit logging and monitoring.

---

## 🧪 Testing and Verification

The following end-to-end authentication scenarios were tested successfully.

| Test Case | Expected Result | Actual Result |
|---|---|---|
| Unapproved email (`x@gmail.com`) | 403 Forbidden | Passed |
| Approved email (`1td25cs253@bmsit.in`) | 200 OTP generated | Passed |
| Invalid OTP (`000000`) | 401 Unauthorized | Passed |
| Valid OTP | 200 session token issued | Passed |
| `/api/auth/me` with valid token | 200 authenticated | Passed |
| `/api/bootstrap` after login | `authenticated: true` | Passed |
| `/api/auth/logout` | 200 logout successful | Passed |
| `/api/auth/me` after logout | 401 Unauthorized | Passed |

### Build Verification

```bash
npm run build
```

**Result:** TypeScript compilation and Vite production build completed successfully with zero errors.

### Database Verification

After testing, the database was reset to the clean seed state:

- 85 points
- 24 sessions

---

## 🔮 Future Enhancements

Potential improvements for future versions include:

- Real institutional email delivery using Nodemailer and SMTP.
- PostgreSQL integration using Supabase or Neon.
- Role-based access control.
- Admin dashboard for managing students and campus content.
- Advanced search and filtering.
- Real-time notifications using WebSockets.
- Improved content moderation.
- Analytics dashboards.
- Profile customization.
- Deployment with production-grade hosting and monitoring.

---

## 👨‍💻 Development Notes

- Frontend and backend are maintained as separate services.
- All API communication is centralized through `api.ts`.
- TypeScript interfaces are maintained in `campus.ts`.
- Sample fallback data is maintained in `sampleData.ts`.
- Wiki relevance logic is implemented in `campusHelpers.ts`.
- Authentication and REST endpoints are implemented in `server/index.mjs`.
- Local database data is stored in `server/data/db.json` and should remain gitignored.

---

## 📜 License

This project is developed as an academic/campus collaboration project.

Add an appropriate open-source license if you intend to distribute the source code publicly.

---

**Built with ❤️ to make campus life more connected, collaborative, and accessible.**

#CampuSphere #React #TypeScript #NodeJS #ExpressJS #CampusCommunity
