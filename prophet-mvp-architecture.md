**\[pro\]phet**

*Predict. Compete. Brag.*

MVP Architecture & Feature Specification

Version 1.0 \| February 2026

Next.js 14 • PostgreSQL • Prisma • Vercel

A Polymarket-inspired prediction market for friends

1\. Executive Summary

\[pro\]phet is a private prediction market platform where friends compete by betting virtual points on real-world outcomes. Inspired by Polymarket, it delivers a fun, competitive experience complete with leaderboards, unlockable achievements, and threaded discussions --- all without real money. Users propose events, admins curate and approve them with clear resolution criteria, and the community bets, debates, and climbs the ranks.

|                   |                                                 |
|-------------------|-------------------------------------------------|
| **Attribute**     | **Detail**                                      |
| App Name          | \[pro\]phet                                     |
| Platform Type     | Private prediction market (virtual currency)    |
| Target Users      | Friend group, open registration via shared link |
| Starting Balance  | 1,000 points per user (lifetime pool)           |
| Event Types       | Binary (Yes/No), Multiple Choice, Numeric Range |
| Event Creation    | Users propose → Admin approves                  |
| Resolution Method | Admin-defined preconditions per event           |
| Theme             | Dark mode only (Polymarket-inspired)            |
| Deployment        | Vercel free tier                                |
| Database          | PostgreSQL (via Prisma ORM)                     |

2\. Core Features Overview

|                |                                                                                   |              |
|----------------|-----------------------------------------------------------------------------------|--------------|
| **Feature**    | **Description**                                                                   | **Priority** |
| Authentication | Email + password with JWT sessions, role-based access (user/admin)                | **P0**       |
| Event System   | Propose, approve, categorize, and resolve prediction markets with preconditions   | **P0**       |
| Betting Engine | Place bets on binary, multiple choice, or numeric range outcomes                  | **P0**       |
| Points Economy | 1,000 starting points, earn via wins, optional coin purchase with rating penalty  | **P0**       |
| Leaderboards   | All-time, monthly, weekly + per-category rankings                                 | **P0**       |
| Admin Panel    | Event approval queue, user management, manual point adjustments, event resolution | **P0**       |
| Achievements   | Streak, High Roller, Underdog, Category Master, Perfect Month badges              | **P1**       |
| Comments       | Threaded replies on events with nested conversations                              | **P1**       |
| Notifications  | In-app bell icon with unread count for bet results, comments, approvals           | **P1**       |
| User Profiles  | Stats, bet history, achievements showcase, accuracy metrics                       | **P1**       |

3\. Tech Stack

|            |                           |                                                             |
|------------|---------------------------|-------------------------------------------------------------|
| **Layer**  | **Technology**            | **Rationale**                                               |
| Framework  | Next.js 14 (App Router)   | Full-stack: SSR pages + API routes in one project           |
| Language   | TypeScript                | Type safety across frontend and backend                     |
| Database   | PostgreSQL                | Robust relational DB, free tier on Neon/Supabase            |
| ORM        | Prisma                    | Type-safe queries, migrations, schema-first design          |
| Auth       | NextAuth.js (Credentials) | Email/password with JWT sessions, easy role management      |
| Styling    | Tailwind CSS              | Utility-first, ideal for dark mode theming                  |
| State      | React Context + SWR       | Lightweight client state + data fetching with caching       |
| Deployment | Vercel                    | Zero-config Next.js hosting, free tier                      |
| DB Hosting | Neon PostgreSQL           | Serverless Postgres, generous free tier, Vercel integration |
| Validation | Zod                       | Runtime schema validation for API inputs                    |

4\. Database Schema

The schema is designed around core entities with supporting junction tables for bets, achievements, comments, and notifications.

4.1 Users

|                 |                   |                                               |
|-----------------|-------------------|-----------------------------------------------|
| **Column**      | **Type**          | **Notes**                                     |
| id              | UUID (PK)         | Primary key                                   |
| email           | VARCHAR(255)      | Unique, used for login                        |
| passwordHash    | VARCHAR(255)      | bcrypt hashed                                 |
| displayName     | VARCHAR(50)       | Public display name                           |
| avatarUrl       | TEXT              | Optional profile image URL                    |
| role            | ENUM(USER, ADMIN) | Default: USER                                 |
| points          | INTEGER           | Current point balance (starts at 1000)        |
| purchasedPoints | INTEGER           | Points bought (tracked separately for rating) |
| createdAt       | TIMESTAMP         | Registration date                             |
| updatedAt       | TIMESTAMP         | Last profile update                           |

4.2 Events (Markets)

|                    |                                                     |                                       |
|--------------------|-----------------------------------------------------|---------------------------------------|
| **Column**         | **Type**                                            | **Notes**                             |
| id                 | UUID (PK)                                           | Primary key                           |
| title              | VARCHAR(255)                                        | Event question/title                  |
| description        | TEXT                                                | Detailed description                  |
| imageUrl           | TEXT                                                | Optional cover image                  |
| categoryId         | UUID (FK)                                           | References Category                   |
| type               | ENUM(BINARY, MULTI, RANGE)                          | Event type                            |
| status             | ENUM(PROPOSED, ACTIVE, CLOSED, RESOLVED, CANCELLED) | Lifecycle status                      |
| resolutionCriteria | TEXT                                                | Preconditions for truthful resolution |
| resolvedOutcome    | TEXT                                                | Final outcome after resolution        |
| closesAt           | TIMESTAMP                                           | Betting deadline                      |
| resolvesAt         | TIMESTAMP                                           | Expected resolution date              |
| createdById        | UUID (FK)                                           | User who proposed the event           |
| resolvedById       | UUID (FK)                                           | Admin who resolved it                 |
| createdAt          | TIMESTAMP                                           | Creation date                         |

4.3 Event Options

For MULTI and RANGE events, each possible outcome is stored as an option. BINARY events auto-generate Yes/No options.

|            |              |                                              |
|------------|--------------|----------------------------------------------|
| **Column** | **Type**     | **Notes**                                    |
| id         | UUID (PK)    | Primary key                                  |
| eventId    | UUID (FK)    | Parent event                                 |
| label      | VARCHAR(255) | Option text (e.g., \'Team A\', \'Over 2.5\') |
| sortOrder  | INTEGER      | Display order                                |
| isCorrect  | BOOLEAN      | Set to true upon resolution                  |

4.4 Bets

|            |                                     |                                  |
|------------|-------------------------------------|----------------------------------|
| **Column** | **Type**                            | **Notes**                        |
| id         | UUID (PK)                           | Primary key                      |
| userId     | UUID (FK)                           | Who placed the bet               |
| eventId    | UUID (FK)                           | Which event                      |
| optionId   | UUID (FK)                           | Which outcome chosen             |
| amount     | INTEGER                             | Points wagered                   |
| result     | ENUM(PENDING, WON, LOST, CANCELLED) | Outcome after resolution         |
| payout     | INTEGER                             | Points earned if won (0 if lost) |
| createdAt  | TIMESTAMP                           | When bet was placed              |

4.5 Categories

|            |              |                             |
|------------|--------------|-----------------------------|
| **Column** | **Type**     | **Notes**                   |
| id         | UUID (PK)    | Primary key                 |
| name       | VARCHAR(100) | Category name               |
| slug       | VARCHAR(100) | URL-friendly slug           |
| icon       | VARCHAR(50)  | Emoji or icon identifier    |
| isDefault  | BOOLEAN      | Pre-seeded vs admin-created |

Default categories: Sports, Politics/World Events, Entertainment, Tech/Science, Personal Bets, Crypto/Finance.

4.6 Comments

|            |                     |                                                 |
|------------|---------------------|-------------------------------------------------|
| **Column** | **Type**            | **Notes**                                       |
| id         | UUID (PK)           | Primary key                                     |
| eventId    | UUID (FK)           | Event being discussed                           |
| userId     | UUID (FK)           | Comment author                                  |
| parentId   | UUID (FK, nullable) | Parent comment for threading (null = top-level) |
| content    | TEXT                | Comment body                                    |
| createdAt  | TIMESTAMP           | When posted                                     |
| updatedAt  | TIMESTAMP           | Last edit                                       |

4.7 Achievements

|             |                            |                               |
|-------------|----------------------------|-------------------------------|
| **Column**  | **Type**                   | **Notes**                     |
| id          | UUID (PK)                  | Primary key                   |
| key         | VARCHAR(50)                | Unique achievement identifier |
| name        | VARCHAR(100)               | Display name                  |
| description | TEXT                       | How to unlock                 |
| icon        | VARCHAR(50)                | Badge icon/emoji              |
| tier        | ENUM(BRONZE, SILVER, GOLD) | Achievement rarity tier       |

4.8 UserAchievements

|               |           |                                        |
|---------------|-----------|----------------------------------------|
| **Column**    | **Type**  | **Notes**                              |
| id            | UUID (PK) | Primary key                            |
| userId        | UUID (FK) | User who earned it                     |
| achievementId | UUID (FK) | Which achievement                      |
| unlockedAt    | TIMESTAMP | When unlocked                          |
| metadata      | JSONB     | Context (e.g., streak count, event ID) |

4.9 Notifications

|            |                                                                              |                         |
|------------|------------------------------------------------------------------------------|-------------------------|
| **Column** | **Type**                                                                     | **Notes**               |
| id         | UUID (PK)                                                                    | Primary key             |
| userId     | UUID (FK)                                                                    | Recipient               |
| type       | ENUM(BET_RESOLVED, EVENT_APPROVED, COMMENT_REPLY, ACHIEVEMENT, POINTS_ADDED) | Notification category   |
| title      | VARCHAR(255)                                                                 | Short notification text |
| body       | TEXT                                                                         | Detail text             |
| link       | VARCHAR(255)                                                                 | URL to navigate to      |
| isRead     | BOOLEAN                                                                      | Read status             |
| createdAt  | TIMESTAMP                                                                    | When created            |

5\. Application Architecture

5.1 High-Level Architecture

**Client Layer:** Next.js React pages with Tailwind CSS dark theme. SWR handles data fetching with automatic revalidation. Auth state managed via NextAuth.js session provider.

**API Layer:** Next.js Route Handlers (app/api/\*) provide RESTful endpoints. Zod validates all inputs. Middleware handles auth checks and admin role guards.

**Data Layer:** Prisma ORM connects to Neon PostgreSQL. Migrations managed via prisma migrate. Seed scripts initialize categories and achievements.

5.2 Authentication Flow

NextAuth.js Credentials provider handles email/password auth. Passwords are hashed with bcrypt (12 rounds). JWT tokens are used for sessions (no database sessions needed). The JWT payload includes userId and role for authorization checks. Admin middleware checks role before allowing access to admin API routes and pages.

5.3 Betting & Payout Flow

When a user places a bet, the system validates sufficient point balance, deducts points immediately, and records the bet. When an admin resolves an event, the system calculates payouts using a proportional pool model:

- **Pool Collection:** All bets on an event form the total pool.

- **Winner Share:** Each winner receives a share proportional to their bet size relative to all winning bets.

- **Payout Formula:** payout = (userBet / totalWinningBets) \* totalPool

- **Minimum Payout:** Winners always get back at least their original bet if the pool allows.

- **Lost Bets:** Points are not returned. Payout = 0.

- **Cancelled Events:** All points are refunded to bettors.

5.4 Points Economy Details

- **Starting Balance:** Every new user receives 1,000 points upon registration.

- **Earning Points:** The only organic way to earn points is by winning bets.

- **Admin Adjustments:** Admins can manually add points to any user to keep the game fun.

- **Coin Purchase:** Users can buy additional points, but purchased points are tracked separately in purchasedPoints. This affects their rating --- the leaderboard uses a pure rating that factors out purchased points.

**Rating Calculation:** rating = totalEarnings / (totalWagered - purchasedPointsUsed). A user who buys coins and uses them to bet has those bets discounted in their efficiency rating.

6\. Feature Specifications

6.1 Authentication & User Management

|                |                                                                         |
|----------------|-------------------------------------------------------------------------|
| **Feature**    | **Details**                                                             |
| Registration   | Email, password (min 8 chars), display name. Auto-assigns 1,000 points. |
| Login          | Email + password. Returns JWT with userId and role.                     |
| Session        | JWT stored in HTTP-only cookie. 30-day expiry.                          |
| Roles          | USER (default) and ADMIN. First registered user seeded as admin.        |
| Profile        | Display name, avatar URL, view stats and bet history.                   |
| Password Reset | Email-based reset flow (stretch goal for MVP).                          |

6.2 Event/Market System

Event Lifecycle

**PROPOSED** → User submits event with title, description, type, options, category, closing date, and resolution criteria.

**ACTIVE** → Admin approves the event. It becomes visible and open for betting.

**CLOSED** → Betting deadline passes. No new bets accepted. Awaiting resolution.

**RESOLVED** → Admin selects the correct outcome based on the predefined criteria. Payouts distributed.

**CANCELLED** → Admin cancels the event. All bets are refunded.

Event Types

|          |                                                    |                                          |
|----------|----------------------------------------------------|------------------------------------------|
| **Type** | **Description**                                    | **Example**                              |
| BINARY   | Simple Yes/No outcome. Two auto-generated options. | Will Bitcoin hit \$100K by March?        |
| MULTI    | Multiple choice with 2--10 custom options.         | Who will win the Super Bowl?             |
| RANGE    | Numeric over/under with a threshold.               | Total goals in the match? Over/Under 2.5 |

Resolution Criteria

Each event must include clear, unambiguous resolution criteria defined at creation time. Examples:

- \"Resolved YES if Bitcoin price on CoinGecko exceeds \$100,000 before March 31, 2026 23:59 UTC.\"

- \"Resolved based on the official FIFA match score at full time (90 min + stoppage).\"

- \"Resolved based on the Academy official Best Picture announcement during the live broadcast.\"

6.3 Betting Mechanics

|                  |                                                         |
|------------------|---------------------------------------------------------|
| **Rule**         | **Detail**                                              |
| Minimum Bet      | 10 points                                               |
| Maximum Bet      | No cap (limited by user balance)                        |
| Multiple Bets    | Users can bet on multiple options within the same event |
| Bet Modification | Not allowed after placement                             |
| Bet Timing       | Only while event status is ACTIVE and before closesAt   |
| Payout Model     | Proportional pool split among winners                   |

6.4 Points Economy

|                  |                                                          |
|------------------|----------------------------------------------------------|
| **Mechanism**    | **Detail**                                               |
| Starting Balance | 1,000 points on registration                             |
| Earning          | Win bets → proportional share of the pool                |
| Losing           | Points wagered are lost                                  |
| Admin Grant      | Admin can add points to any user via admin panel         |
| Coin Purchase    | Users can buy points; tracked in purchasedPoints column  |
| Rating Impact    | Purchased points dilute efficiency rating on leaderboard |
| Refunds          | Cancelled events return all wagered points               |

6.5 Leaderboards

|                 |                                                  |                   |
|-----------------|--------------------------------------------------|-------------------|
| **Leaderboard** | **Ranking Criteria**                             | **Reset Cycle**   |
| All-Time        | Total profit weighted by rating                  | Never             |
| Monthly         | Profit earned within the current calendar month  | 1st of each month |
| Weekly          | Profit earned within the current week (Mon--Sun) | Every Monday      |
| Category        | Profit within a specific category                | Never             |

Each leaderboard shows rank, display name, avatar, profit, accuracy %, and total bets. Current user is highlighted.

6.6 Achievement System

|                     |                                                               |          |
|---------------------|---------------------------------------------------------------|----------|
| **Achievement**     | **Criteria**                                                  | **Tier** |
| Hot Streak (3)      | 3 correct predictions in a row                                | Bronze   |
| On Fire (5)         | 5 correct predictions in a row                                | Silver   |
| Unstoppable (10)    | 10 correct predictions in a row                               | Gold     |
| High Roller         | Win 500+ points from a single bet                             | Silver   |
| Whale               | Win 1,000+ points from a single bet                           | Gold     |
| Underdog            | Win a bet where you were the only one who picked that outcome | Gold     |
| Lone Wolf           | Win 3 underdog bets total                                     | Gold     |
| Sports Guru         | Win 10+ bets in Sports category                               | Silver   |
| Political Analyst   | Win 10+ bets in Politics category                             | Silver   |
| Tech Oracle         | Win 10+ bets in Tech/Science category                         | Silver   |
| Renaissance Prophet | Win 5+ bets in 3+ different categories                        | Gold     |
| Perfect Month       | 100% accuracy in a calendar month (min 5 bets)                | Gold     |
| First Blood         | Place your very first bet                                     | Bronze   |
| Prophet             | Reach 50 total correct predictions                            | Gold     |

6.7 Comments & Social

- **Threaded Replies:** Comments can be top-level or replies. Nesting depth limited to 3 levels.

- **Display:** Author avatar, display name, timestamp, content. Replies indented under parent.

- **Sorting:** Newest first by default, option to sort by oldest.

- **Editing:** Users can edit own comments within 15 minutes of posting.

- **Deletion:** Users can delete own comments. Admins can delete any.

6.8 Notifications

|                      |                                                                        |
|----------------------|------------------------------------------------------------------------|
| **Trigger**          | **Notification Example**                                               |
| Bet resolved (win)   | You won 250 pts on \"Will Bitcoin hit \$100K?\"                        |
| Bet resolved (loss)  | Your bet on \"Super Bowl Winner\" was resolved. Better luck next time! |
| Event approved       | Your proposed event \"Next Marvel Movie\" is now live!                 |
| Event rejected       | Your proposed event was not approved. Reason: \...                     |
| Comment reply        | Alex replied to your comment on \"Election 2026\"                      |
| Achievement unlocked | You earned the \"Hot Streak\" badge!                                   |
| Points added         | Admin added 200 points to your balance                                 |

Bell icon in header shows unread count. Clicking opens dropdown with recent notifications linking to relevant pages.

6.9 Admin Panel

|                 |                                                                              |
|-----------------|------------------------------------------------------------------------------|
| **Section**     | **Capabilities**                                                             |
| Event Queue     | View proposed events, approve/reject with feedback, edit before approving    |
| Active Events   | View all active/closed events, resolve with outcome selection, cancel events |
| User Management | View all users, adjust point balances, promote/demote admin role             |
| Categories      | Create, edit, reorder, and toggle categories                                 |
| Achievements    | View all achievements and which users have earned them                       |
| Analytics       | Total users, active events, bets placed, points in circulation               |

7\. API Route Map

All routes under /api. Protected routes require valid JWT. Admin routes require ADMIN role.

Auth

|            |                            |                           |
|------------|----------------------------|---------------------------|
| **Method** | **Route**                  | **Description**           |
| POST       | /api/auth/register         | Create account            |
| POST       | /api/auth/\[\...nextauth\] | NextAuth.js login/session |

Events

|            |                            |                                                |
|------------|----------------------------|------------------------------------------------|
| **Method** | **Route**                  | **Description**                                |
| GET        | /api/events                | List events (filter by status, category, type) |
| GET        | /api/events/\[id\]         | Get event detail with options and bet stats    |
| POST       | /api/events                | Propose new event (auth required)              |
| PATCH      | /api/events/\[id\]         | Update event (admin only)                      |
| POST       | /api/events/\[id\]/resolve | Resolve event with outcome (admin)             |
| POST       | /api/events/\[id\]/cancel  | Cancel event, refund bets (admin)              |
| POST       | /api/events/\[id\]/approve | Approve proposed event (admin)                 |
| POST       | /api/events/\[id\]/reject  | Reject proposed event (admin)                  |

Bets

|            |                        |                                            |
|------------|------------------------|--------------------------------------------|
| **Method** | **Route**              | **Description**                            |
| POST       | /api/bets              | Place a bet (eventId, optionId, amount)    |
| GET        | /api/bets/my           | Current user bet history                   |
| GET        | /api/bets/event/\[id\] | All bets for event (admin/post-resolution) |

Users & Points

|            |                                       |                                |
|------------|---------------------------------------|--------------------------------|
| **Method** | **Route**                             | **Description**                |
| GET        | /api/users/me                         | Current user profile and stats |
| PATCH      | /api/users/me                         | Update display name, avatar    |
| POST       | /api/users/purchase-points            | Buy additional points          |
| POST       | /api/admin/users/\[id\]/adjust-points | Admin: adjust user points      |
| GET        | /api/admin/users                      | Admin: list all users          |
| PATCH      | /api/admin/users/\[id\]/role          | Admin: change user role        |

Leaderboards, Comments, Notifications, Achievements

|            |                             |                                       |
|------------|-----------------------------|---------------------------------------|
| **Method** | **Route**                   | **Description**                       |
| GET        | /api/leaderboard            | Leaderboard (query: period, category) |
| GET        | /api/events/\[id\]/comments | Threaded comments for event           |
| POST       | /api/events/\[id\]/comments | Post comment (optional parentId)      |
| PATCH      | /api/comments/\[id\]        | Edit own comment                      |
| DELETE     | /api/comments/\[id\]        | Delete comment                        |
| GET        | /api/notifications          | User notifications (paginated)        |
| PATCH      | /api/notifications/read     | Mark as read                          |
| GET        | /api/achievements           | All achievements with unlock status   |
| GET        | /api/categories             | List all categories                   |
| POST       | /api/admin/categories       | Admin: create category                |
| GET        | /api/admin/analytics        | Admin: platform stats                 |

8\. UI Pages & Components

Dark mode only. Deep navy/charcoal backgrounds, white/gray text, accent colors for interactive elements.

8.1 Page Map

|                   |                   |                                                  |
|-------------------|-------------------|--------------------------------------------------|
| **Page**          | **Route**         | **Description**                                  |
| Home / Feed       | /                 | Active events grid with category filters         |
| Event Detail      | /events/\[id\]    | Full event view: betting, comments, distribution |
| Propose Event     | /events/propose   | Multi-step event submission form                 |
| Leaderboard       | /leaderboard      | Tabbed: All-Time, Monthly, Weekly, Category      |
| Profile           | /profile/\[id\]   | User stats, bet history, achievements            |
| My Bets           | /my-bets          | Personal bet history with filters                |
| Achievements      | /achievements     | Achievement grid with locked/unlocked state      |
| Notifications     | /notifications    | Full notification list                           |
| Login             | /login            | Email + password login                           |
| Register          | /register         | Registration form                                |
| Admin: Dashboard  | /admin            | Overview stats                                   |
| Admin: Events     | /admin/events     | Approval queue + active events                   |
| Admin: Users      | /admin/users      | User list, points, roles                         |
| Admin: Categories | /admin/categories | Category management                              |

8.2 Key Components

|                    |                                                                      |
|--------------------|----------------------------------------------------------------------|
| **Component**      | **Description**                                                      |
| EventCard          | Card with title, category badge, closing time, bet count, total pool |
| BetInput           | Point amount selector with balance display and payout estimate       |
| BetDistributionBar | Visual bar showing % of bets per option                              |
| CommentThread      | Recursive threaded comment component with reply, timestamps          |
| LeaderboardTable   | Ranked table with position, avatar, profit, accuracy                 |
| AchievementBadge   | Badge icon with locked/unlocked state and tooltip                    |
| NotificationBell   | Header icon with unread count and dropdown                           |
| EventForm          | Multi-step form: type, options, criteria, category, dates            |
| AdminEventRow      | Event row with approve/reject/edit actions                           |
| StatsCard          | Reusable card for numeric stats display                              |
| CategoryFilter     | Horizontal scrollable category pills                                 |
| UserAvatar         | Avatar with fallback to initials                                     |

9\. Project Structure

prophet/

├── prisma/

│ ├── schema.prisma

│ ├── migrations/

│ └── seed.ts

├── src/

│ ├── app/

│ │ ├── layout.tsx

│ │ ├── page.tsx \# Home / event feed

│ │ ├── login/page.tsx

│ │ ├── register/page.tsx

│ │ ├── events/

│ │ │ ├── \[id\]/page.tsx

│ │ │ └── propose/page.tsx

│ │ ├── leaderboard/page.tsx

│ │ ├── profile/\[id\]/page.tsx

│ │ ├── my-bets/page.tsx

│ │ ├── achievements/page.tsx

│ │ ├── notifications/page.tsx

│ │ ├── admin/

│ │ │ ├── page.tsx

│ │ │ ├── events/page.tsx

│ │ │ ├── users/page.tsx

│ │ │ └── categories/page.tsx

│ │ └── api/

│ │ ├── auth/\[\...nextauth\]/route.ts

│ │ ├── auth/register/route.ts

│ │ ├── events/route.ts

│ │ ├── events/\[id\]/route.ts

│ │ ├── events/\[id\]/resolve/route.ts

│ │ ├── events/\[id\]/approve/route.ts

│ │ ├── events/\[id\]/comments/route.ts

│ │ ├── bets/route.ts

│ │ ├── bets/my/route.ts

│ │ ├── leaderboard/route.ts

│ │ ├── notifications/route.ts

│ │ ├── achievements/route.ts

│ │ ├── categories/route.ts

│ │ ├── users/me/route.ts

│ │ └── admin/

│ │ ├── users/route.ts

│ │ ├── categories/route.ts

│ │ └── analytics/route.ts

│ ├── components/

│ │ ├── ui/ \# Button, Input, Modal, Badge, Card

│ │ ├── events/ \# EventCard, EventForm, BetDistributionBar

│ │ ├── betting/ \# BetInput, BetConfirmModal, BetHistory

│ │ ├── comments/ \# CommentThread, CommentForm

│ │ ├── leaderboard/ \# LeaderboardTable, LeaderboardTabs

│ │ ├── achievements/ \# AchievementBadge, AchievementGrid

│ │ ├── notifications/ \# NotificationBell, NotificationList

│ │ ├── admin/ \# AdminEventRow, PointAdjuster, UserTable

│ │ └── layout/ \# Header, Sidebar, Footer, Navigation

│ ├── lib/

│ │ ├── prisma.ts \# Prisma client singleton

│ │ ├── auth.ts \# NextAuth config

│ │ ├── validators.ts \# Zod schemas

│ │ ├── payout.ts \# Payout calculation logic

│ │ ├── achievements.ts \# Achievement checking engine

│ │ └── utils.ts

│ ├── hooks/

│ │ ├── useUser.ts

│ │ ├── useNotifications.ts

│ │ └── useBets.ts

│ ├── types/index.ts

│ └── middleware.ts

├── public/badges/ \# Achievement badge SVGs

├── tailwind.config.ts

├── next.config.js

├── package.json

├── tsconfig.json

└── .env.local

10\. Deployment Strategy

10.1 Vercel (Free Tier)

Next.js deploys natively to Vercel. Free tier: 100GB bandwidth, serverless functions, auto preview deploys.

- **Build Command:** next build (auto-detected)

- **Environment Variables:** Set DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL in Vercel dashboard

10.2 Database (Neon PostgreSQL)

Neon serverless PostgreSQL: 0.5 GB free storage, autoscaling to zero, Vercel integration.

- **Connection:** Pooled connection string via Neon serverless driver

- **Migrations:** Run prisma migrate deploy in build step

- **Seeding:** Run prisma db seed once after initial deploy

10.3 Environment Variables

|                 |                                                   |
|-----------------|---------------------------------------------------|
| **Variable**    | **Description**                                   |
| DATABASE_URL    | Neon PostgreSQL connection string                 |
| NEXTAUTH_SECRET | Random secret for JWT (openssl rand -base64 32)   |
| NEXTAUTH_URL    | Production URL (e.g., https://prophet.vercel.app) |

11\. Claude Code Implementation Plan

Recommended build order for Claude Code. Each phase builds on the previous and results in a testable increment.

Phase 1: Foundation (Day 1)

- Initialize Next.js 14 with TypeScript + Tailwind CSS

- Configure Prisma with PostgreSQL, define complete schema

- Run initial migration

- Set up NextAuth.js with Credentials provider

- Build registration and login pages

- Implement auth middleware for protected routes

- Create root layout with dark theme and header skeleton

- Seed script: categories, achievements, admin user

Phase 2: Core Events & Betting (Day 2--3)

- API routes: CRUD events, list with filters

- Event detail page with options display

- Home page with event grid and category filter

- Bet placement API with point deduction and validation

- Bet input component with balance display and confirmation

- Bet distribution bar showing pool percentages

- Event proposal form (multi-step)

- My Bets page with history and status filters

Phase 3: Admin Panel (Day 3--4)

- Admin route protection middleware

- Admin dashboard with platform analytics

- Event approval queue with approve/reject/edit

- Event resolution flow with outcome selection and payout trigger

- User management: list, adjust points, toggle roles

- Category management CRUD

Phase 4: Payout Engine (Day 4)

- Proportional pool payout calculator

- Resolution API: mark correct option, calculate payouts, update balances

- Cancellation API: refund all bets

- Prisma transactions for atomicity

- Edge cases: no winners, single bettor, ties

Phase 5: Leaderboards & Profiles (Day 5)

- Leaderboard API with time-period and category filters

- Leaderboard page with tabs

- User profile page with stats and bet history

- Rating calculation considering purchased points

Phase 6: Achievements (Day 5--6)

- Achievement checking engine (runs after each bet resolution)

- Streak tracker, category win counter, underdog detection

- Perfect month check

- Achievement unlock notifications

- Achievements page with badge grid

Phase 7: Social Features (Day 6--7)

- Threaded comments API and UI components

- Comment section on event detail page

- Notification system with creation triggers

- Notification bell with dropdown and full page

Phase 8: Polish & Deploy (Day 7--8)

- Responsive design pass

- Loading states, skeleton screens, error pages

- Point purchase flow with rating impact display

- Deploy to Vercel + Neon, run seed, smoke test all flows

**Estimated Total: 7--8 focused days with Claude Code assistance.**

Each phase prompt to Claude Code should reference the specific section of this document. For example: \"Implement Phase 2 as described in the \[pro\]phet MVP doc, Section 6.2 and 6.3. Here is the Prisma schema\...\"
