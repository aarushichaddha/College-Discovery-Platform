# 🏛️ College Discovery Platform

A modern, full-stack web application designed to help students discover colleges, compare them side-by-side, predict admission probabilities based on entrance exam ranks, write reviews, and participate in community discussion forums.

Powered by **Next.js 16 (App Router)**, **React 19**, **Prisma ORM**, and **PostgreSQL (Neon Serverless)**.

---

## ✨ Key Features

1. **🔍 Advanced College Search & Filtering**:
   * Full-text search matching college names, cities, or states.
   * Multi-variable filtering: by City, State, Type (IIT, NIT, Private, etc.), Entrance Exams (JEE, BITSAT, VITEEE), Fees Range, and Minimum Ratings.
   * Paginated results with sorting by name, average rating, established year, or course fees.

2. **⚖️ Side-by-Side Comparison Engine**:
   * Compare 2 to 4 colleges dynamically on key academic and financial metrics.
   * Evaluates average package, highest package, placement rates, average fees, and top courses.

3. **🔮 Admissions Predictor Engine**:
   * Evaluates admissions chances (`HIGH` / `MEDIUM` / `LOW`) against historical cutoff data using the student's exam rank, category (General, OBC, SC, ST, EWS), and gender.

4. **✍️ Student Review System**:
   * Verified user reviews with star ratings (1.0 - 5.0) and detailed descriptions.
   * Enforces a strict one-review-per-college constraint to ensure review authenticity.

5. **🙋‍♂️ Discussion Q&A Forum**:
   * Dedicated discussion thread for each college.
   * Community answers with toggled upvote/downvote scoring and accepted answer tags.

6. **🔐 User Bookmarks & Saved Comparisons**:
   * Save bookmarked colleges or comparisons to a personalized profile dashboard.

7. **🛡️ Secure JWT Authentication**:
   * NextAuth.js credentials-based authentication with bcrypt password hashing.

---

## 🛠️ Technology Stack

* **Frontend**: React 19, Tailwind CSS (v4), Next.js App Router (TypeScript)
* **Backend**: Next.js Serverless Route Handlers, Zod Validation
* **Database**: PostgreSQL (Neon Serverless)
* **ORM**: Prisma Client
* **Auth**: NextAuth.js (v5 Beta)

---

## 🚀 Local Development Setup

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/aarushichaddha/College-Discovery-Platform.git
cd College-Discovery-Platform
npm install
```

### 2. Environment Variables Configuration
Create a `.env` file in the root directory and configure the variables:
```env
# PostgreSQL connection string (Neon / AWS RDS)
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"

# NextAuth.js Configuration
NEXTAUTH_SECRET="your-generate-32-char-random-secret"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Setup Database Schema & Seed Data
Generate the Prisma Client, push the schema to PostgreSQL, and seed the database with initial college data, cutoffs, users, questions, and reviews:
```bash
# Generate Prisma Client
npm run db:generate

# Push schema directly to Neon DB
npm run db:push

# Run seed script to load mock data
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Render Deployment Guide

To deploy this Next.js app to Render, follow these steps:

### 1. Setup PostgreSQL Database
If you aren't using Neon PostgreSQL, you can spin up a Render PostgreSQL instance:
1. Go to your Render Dashboard and click **New** -> **PostgreSQL**.
2. Name your database, choose a region, and hit **Create Database**.
3. Copy the **Internal Database URL** (if deploying Next.js on Render Web Service in the same region) or the **External Database URL**.

### 2. Create Render Web Service
1. In the Render Dashboard, click **New** -> **Web Service**.
2. Connect your GitHub repository (`aarushichaddha/College-Discovery-Platform`).
3. Set the following configuration values:
   * **Language**: `Node`
   * **Region**: Same region as your database (to reduce latency)
   * **Branch**: `main`
   * **Build Command**:
     ```bash
     npm run db:generate && npm run build
     ```
   * **Start Command**:
     ```bash
     npm run start
     ```

### 3. Configure Environment Variables
In the **Environment** tab of your Render Web Service, add the following variables:

| Variable | Value Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | Your Neon or Render PostgreSQL connection string | `postgresql://neondb_owner:password@ep-host.aws.neon.tech/neondb?sslmode=require` |
| `NEXTAUTH_SECRET` | A secure random 32-character string | `74164b3ef8b94874b8849bca7a9a1309` |
| `NEXTAUTH_URL` | Your deployed Render Web Service URL | `https://college-discovery-platform.onrender.com` |
| `NODE_ENV` | Environment identifier | `production` |

### 4. Trigger Deploy
1. Click **Create Web Service**. 
2. Render will spin up the container, install packages, compile client/server files, and start the application.
3. Once the build succeeds, click your Web Service's URL to access the deployed platform!

---

## 📡 REST API Summary

Check the local [`API_TESTING_GUIDE.md`](file:///c:/Users/Lenovo/Desktop/College Discovery Platform/College-Discovery-Platform/API_TESTING_GUIDE.md) for full commands and example output payloads.

### Public Endpoints
* `GET /api/health` — System connection status
* `GET /api/docs` — Swagger OpenAPI spec
* `GET /api/colleges` — Search/filter/list colleges
* `GET /api/colleges/[slug]` — Individual college profile details
* `GET /api/colleges/compare` — Compare 2-4 colleges
* `GET /api/colleges/filters` — Filter dropdown distinct parameters
* `POST /api/predictor` — Run admissions chances predictor
* `GET /api/reviews` — Paginated reviews for a college
* `GET /api/questions` — Paginated forum questions for a college
* `GET /api/questions/[id]` — Question details thread and answers

### Authenticated Endpoints (Requires Cookie Auth)
* `POST /api/auth/signup` — Sign up new user
* `POST /api/reviews` — Post college review
* `POST /api/questions` — Ask a community question
* `POST /api/answers` — Reply to a community question
* `POST /api/votes` — Upvote or downvote an answer
* `GET /api/user/saved` — Get bookmarked colleges list
* `POST /api/user/saved` — Bookmark a college
* `DELETE /api/user/saved` — Remove bookmarked college
* `GET /api/user/comparisons` — Get saved comparisons list
* `POST /api/user/comparisons` — Bookmark comparison group
* `DELETE /api/user/comparisons` — Delete bookmarked comparison group
