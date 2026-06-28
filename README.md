# 🚀 Startup Scout AI

**Startup Scout AI** is a premium, full-stack Next.js web application that aggregates and scores early-stage startups that are actively hiring developers. It acts as an intelligent data orchestrator, pulling hiring signals from across the web, scoring them, translating them, and presenting them in a beautiful, highly interactive dashboard.

![Startup Scout AI Dashboard](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/rocket.svg) <!-- Replace with actual screenshot later -->

## ✨ Features

- **Multi-Source Data Orchestration**: Automatically collects hiring signals and startup data from **GitHub, Hacker News, DEV.to, RemoteOK, and Product Hunt**.
- **Intelligent Scoring Engine**: Startups are scored dynamically based on their tech stack, hiring signals, and the confidence level of the scraped data.
- **Auto-Translation**: Built-in translation engine (`google-translate-api-x`) automatically translates foreign job postings and startup descriptions into English.
- **Advanced Filtering**: Search for specific roles (e.g., "Frontend Developer"), filter by location, or restrict to remote-only opportunities.
- **Premium Dark Mode UI**: A stunning interface built with Tailwind CSS v4, shadcn/ui, and micro-animations to deliver a top-tier user experience.
- **Modern Database Architecture**: Powered by **Prisma 7** using the driver adapter architecture for seamless integration with PostgreSQL.

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts
- **Backend**: Next.js Route Handlers, Node.js
- **Database**: PostgreSQL via Prisma 7 (Driver Adapters)
- **Data Collection**: Custom concurrent scrapers/API aggregators

## 🚀 Getting Started

### Prerequisites
- Node.js (v20+)
- A running instance of PostgreSQL (or local Prisma Postgres)

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/startup-scout.git
cd startup-scout
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Duplicate `.env.example` to create your `.env` file, and set your PostgreSQL connection string:
```bash
cp .env.example .env
```
Ensure your `DATABASE_URL` is set correctly. If you are using Prisma's local development environment, you can run `npx prisma dev` to spin up a local instance.

### 4. Initialize Database
Push the Prisma schema to your database to create the necessary tables:
```bash
npx prisma db push
```

### 5. Seed Initial Data
You can populate the dashboard with realistic dummy data to test the UI:
```bash
npm run db:seed
```

### 6. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the dashboard!

## 📡 Live Data Collection

You can fetch real, live data from all the configured platforms by either:
1. Clicking the **"Collect Data"** button directly in the web UI.
2. Running the orchestrator script manually from your terminal:
   ```bash
   npx tsx scripts/run-orchestrator.ts
   ```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📝 License
This project is licensed under the MIT License.
