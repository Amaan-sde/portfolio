export type SkillCategoryId =
  | "frontend"
  | "backend"
  | "database"
  | "cloud"
  | "programming";

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategoryId;
  focus: string;
  summary: string;
  capabilities: string[];
  connections: string[];
  accentColor: string;
}

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  code: string;
  color: string;
  orbitRadius: number;
  description: string;
}

export interface StudioPosterConfig {
  id: string;
  title: string;
  lines: string[];
  subtitle: string;
  style: "typography" | "silhouette" | "photo-slot";
  /** Drop an image into /public/studio/ and set imageUrl to replace procedural artwork */
  imageUrl?: string;
}

export interface ExperienceItem {
  id: string;
  nodeCode: string;
  period: string;
  role: string;
  company: string;
  location: string;
  mode: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  summary: string;
  architectureNote: string;
  stack: string[];
  githubUrl: string;
  liveUrl: string;
  accent: string;
  artifactType:
    | "spatial-os"
    | "neural-flow"
    | "cluster-lattice"
    | "studio-diptych";
}

export interface AchievementItem {
  id: string;
  type: "education" | "achievement" | "certification";
  badge: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  status: string;
}

export const PORTFOLIO_CONFIG = {
  identity: {
    name: "AMAAN KHAN",
    firstName: "AMAAN",
    lastName: "KHAN",
    monogram: "AK // 01",
    role: "Creative Full-Stack Engineer & 3D Web Architect",
    headline: "BUILDING DIGITAL EXPERIENCES.",
    subHeadline: "Developer. Creator. Problem Solver.",
    availability: "OPEN TO SELECTIVE ENGINEERING & CREATIVE ROLES",
    location: "Remote // Global",
    email: "hello@amaankhan.dev",
    github: "https://github.com/amaankhan-dev",
    linkedin: "https://linkedin.com/in/amaankhan-dev",
    twitter: "https://x.com/amaankhan_dev",
    studioTitle: "STUDIO // 01 — PERSONAL WORKSPACE",
  },

  /**
   * Configurable 3D Studio Left-Wall Decor & Books.
   * Replace poster text or provide `imageUrl` (e.g. "/studio/poster-1.jpg") anytime.
   */
  studioWall: {
    posters: [
      {
        id: "poster-dream",
        title: "STUDIO MANIFESTO",
        lines: ["DREAM.", "PLAN.", "BUILD.", "REPEAT."],
        subtitle: "Wall Poster 01 — Editable in portfolio.ts",
        style: "typography",
      },
      {
        id: "poster-internet",
        title: "DIGITAL ARCHIVE",
        lines: ["THE", "INTERNET", "NEVER", "FORGETS."],
        subtitle: "Wall Poster 02 — Silhouette / Custom Photo Slot",
        style: "silhouette",
      },
      {
        id: "poster-think",
        title: "ENGINEERING ETHOS",
        lines: ["THINK", "DIFFERENT.", "BUILD", "BETTER."],
        subtitle: "Wall Poster 03 — Editable Photo / Art Slot",
        style: "photo-slot",
      },
    ] satisfies StudioPosterConfig[],
    checklist: ["Learn", "Build", "Grow", "Freedom"],
    deskBooks: ["Python", "Systems", "Distributed AI", "Linux"],
    mugText: "JUST ONE MORE LINE...",
  },

  navigation: [
    { id: "hero", label: "STUDIO", code: "00" },
    { id: "about", label: "ABOUT", code: "01" },
    { id: "skills", label: "SKILLS", code: "02" },
    { id: "experience", label: "EXPERIENCE", code: "03" },
    { id: "projects", label: "PROJECTS", code: "04" },
    { id: "achievements", label: "CREDENTIALS", code: "05" },
    { id: "contact", label: "CONTACT", code: "06" },
  ],

  about: {
    eyebrow: "01 // ARCHITECTURAL APPROACH",
    headline: "BEHIND EVERY LINE OF CODE, THERE IS A VISION.",
    lead: "I engineer interactive software systems where resilient backend architecture meets tactile real-time 3D craft.",
    paragraphs: [
      "Working across full-stack engineering, AI-driven workflows, and WebGL spatial interfaces, I design software that communicates structure, depth, and computational clarity.",
      "From modular TypeScript backends and relational storage to custom shaders and interactive 3D rooms, every component is constructed with deliberate restraint and fluid motion.",
    ],
    specifications: [
      { code: "DISCIPLINE", label: "Primary Craft", value: "Full-Stack & Creative 3D" },
      { code: "RUNTIME", label: "Render Engine", value: "Three.js / R3F / WebGL" },
      { code: "CHOREOGRAPHY", label: "Motion Layer", value: "GSAP ScrollTrigger & Lenis" },
      { code: "STATUS", label: "Availability", value: "Editable Placeholder" },
    ],
    principles: [
      {
        index: "01",
        title: "Spatial Composition",
        detail: "Interfaces should breathe with depth, purposeful lighting, and architectural structure rather than boxed chrome.",
      },
      {
        index: "02",
        title: "Systems Precision",
        detail: "Strict TypeScript boundaries, predictable APIs, and GPU-conscious WebGL pipelines engineered for stability.",
      },
      {
        index: "03",
        title: "Narrative Motion",
        detail: "Every transition represents computation in motion—assembling cleanly downward and reversing naturally upward.",
      },
    ],
  },

  skillCategories: [
    {
      id: "frontend",
      label: "FRONTEND",
      code: "01",
      color: "#65FF4F",
      orbitRadius: 3.1,
      description: "Spatial interfaces, reactive component systems, and cross-platform experiences.",
    },
    {
      id: "backend",
      label: "BACKEND",
      code: "02",
      color: "#10B981",
      orbitRadius: 4.0,
      description: "Modular service layers, typed API contracts, and real-time event pipelines.",
    },
    {
      id: "database",
      label: "DATABASE",
      code: "03",
      color: "#A3E635",
      orbitRadius: 4.9,
      description: "Relational data modeling, document stores, and low-latency caching.",
    },
    {
      id: "cloud",
      label: "CLOUD & DEVOPS",
      code: "04",
      color: "#34D399",
      orbitRadius: 5.8,
      description: "Containerized runtimes, cluster orchestration, reverse proxies, and CI/CD.",
    },
    {
      id: "programming",
      label: "PROGRAMMING",
      code: "05",
      color: "#ECF2EE",
      orbitRadius: 6.6,
      description: "Core algorithmic thinking, systems languages, and automation tooling.",
    },
  ] satisfies SkillCategory[],

  skills: [
    {
      id: "react",
      name: "React",
      category: "frontend",
      focus: "UI Architecture",
      summary: "Concurrent UI trees, custom hooks, fiber-conscious rendering, and React Three Fiber integration.",
      capabilities: ["React 19", "Custom Hooks", "R3F Scene Graphs"],
      connections: ["nextjs", "typescript", "javascript"],
      accentColor: "#65FF4F",
    },
    {
      id: "nextjs",
      name: "Next.js",
      category: "frontend",
      focus: "Full-Stack Framework",
      summary: "App Router composition, server/client boundaries, dynamic imports, and static-shell optimization.",
      capabilities: ["App Router", "Dynamic Splitting", "Edge Routing"],
      connections: ["react", "typescript", "nodejs", "docker"],
      accentColor: "#65FF4F",
    },
    {
      id: "javascript",
      name: "JavaScript",
      category: "frontend",
      focus: "Runtime & Graphics",
      summary: "Event-loop mastery, Canvas2D texture generation, WebGL pipelines, and async orchestration.",
      capabilities: ["ES2025+", "Canvas / WebGL", "Async Streams"],
      connections: ["react", "typescript", "nodejs"],
      accentColor: "#65FF4F",
    },
    {
      id: "typescript",
      name: "TypeScript",
      category: "frontend",
      focus: "Type Architecture",
      summary: "Strict type modeling, discriminated unions, and shared full-stack schema contracts.",
      capabilities: ["Strict Typing", "Generics", "Domain Models"],
      connections: ["react", "nextjs", "nestjs", "nodejs"],
      accentColor: "#65FF4F",
    },
    {
      id: "flutter",
      name: "Flutter",
      category: "frontend",
      focus: "Mobile Craft",
      summary: "Cross-platform mobile products with custom painters, smooth physics, and adaptive layouts.",
      capabilities: ["iOS & Android", "Custom Painters", "Fluid Motion"],
      connections: ["rest-apis", "postgresql"],
      accentColor: "#65FF4F",
    },
    {
      id: "nodejs",
      name: "Node.js",
      category: "backend",
      focus: "Service Runtime",
      summary: "Non-blocking I/O services, WebSocket servers, stream pipelines, and worker offloading.",
      capabilities: ["Event Driven", "WebSockets", "Streams"],
      connections: ["expressjs", "nestjs", "redis", "postgresql"],
      accentColor: "#10B981",
    },
    {
      id: "expressjs",
      name: "Express.js",
      category: "backend",
      focus: "REST Services",
      summary: "Lean HTTP microservices, composable middleware chains, and hardened auth gateways.",
      capabilities: ["Middleware", "JWT / OAuth2", "Modular Routes"],
      connections: ["nodejs", "mongodb", "rest-apis"],
      accentColor: "#10B981",
    },
    {
      id: "nestjs",
      name: "NestJS",
      category: "backend",
      focus: "Modular Backend",
      summary: "Structured enterprise APIs with dependency injection, validation pipes, and guards.",
      capabilities: ["DI Modules", "Guards & Pipes", "OpenAPI"],
      connections: ["typescript", "nodejs", "postgresql", "redis"],
      accentColor: "#10B981",
    },
    {
      id: "rest-apis",
      name: "REST APIs",
      category: "backend",
      focus: "Interface Design",
      summary: "Resource-oriented endpoints, idempotency, structured error contracts, and rate limiting.",
      capabilities: ["Contracts", "Pagination", "Caching Headers"],
      connections: ["expressjs", "nestjs", "nginx"],
      accentColor: "#10B981",
    },
    {
      id: "mongodb",
      name: "MongoDB",
      category: "database",
      focus: "Document Store",
      summary: "Flexible document schemas, aggregation pipelines, and compound indexing strategies.",
      capabilities: ["Aggregation", "Indexing", "Schema Design"],
      connections: ["expressjs", "nodejs"],
      accentColor: "#A3E635",
    },
    {
      id: "mysql",
      name: "MySQL",
      category: "database",
      focus: "Relational Store",
      summary: "Normalized relational modeling, ACID transactions, and query plan tuning.",
      capabilities: ["Transactions", "Joins & Views", "Indexing"],
      connections: ["java", "nodejs"],
      accentColor: "#A3E635",
    },
    {
      id: "postgresql",
      name: "PostgreSQL",
      category: "database",
      focus: "Relational + Vector",
      summary: "Advanced CTEs, JSONB indexing, row-level security, and analytical queries.",
      capabilities: ["JSONB & GIN", "RLS Policies", "Transactions"],
      connections: ["nestjs", "nextjs", "python", "redis"],
      accentColor: "#A3E635",
    },
    {
      id: "redis",
      name: "Redis",
      category: "database",
      focus: "In-Memory Layer",
      summary: "High-speed caching, pub/sub messaging, session state, and distributed locks.",
      capabilities: ["Caching", "Pub/Sub", "Rate Limiting"],
      connections: ["nodejs", "nestjs", "postgresql", "docker"],
      accentColor: "#A3E635",
    },
    {
      id: "aws",
      name: "AWS",
      category: "cloud",
      focus: "Cloud Infrastructure",
      summary: "Compute, object storage, CDN distribution, serverless functions, and VPC isolation.",
      capabilities: ["EC2 / ECS", "S3 & CloudFront", "IAM & VPC"],
      connections: ["docker", "kubernetes", "nginx", "cicd"],
      accentColor: "#34D399",
    },
    {
      id: "docker",
      name: "Docker",
      category: "cloud",
      focus: "Containerization",
      summary: "Reproducible multi-stage builds, lean runtime images, and local compose topologies.",
      capabilities: ["Multi-Stage", "Compose", "Isolation"],
      connections: ["kubernetes", "aws", "nginx", "cicd"],
      accentColor: "#34D399",
    },
    {
      id: "kubernetes",
      name: "Kubernetes",
      category: "cloud",
      focus: "Orchestration",
      summary: "Declarative workloads, autoscaling policies, ingress routing, and rolling deployments.",
      capabilities: ["Deployments", "Ingress", "Health Probes"],
      connections: ["docker", "aws", "nginx"],
      accentColor: "#34D399",
    },
    {
      id: "nginx",
      name: "Nginx",
      category: "cloud",
      focus: "Edge & Proxy",
      summary: "Reverse proxying, TLS termination, load balancing, and WebSocket connection upgrades.",
      capabilities: ["Reverse Proxy", "TLS", "Load Balancing"],
      connections: ["docker", "kubernetes", "rest-apis"],
      accentColor: "#34D399",
    },
    {
      id: "cicd",
      name: "CI/CD",
      category: "cloud",
      focus: "Delivery Pipelines",
      summary: "Automated lint, type-check, test gates, and reliable container release workflows.",
      capabilities: ["GitHub Actions", "Automated QA", "Zero-Downtime"],
      connections: ["docker", "aws", "typescript"],
      accentColor: "#34D399",
    },
    {
      id: "cpp",
      name: "C++",
      category: "programming",
      focus: "Systems & Algorithms",
      summary: "Strong foundation in memory-aware compute, STL data structures, and graph algorithms.",
      capabilities: ["STL", "Algorithms", "Performance"],
      connections: ["java", "python"],
      accentColor: "#ECF2EE",
    },
    {
      id: "java",
      name: "Java",
      category: "programming",
      focus: "Object-Oriented Systems",
      summary: "Structured software design, concurrency primitives, and scalable backend services.",
      capabilities: ["OOP Design", "Concurrency", "JVM"],
      connections: ["cpp", "mysql"],
      accentColor: "#ECF2EE",
    },
    {
      id: "python",
      name: "Python",
      category: "programming",
      focus: "Automation & AI Tooling",
      summary: "Scripting, API prototyping, data workflows, and AI/ML integration tooling.",
      capabilities: ["Automation", "AI Workflows", "APIs"],
      connections: ["postgresql", "docker", "cpp"],
      accentColor: "#ECF2EE",
    },
  ] satisfies SkillItem[],

  experience: [
    {
      id: "exp-1",
      nodeCode: "PHASE // 04",
      period: "2025 — PRESENT",
      role: "Creative Full-Stack Engineer (Placeholder)",
      company: "Independent Studio / Placeholder Co.",
      location: "Remote",
      mode: "Editable Entry",
      summary:
        "Designing and engineering interactive web applications combining Next.js App Router, Three.js spatial environments, and scalable TypeScript backends.",
      highlights: [
        "Built custom WebGL + GSAP interactive product showcases optimized for desktop and mobile.",
        "Architected modular APIs backed by PostgreSQL, Redis, and containerized cloud deployments.",
      ],
      stack: ["Next.js", "TypeScript", "Three.js", "NestJS", "PostgreSQL", "AWS"],
    },
    {
      id: "exp-2",
      nodeCode: "PHASE // 03",
      period: "2023 — 2025",
      role: "Full-Stack Software Engineer (Placeholder)",
      company: "Cloud Systems Lab (Placeholder)",
      location: "Hybrid",
      mode: "Editable Entry",
      summary:
        "Developed full-stack web platforms, real-time collaborative workflows, and containerized service infrastructure.",
      highlights: [
        "Implemented Node.js and Express/NestJS microservices with structured caching and telemetry.",
        "Crafted fluid interactive frontends with React, TypeScript, and choreographed scroll motion.",
      ],
      stack: ["React", "Node.js", "Docker", "Nginx", "Redis", "MongoDB"],
    },
    {
      id: "exp-3",
      nodeCode: "PHASE // 02",
      period: "2022 — 2023",
      role: "Frontend & Mobile Developer (Placeholder)",
      company: "Interactive Product Studio (Placeholder)",
      location: "Remote",
      mode: "Editable Entry",
      summary:
        "Delivered responsive web interfaces and cross-platform Flutter applications with custom animation systems.",
      highlights: [
        "Built reusable TypeScript UI primitives and motion choreography across web and mobile.",
        "Integrated RESTful backend services and relational MySQL data workflows.",
      ],
      stack: ["React", "Flutter", "TypeScript", "GSAP", "Express.js", "MySQL"],
    },
    {
      id: "exp-4",
      nodeCode: "PHASE // 01",
      period: "2021 — 2022",
      role: "Foundations & Systems Builder (Placeholder)",
      company: "Open Source & Academic Projects",
      location: "Global",
      mode: "Editable Entry",
      summary:
        "Focused on core computer science, data structures in C++ & Java, Python automation, and early WebGL shader experiments.",
      highlights: [
        "Explored procedural 3D graphics, custom GLSL shaders, and interactive browser physics.",
        "Built developer CLI utilities and algorithmic problem-solving foundations.",
      ],
      stack: ["C++", "Java", "Python", "JavaScript", "Three.js"],
    },
  ] satisfies ExperienceItem[],

  projects: [
    {
      id: "nebula-os",
      index: "01",
      title: "NEBULA SPATIAL OS",
      subtitle: "Interactive Browser Spatial Environment",
      category: "3D ARCHITECTURE",
      year: "2026",
      summary:
        "An experimental spatial workspace built with React Three Fiber and custom shaders—exploring tactile window depth, camera choreography, and fluid 60fps interaction.",
      architectureNote:
        "Modular R3F scene graph with adaptive pixel-ratio scaling, custom GLSL Fresnel glass surfaces, and GSAP timeline synchronization.",
      stack: ["Next.js", "Three.js", "GLSL", "TypeScript", "GSAP"],
      githubUrl: "https://github.com/amaankhan-dev",
      liveUrl: "https://amaankhan.dev",
      accent: "#65FF4F",
      artifactType: "spatial-os",
    },
    {
      id: "synapse-flow",
      index: "02",
      title: "SYNAPSE FLOW",
      subtitle: "Visual Pipeline & Event Orchestrator",
      category: "AI + FULL-STACK SYSTEM",
      year: "2025",
      summary:
        "A node-based orchestration interface for composing asynchronous AI workflows, inspecting execution traces, and streaming live state updates.",
      architectureNote:
        "NestJS event bus backed by PostgreSQL & Redis pub/sub, paired with a smooth interactive canvas editor.",
      stack: ["React", "NestJS", "PostgreSQL", "Redis", "Python"],
      githubUrl: "https://github.com/amaankhan-dev",
      liveUrl: "https://amaankhan.dev",
      accent: "#10B981",
      artifactType: "neural-flow",
    },
    {
      id: "hyperion-mesh",
      index: "03",
      title: "HYPERION MESH",
      subtitle: "Container Topology & Edge Explorer",
      category: "CLOUD INFRASTRUCTURE",
      year: "2025",
      summary:
        "An architectural visualizer for inspecting multi-service Docker & Kubernetes topologies, Nginx edge routes, and deployment pipelines.",
      architectureNote:
        "Containerized Node.js aggregator streaming live cluster snapshots behind Nginx TLS termination.",
      stack: ["Next.js", "Node.js", "Kubernetes", "Docker", "AWS"],
      githubUrl: "https://github.com/amaankhan-dev",
      liveUrl: "https://amaankhan.dev",
      accent: "#A3E635",
      artifactType: "cluster-lattice",
    },
    {
      id: "vortex-atelier",
      index: "04",
      title: "VORTEX ATELIER",
      subtitle: "Editorial Flagship & Flutter Companion",
      category: "WEB + MOBILE",
      year: "2024",
      summary:
        "A unified editorial web flagship and mobile companion designed around tactile typography, magnetic gestures, and resilient REST APIs.",
      architectureNote:
        "Shared TypeScript domain contracts with Express.js & MongoDB powering both Next.js and Flutter clients.",
      stack: ["Flutter", "TypeScript", "Express.js", "MongoDB", "Nginx"],
      githubUrl: "https://github.com/amaankhan-dev",
      liveUrl: "https://amaankhan.dev",
      accent: "#34D399",
      artifactType: "studio-diptych",
    },
  ] satisfies ProjectItem[],

  achievements: [
    {
      id: "edu-1",
      type: "education",
      badge: "EDUCATION // B.TECH",
      title: "Bachelor of Technology in Computer Science (Placeholder)",
      organization: "University / Institute Name (Editable)",
      period: "2020 — 2024",
      description:
        "Core focus on computer systems, algorithms (C++/Java), database architecture, and interactive graphics.",
      status: "GRADUATED // PLACEHOLDER",
    },
    {
      id: "ach-1",
      type: "achievement",
      badge: "MILESTONE // BUILDATHON",
      title: "Engineering Innovation Recognition (Placeholder)",
      organization: "Technical Showcase / Hackathon (Editable)",
      period: "2025",
      description:
        "Placeholder entry for notable competition awards, open-source recognition, or featured technical builds.",
      status: "EDITABLE PLACEHOLDER",
    },
    {
      id: "ach-2",
      type: "certification",
      badge: "CREDENTIAL // CLOUD",
      title: "Cloud & Container Architecture Track (Placeholder)",
      organization: "Cloud Certification Body (Editable)",
      period: "2024",
      description:
        "Placeholder entry for AWS, Kubernetes, or systems architecture certifications and verified credentials.",
      status: "EDITABLE PLACEHOLDER",
    },
    {
      id: "ach-3",
      type: "achievement",
      badge: "CONTRIBUTION // OSS",
      title: "Open-Source & Creative Web Contributions (Placeholder)",
      organization: "Developer Community (Editable)",
      period: "2024 — 2025",
      description:
        "Placeholder entry for published libraries, WebGL experiments, or notable community engineering work.",
      status: "EDITABLE PLACEHOLDER",
    },
  ] satisfies AchievementItem[],
} as const;
