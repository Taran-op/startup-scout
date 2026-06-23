/**
 * Database Seed Script
 * Populates the database with 10 realistic startup entries for demo purposes
 *
 * Run with: npx prisma db seed
 * Or: npx tsx prisma/seed.ts
 */

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const seedData = [
  {
    name: "Acme AI",
    website: "https://acme-ai.dev",
    description: "AI-powered code review and documentation platform for modern dev teams. Building intelligent tools that help developers ship faster.",
    founder: "Arjun Patel",
    github: "https://github.com/acme-ai",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=AcmeAI",
    teamSize: 8,
    foundedYear: 2024,
    location: "Bangalore, India",
    techStack: ["React", "Next.js", "Python", "TypeScript"],
    score: 92,
    sources: [
      {
        platform: "github",
        url: "https://github.com/acme-ai/code-reviewer",
        signalType: "repo_activity",
        confidence: 0.9,
      },
      {
        platform: "hackernews",
        url: "https://news.ycombinator.com/item?id=39012345",
        signalType: "hiring_post",
        confidence: 0.85,
      },
    ],
    hiringSignals: [
      {
        platform: "github",
        role: "Frontend Developer",
        message: "We're hiring! Looking for a React/Next.js developer to join our growing team. Remote-friendly, India preferred.",
        url: "https://github.com/acme-ai/code-reviewer/issues/42",
        location: "Remote / India",
        remote: true,
        score: 90,
      },
    ],
  },
  {
    name: "DevFlow",
    website: "https://devflow.io",
    description: "Developer workflow automation platform. Streamline your CI/CD, testing, and deployment pipelines with zero config.",
    founder: "Priya Sharma",
    github: "https://github.com/devflow-io",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=DevFlow",
    teamSize: 12,
    foundedYear: 2024,
    location: "Remote",
    techStack: ["TypeScript", "Node.js", "React", "Docker"],
    score: 87,
    sources: [
      {
        platform: "producthunt",
        url: "https://www.producthunt.com/products/devflow",
        signalType: "product_launch",
        confidence: 0.8,
      },
    ],
    hiringSignals: [
      {
        platform: "producthunt",
        role: "Full Stack Developer",
        message: "DevFlow launched on Product Hunt! Actively growing team — looking for full-stack engineers.",
        url: "https://www.producthunt.com/products/devflow",
        location: "Remote",
        remote: true,
        score: 85,
      },
    ],
  },
  {
    name: "CodeBridge",
    website: "https://codebridge.dev",
    description: "Real-time collaborative coding environment for remote teams. Think Google Docs, but for code with built-in video chat.",
    founder: "Rahul Menon",
    github: "https://github.com/codebridge-dev",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=CodeBridge",
    teamSize: 6,
    foundedYear: 2025,
    location: "Mumbai, India",
    techStack: ["React", "WebRTC", "Node.js", "PostgreSQL"],
    score: 81,
    sources: [
      {
        platform: "github",
        url: "https://github.com/codebridge-dev/collab-editor",
        signalType: "repo_activity",
        confidence: 0.75,
      },
    ],
    hiringSignals: [
      {
        platform: "github",
        role: "React Developer",
        message: "Hiring React developers! Build the future of remote collaboration. Competitive salary + equity.",
        url: "https://github.com/codebridge-dev/collab-editor",
        location: "Mumbai / Remote",
        remote: true,
        score: 80,
      },
    ],
  },
  {
    name: "StackPilot",
    website: "https://stackpilot.com",
    description: "Infrastructure-as-code platform that auto-generates Terraform configs from plain English descriptions using LLMs.",
    founder: "Vikram Singh",
    github: "https://github.com/stackpilot",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=StackPilot",
    teamSize: 5,
    foundedYear: 2025,
    location: "Remote",
    techStack: ["TypeScript", "React", "Go", "Terraform"],
    score: 78,
    sources: [
      {
        platform: "hackernews",
        url: "https://news.ycombinator.com/item?id=39098765",
        signalType: "hiring_post",
        confidence: 0.7,
      },
    ],
    hiringSignals: [
      {
        platform: "hackernews",
        role: "Frontend Engineer",
        message: "StackPilot | Frontend Engineer | Remote | TypeScript/React | Early-stage, well-funded",
        url: "https://news.ycombinator.com/item?id=39098765",
        location: "Remote",
        remote: true,
        score: 75,
      },
    ],
  },
  {
    name: "NeuralDev",
    website: "https://neuraldev.ai",
    description: "AI-powered testing framework that generates unit tests automatically by analyzing your codebase and git history.",
    founder: "Ananya Gupta",
    github: "https://github.com/neural-dev",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=NeuralDev",
    teamSize: 10,
    foundedYear: 2024,
    location: "Delhi, India",
    techStack: ["Python", "TypeScript", "React", "FastAPI"],
    score: 75,
    sources: [
      {
        platform: "github",
        url: "https://github.com/neural-dev/auto-test",
        signalType: "repo_activity",
        confidence: 0.7,
      },
      {
        platform: "devto",
        url: "https://dev.to/neuraldev/hiring-react-devs",
        signalType: "article",
        confidence: 0.6,
      },
    ],
    hiringSignals: [
      {
        platform: "devto",
        role: "Frontend Developer",
        message: "We're looking for passionate frontend developers to help build our dashboard. React/TypeScript experience required.",
        url: "https://dev.to/neuraldev/hiring-react-devs",
        location: "Delhi / Remote",
        remote: true,
        score: 70,
      },
    ],
  },
  {
    name: "LaunchKit",
    website: "https://launchkit.dev",
    description: "Launch your SaaS in days, not months. Pre-built authentication, billing, analytics, and beautiful UI components.",
    founder: "Karthik Rajan",
    github: "https://github.com/launchkit-dev",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=LaunchKit",
    teamSize: 4,
    foundedYear: 2025,
    location: "Remote",
    techStack: ["Next.js", "Tailwind", "Stripe", "PostgreSQL"],
    score: 72,
    sources: [
      {
        platform: "producthunt",
        url: "https://www.producthunt.com/products/launchkit",
        signalType: "product_launch",
        confidence: 0.65,
      },
    ],
    hiringSignals: [
      {
        platform: "producthunt",
        role: "Next.js Developer",
        message: "LaunchKit just launched! Growing fast and looking for Next.js developers to join the founding team.",
        url: "https://www.producthunt.com/products/launchkit",
        location: "Remote",
        remote: true,
        score: 70,
      },
    ],
  },
  {
    name: "ByteCraft",
    website: "https://bytecraft.studio",
    description: "Low-code API builder for startups. Design, deploy, and monitor REST & GraphQL APIs with a visual editor.",
    founder: "Sneha Iyer",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=ByteCraft",
    teamSize: 7,
    foundedYear: 2024,
    location: "Hyderabad, India",
    techStack: ["Vue.js", "Node.js", "GraphQL", "MongoDB"],
    score: 68,
    sources: [
      {
        platform: "devto",
        url: "https://dev.to/bytecraft/we-are-hiring",
        signalType: "article",
        confidence: 0.6,
      },
    ],
    hiringSignals: [
      {
        platform: "devto",
        role: "Web Developer",
        message: "ByteCraft is hiring web developers! Join our team in Hyderabad or work remotely.",
        url: "https://dev.to/bytecraft/we-are-hiring",
        location: "Hyderabad / Remote",
        remote: true,
        score: 65,
      },
    ],
  },
  {
    name: "CloudForge",
    website: "https://cloudforge.tech",
    description: "Serverless deployment platform optimized for Next.js and Remix apps. One-click deploys with edge caching.",
    founder: "Rohan Desai",
    github: "https://github.com/cloudforge-tech",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=CloudForge",
    teamSize: 15,
    foundedYear: 2023,
    location: "Pune, India",
    techStack: ["React", "Rust", "Cloudflare Workers", "PostgreSQL"],
    score: 65,
    sources: [
      {
        platform: "producthunt",
        url: "https://www.producthunt.com/products/cloudforge",
        signalType: "product_launch",
        confidence: 0.6,
      },
    ],
    hiringSignals: [
      {
        platform: "producthunt",
        role: "React Developer",
        message: "CloudForge is expanding! Need React developers with serverless experience.",
        url: "https://cloudforge.tech/careers",
        location: "Pune / Remote",
        remote: true,
        score: 60,
      },
    ],
  },
  {
    name: "PixelMint",
    website: "https://pixelmint.design",
    description: "AI design tool that converts Figma mockups to production-ready React components with Tailwind CSS styling.",
    founder: "Meera Nair",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=PixelMint",
    teamSize: 3,
    foundedYear: 2025,
    location: "Remote",
    techStack: ["React", "Tailwind", "Python", "Figma API"],
    score: 60,
    sources: [
      {
        platform: "remoteok",
        url: "https://remoteok.com/remote-jobs/pixelmint-frontend-developer",
        signalType: "job_listing",
        confidence: 0.55,
      },
    ],
    hiringSignals: [
      {
        platform: "remoteok",
        role: "Frontend Developer",
        message: "PixelMint is hiring a frontend developer. Must love React, Tailwind, and beautiful UI.",
        url: "https://remoteok.com/remote-jobs/pixelmint-frontend-developer",
        location: "Remote Worldwide",
        remote: true,
        score: 55,
      },
    ],
  },
  {
    name: "DataLoom",
    website: "https://dataloom.io",
    description: "Open-source data pipeline orchestrator. Connect, transform, and visualize data from 50+ sources in real-time.",
    founder: "Amit Kumar",
    github: "https://github.com/dataloom",
    logo: "https://api.dicebear.com/7.x/identicon/svg?seed=DataLoom",
    teamSize: 18,
    foundedYear: 2023,
    location: "Bangalore, India",
    techStack: ["React", "Python", "Apache Kafka", "ClickHouse"],
    score: 55,
    sources: [
      {
        platform: "github",
        url: "https://github.com/dataloom/pipeline",
        signalType: "repo_activity",
        confidence: 0.5,
      },
    ],
    hiringSignals: [
      {
        platform: "github",
        role: "Software Engineer",
        message: "DataLoom is growing! Looking for engineers who love data and open source.",
        url: "https://github.com/dataloom/pipeline/blob/main/HIRING.md",
        location: "Bangalore",
        remote: false,
        score: 50,
      },
    ],
  },
];

async function main() {
  console.log("🌱 Seeding database...\n");

  // Clear existing data
  await prisma.hiringSignal.deleteMany();
  await prisma.source.deleteMany();
  await prisma.startup.deleteMany();

  for (const data of seedData) {
    const startup = await prisma.startup.create({
      data: {
        name: data.name,
        website: data.website,
        description: data.description,
        founder: data.founder,
        github: data.github || null,
        logo: data.logo,
        teamSize: data.teamSize,
        foundedYear: data.foundedYear,
        location: data.location,
        techStack: data.techStack,
        score: data.score,
        sources: {
          create: data.sources,
        },
        hiringSignals: {
          create: data.hiringSignals.map((signal) => ({
            ...signal,
            date: new Date(),
          })),
        },
      },
    });

    console.log(`  ✅ ${startup.name} (Score: ${startup.score})`);
  }

  console.log(`\n🎉 Seeded ${seedData.length} startups successfully!`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("Seed error:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
