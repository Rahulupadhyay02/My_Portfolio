/**
 * Every fact on the site lives in this file.
 *
 * Sources: the three résumés (AI/ML, SDE, Full-stack) and the public
 * repositories at github.com/Rahulupadhyay02. Nothing here is invented —
 * if you add something, keep it that way.
 *
 * Note: the résumés use "Rahul Kumar"; the GitHub profile uses
 * "Rahul Upadhyay". Change `name` below if you prefer the other.
 */

export const profile = {
  name: "Rahul Kumar",
  shortName: "Rahul",
  role: "AI/ML engineer and full-stack developer",
  headline: "I build AI systems that show their work.",
  intro:
    "AI/ML and full-stack engineer, studying Computer Science at BML Munjal University (class of 2027). I build computer vision models, LLM applications and the software around them — and I make their decisions inspectable.",
  availability: "Open to internships and placements",
  focus: ["Computer vision", "LLM applications and RAG", "Full-stack engineering"],
  email: "rahulupadhyay3640@gmail.com",
  github: "https://github.com/Rahulupadhyay02",
  githubUser: "Rahulupadhyay02",
  linkedin: "https://www.linkedin.com/in/rahul-upadhyay02/",
  resumes: [
    { label: "AI/ML résumé", href: "/resume/Rahul-Kumar-AI-ML-Resume.pdf", primary: true },
    { label: "Software engineering résumé", href: "/resume/Rahul-Kumar-SDE-Resume.pdf" },
    { label: "Full-stack résumé", href: "/resume/Rahul-Kumar-Full-Stack-Resume.pdf" },
  ],
};

/** Friendlier names for repositories whose slugs are hard to read. */
export const repoDisplayNames: Record<string, string> = {
  "Hire-SENSE": "HireSense",
  "IT_infra_MON": "IT Infrastructure Monitoring",
  "Fine-Tunning---Multi-Style-AI-Writer-based-": "Multi-Style AI Writer",
  "RAG-Web-Dashboard-Documents-Q-A": "EduRAG",
  "Top-1-Highly-Cited-Papers": "Top 1% Highly Cited Papers",
  "crewai-startup-evaluator": "CrewAI Startup Evaluator",
  "Insurance-Claim-Management-System": "Insurance Claim Management System",
  "Education-vs-Employment-Trends-in-India": "Education vs Employment Trends in India",
  "Where-is-my-Samaan": "WhereIsMySamaan",
  "MonitoringAgentGUI": "MonitoringAgentGUI",
};

export const about = [
  "Most of what I build sits where machine learning meets ordinary software. A model only becomes useful once there's an API, a database and an interface around it — so I build all three.",
  "My internship at OMAX Autos was on the infrastructure side: a monitoring dashboard and a Windows telemetry agent. It made me care about the unglamorous parts — polling, failure states, what the UI does when a service is down.",
  "Right now I'm going deeper into LLM applications and agent workflows: retrieval pipelines, tool calling and multi-agent setups.",
];

/** Patterns that repeat across the projects — each backed by real code. */
export const principles = [
  {
    title: "Make the score explainable",
    text: "HireSense breaks every match into weighted factors the recruiter can edit. The claims engine attaches sub-factor evidence to every risk score.",
  },
  {
    title: "Plan for the model being down",
    text: "The claims engine falls back to a local heuristic when the LLM is unreachable; HireSense degrades gracefully without Whisper; the style writer returns a deterministic answer when Gemini fails.",
  },
  {
    title: "Measure before claiming",
    text: "HireSense ships with a 51-case evaluation benchmark against human raters. FoodGuard was tuned to a false-positive ceiling, not just accuracy.",
  },
];

export type ProjectLink = { label: string; href: string };

export type Project = {
  id: string;
  name: string;
  kind: string;
  summary: string;
  problem: string;
  approach: string[];
  /** Concise technical notes, shown in the expandable panel. */
  notes: { term: string; detail: string }[];
  stack: string[];
  /** One line for the hero index and compact cards. */
  teaser: string;
  /** The verifiable result, shown prominently. */
  outcome: string;
  /** Optional measured results (only from the repo). */
  metrics?: { value: string; label: string }[];
  /** Optional real screenshot in /public/projects — replaces the illustrated preview. */
  image?: string;
  links: ProjectLink[];
  /** Shown when there is no public repository. */
  linkNote?: string;
};

export const projects: Project[] = [
  {
    id: "hiresense",
    teaser: "Explainable hiring AI, live on Vercel",
    outcome: "Deployed, with an evaluation benchmark of 51 AI test cases checked against human raters.",
    metrics: [
      { value: "0.703", label: "Mean F1 for résumé skill extraction (precision 0.829)" },
      { value: "0.915", label: "Pearson r between AI and human scores, 32 pairs" },
      { value: "51", label: "AI test cases in the repo's benchmark" },
    ],
    name: "HireSense",
    kind: "AI-assisted hiring platform",
    summary:
      "A two-sided hiring platform that parses résumés, scores candidate–job fit with an explainable, recruiter-editable formula, and turns interview recordings into communication feedback.",
    problem:
      "Screening tools tend to hand recruiters an opaque score. HireSense treats AI as decision support: every number breaks down into factors, and the recruiter makes the final call.",
    approach: [
      "PDF résumés are parsed into a structured profile — sections, contact details, education, experience, projects — with skills normalised against a canonical taxonomy.",
      "Match scores are a weighted formula the recruiter can edit (default: skills 45, experience 20, projects 20, requirements 15), with a gap analysis of missing versus matched skills.",
      "Interview audio is transcribed with Whisper, then measured for speaking pace, filler-word rate, pauses and STAR-style answer structure.",
      "Deliberately avoids facial-emotion analysis; the repo documents the bias rationale and known limitations.",
    ],
    notes: [
      { term: "Pipeline", detail: "PDF → text extraction → section segmentation → skill normalisation → weighted match + gap analysis → unified report with human review." },
      { term: "Speech", detail: "Local Whisper model, lazy-loaded and cached, with ffmpeg audio extraction for video uploads and a graceful fallback when the model isn't installed." },
      { term: "Evaluation", detail: "Benchmark in the repo: 51 AI test cases. Résumé skill extraction reached mean F1 0.703 (precision 0.829, recall 0.645); AI vs human scoring correlated at Pearson r 0.915 across 32 comparisons." },
      { term: "Engineering", detail: "FastAPI + SQLAlchemy + PostgreSQL, JWT/bcrypt role-based auth, audit logs, pytest suites for auth, matching and responsible-AI checks, Docker Compose with Postgres and Redis." },
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Whisper", "React", "Vite", "Tailwind CSS", "Docker"],
    links: [
      { label: "Live demo", href: "https://hire-sense-rho.vercel.app" },
      { label: "Repository", href: "https://github.com/Rahulupadhyay02/Hire-SENSE" },
    ],
  },
  {
    id: "foodguard",
    teaser: "Forensic vision on 191K+ food images",
    outcome: "False-positive rate held at or below 5% on genuine photos.",
    name: "FoodGuard",
    kind: "Deep-learning image forensics",
    summary:
      "A 4-class forensic vision model that separates genuine food photos from AI-manipulated and tampered ones, built for food-fraud detection.",
    problem:
      "Generative inpainting makes a convincing edit to a food photo trivial. A detector is only usable if it rarely flags genuine photos, so the system was held to a false-positive rate of 5% or lower.",
    approach: [
      "Built a synthetic fraud dataset by running RealVisXL V4.0 SDXL inpainting over a corpus of 191,000+ real food images.",
      "Trained an EfficientNet-B3 classifier in PyTorch with modular training and evaluation pipelines and heavy data augmentation.",
      "Calibrated the decision threshold so the false-positive rate stays at or below 5%.",
    ],
    notes: [
      { term: "Model", detail: "EfficientNet-B3 backbone with a 4-class classification head, trained with heavy augmentation." },
      { term: "Data", detail: "191K+ real images, with synthetic tampered counterparts generated through SDXL inpainting (RealVisXL V4.0)." },
      { term: "Operating point", detail: "Threshold calibrated to keep false positives at ≤ 5%." },
    ],
    stack: ["Python", "PyTorch", "EfficientNet-B3", "SDXL inpainting", "Computer vision"],
    links: [],
    linkNote: "Code isn't public yet — happy to walk through it in an interview.",
  },
  {
    id: "claims",
    teaser: "LLM + anomaly risk engine for claims",
    outcome: "Every risk score carries its evidence: 45% history anomaly, 55% LLM reading, with a heuristic fallback.",
    name: "Insurance Claim Management System",
    kind: "Full-stack platform with a hybrid risk engine",
    summary:
      "An insurance portal for customers, policies and claims, with a dual-branch risk engine that combines statistical anomaly analysis with LLM reading of the claim text.",
    problem:
      "A single LLM call can label a claim, but it can't reliably reason over a customer's claim history, and regulators want auditable numbers. The engine splits the job in two.",
    approach: [
      "Branch one scores the customer's history: claim frequency, amount patterns, timing and treatment patterns.",
      "Branch two sends the claim description to an LLM on Groq for semantic and credibility analysis, returning structured JSON evidence.",
      "The final score blends 45% anomaly and 55% LLM evidence, maps to Low / Medium / High, and recommends Normal processing, adjuster Review or Investigation.",
      "Falls back to a local heuristic when the LLM is unreachable, so claims never stall.",
    ],
    notes: [
      { term: "Backend", detail: "Java 21, Spring Boot 3, MySQL; layered controllers, services, repositories and DTOs with global exception handling and request validation." },
      { term: "Inference", detail: "Groq OpenAI-compatible chat completions with a list of fallback models, then a deterministic heuristic if all fail." },
      { term: "Testing", detail: "Unit tests for the anomaly and risk engine; Postman collection for the REST API." },
    ],
    stack: ["Java", "Spring Boot", "MySQL", "React", "Groq LLM API", "REST"],
    links: [{ label: "Repository", href: "https://github.com/Rahulupadhyay02/Insurance-Claim-Management-System" }],
  },
  {
    id: "edurag",
    teaser: "RAG over course PDFs, with sources shown",
    outcome: "Answers come with the chunks they used and their timings; runs fully offline in local mode.",
    name: "EduRAG",
    kind: "Retrieval-augmented course assistant",
    summary:
      "Upload course PDFs and ask questions grounded in them. The UI shows the retrieved chunks and timing for every answer, so you can see why it said what it said.",
    problem:
      "Students asking an LLM about their own course material get confident answers that aren't in the material. Grounding answers in retrieved chunks, and showing them, fixes both problems.",
    approach: [
      "Ingests PDFs, splits them with configurable chunk sizes (300, 800 or 1,500) and embeds them with Gemini or a local MiniLM model.",
      "Retrieves the most similar chunks and injects them as context for Groq Llama 3.1 8B or a local GPT-2 pipeline.",
      "Every response reports total, retrieval and generation time, which makes the configurations easy to compare.",
    ],
    notes: [
      { term: "Retrieval", detail: "LangChain text splitter, similarity retrieval over an in-memory vector store (FAISS/Chroma behaviour is simulated in this version)." },
      { term: "Local mode", detail: "Runs fully offline with @xenova/transformers for both embeddings and generation." },
    ],
    stack: ["TypeScript", "React", "Express", "LangChain", "Gemini embeddings", "Groq", "Transformers.js"],
    links: [{ label: "Repository", href: "https://github.com/Rahulupadhyay02/RAG-Web-Dashboard-Documents-Q-A" }],
  },
  {
    id: "stylewriter",
    teaser: "LoRA fine-tuning for tone",
    outcome: "A LoRA-tuned distilgpt2 pipeline next to a Gemini-backed web app, with baseline comparison.",
    name: "Multi-Style AI Writer",
    kind: "LoRA fine-tuning and style-controlled generation",
    summary:
      "A writing tool that rewrites prompts in seven tones, paired with a separate Python pipeline that fine-tunes a small language model for style with LoRA.",
    problem:
      "Prompting alone gives inconsistent tone. The project compares an API model with a locally fine-tuned one, and shows styled output beside a neutral baseline.",
    approach: [
      "Generates a synthetic, style-labelled dataset, tokenises it and fine-tunes distilgpt2 with PEFT/LoRA.",
      "Serves local inference through FastAPI; the web app uses Gemini through an Express server that keeps the API key off the client.",
      "Comparison mode returns a styled and a baseline answer side by side, with a deterministic fallback when the model is unavailable.",
    ],
    notes: [
      { term: "Training", detail: "distilgpt2 + LoRA (alpha 32, dropout 0.05), 5 epochs at learning rate 2e-4 with Hugging Face Trainer." },
    ],
    stack: ["Python", "PyTorch", "Transformers", "PEFT / LoRA", "FastAPI", "React", "Express", "Gemini API"],
    links: [{ label: "Repository", href: "https://github.com/Rahulupadhyay02/Fine-Tunning---Multi-Style-AI-Writer-based-" }],
  },
  {
    id: "itmon",
    teaser: "Internship: monitoring dashboard + agent",
    outcome: "Deployed dashboard; the C# agent tracks 21 Windows system metrics.",
    name: "IT Infrastructure Monitoring",
    kind: "Dashboard and Windows agent, built during my internship",
    summary:
      "A React dashboard for server health, tickets, assets and patch compliance, fed by a Python collector and a native C# Windows agent that tracks 21 system metrics.",
    problem:
      "Health checks and inventory audits at OMAX were manual. Centralising telemetry in one dashboard made system health visible and removed the spreadsheet step.",
    approach: [
      "Flask API with psutil and WMI collects CPU, memory, disk, network and process data; Firebase stores and syncs it.",
      "React + TypeScript dashboard with Recharts views, ticketing, asset inventory, scheduled jobs and PDF report export.",
      "MonitoringAgentGUI (C#, WinForms, .NET 8) reads SMART disk health, security event logs, patches, USB devices, RDP sessions, open ports and firewall state.",
    ],
    notes: [
      { term: "Data flow", detail: "Agents and collectors poll the host → Flask REST API → Firebase → dashboard with custom polling hooks." },
    ],
    stack: ["TypeScript", "React", "Python", "Flask", "Firebase", "C#", ".NET", "WMI"],
    links: [
      { label: "Live demo", href: "https://it-dashv1.vercel.app" },
      { label: "Dashboard repo", href: "https://github.com/Rahulupadhyay02/IT_infra_MON" },
      { label: "Agent repo", href: "https://github.com/Rahulupadhyay02/MonitoringAgentGUI" },
    ],
  },
];

export const otherWork = [
  {
    name: "CrewAI Startup Evaluator",
    description: "Two CrewAI agents run in sequence: an analyst writes a feasibility report with SWOT and risks, a consultant turns it into an investor pitch. CLI and Streamlit UI.",
    stack: "Python, CrewAI, Streamlit",
    href: "https://github.com/Rahulupadhyay02/crewai-startup-evaluator",
  },
  {
    name: "Education vs Employment Trends in India",
    description: "Exploratory analysis of education growth against employability, then Logistic Regression, Random Forest and Gradient Boosting models in scikit-learn pipelines, compared with ROC curves and permutation importance.",
    stack: "Python, Pandas, scikit-learn, Seaborn",
    href: "https://github.com/Rahulupadhyay02/Education-vs-Employment-Trends-in-India",
  },
  {
    name: "WhereIsMySamaan",
    description: "Native Android app for cataloguing belongings, with tags, photo uploads, voice memos and location sharing.",
    stack: "Java, Android SDK, Firebase",
    href: "https://github.com/Rahulupadhyay02/Where-is-my-Samaan",
  },
];

export const experience = {
  org: "OMAX Autos Ltd",
  role: "IT Intern, infrastructure management and automation",
  type: "Internship",
  place: "Gurugram, India",
  period: "Jun 2025 – Jul 2025",
  points: [
    "Built a centralised IT infrastructure monitoring dashboard in React with Flask REST APIs and Firebase, giving real-time visibility into server and network health.",
    "Wrote a native Windows monitoring agent in C# using WMI to automate hardware and software telemetry, patch-compliance tracking and asset inventory.",
    "Automated health diagnostics and asset tracking, replacing manual inventory audits.",
    "Worked with the IT team on server security monitoring in an agile workflow.",
  ],
  links: [
    { label: "Dashboard", href: "https://github.com/Rahulupadhyay02/IT_infra_MON" },
    { label: "Windows agent", href: "https://github.com/Rahulupadhyay02/MonitoringAgentGUI" },
  ],
};

export const research = {
  title: "Top 1% highly cited India-affiliated papers",
  kind: "Research and analytics",
  summary:
    "Analysed 3.58 million India-affiliated papers from Scopus (1947–2024), isolating the top 1% most-cited — 29,556 records — to study citation networks, institutional influence, and how team size and domestic versus international collaboration relate to self-citation.",
  finding:
    "The data shows research impact growing sharply after 2000, and quantifies how self-citations concentrate across decades.",
  reference: {
    label: "Builds on arXiv:2503.13460 (Sharma & Khurana)",
    href: "https://arxiv.org/abs/2503.13460",
  },
  repo: "https://github.com/Rahulupadhyay02/Top-1-Highly-Cited-Papers",
};

export const education = {
  school: "BML Munjal University",
  degree: "B.Tech in Computer Science and Engineering",
  period: "2023 – 2027",
  cgpa: 7.34,
  cgpaScale: 10,
  classXII: "79.2%",
  classX: "85%",
};

/**
 * Certifications, competitions, sports, awards. Add verified items here;
 * the list renders in the Experience section only when it has entries.
 */
export const achievements: { title: string; detail: string; year?: string }[] = [];

export type SkillGroup = { name: string; folder: string; items: { label: string; usedIn?: string[] }[] };

export const skills: SkillGroup[] = [
  {
    name: "Programming languages",
    folder: "languages",
    items: [
      { label: "Python", usedIn: ["HireSense", "FoodGuard", "Multi-Style AI Writer", "Top 1% papers"] },
      { label: "Java", usedIn: ["Insurance claims", "WhereIsMySamaan"] },
      { label: "TypeScript", usedIn: ["EduRAG", "IT monitoring", "Multi-Style AI Writer"] },
      { label: "JavaScript", usedIn: ["HireSense", "Insurance claims"] },
      { label: "C#", usedIn: ["IT monitoring agent"] },
      { label: "C++" },
      { label: "Kotlin" },
      { label: "SQL", usedIn: ["HireSense", "Insurance claims"] },
      { label: "Shell" },
    ],
  },
  {
    name: "AI and machine learning",
    folder: "ml",
    items: [
      { label: "PyTorch", usedIn: ["FoodGuard", "Multi-Style AI Writer"] },
      { label: "scikit-learn", usedIn: ["Education vs Employment"] },
      { label: "CNNs / EfficientNet", usedIn: ["FoodGuard"] },
      { label: "Computer vision", usedIn: ["FoodGuard"] },
      { label: "Feature engineering" },
      { label: "Model evaluation", usedIn: ["HireSense", "FoodGuard"] },
    ],
  },
  {
    name: "LLM and AI engineering",
    folder: "llm",
    items: [
      { label: "RAG", usedIn: ["EduRAG"] },
      { label: "Embeddings and vector search", usedIn: ["EduRAG"] },
      { label: "LoRA fine-tuning", usedIn: ["Multi-Style AI Writer"] },
      { label: "Hugging Face Transformers", usedIn: ["Multi-Style AI Writer"] },
      { label: "AI agents / CrewAI", usedIn: ["CrewAI Startup Evaluator"] },
      { label: "LLM APIs (Groq, Gemini)", usedIn: ["Insurance claims", "EduRAG"] },
      { label: "Speech-to-text (Whisper)", usedIn: ["HireSense"] },
      { label: "Prompt engineering" },
    ],
  },
  {
    name: "Data science",
    folder: "data",
    items: [
      { label: "Pandas", usedIn: ["Top 1% papers", "Education vs Employment"] },
      { label: "NumPy", usedIn: ["Top 1% papers", "Education vs Employment"] },
      { label: "Matplotlib / Seaborn", usedIn: ["Top 1% papers", "Education vs Employment"] },
      { label: "EDA", usedIn: ["Education vs Employment", "Top 1% papers"] },
      { label: "Classification and ensembles", usedIn: ["Education vs Employment"] },
    ],
  },
  {
    name: "Backend",
    folder: "backend",
    items: [
      { label: "FastAPI", usedIn: ["HireSense"] },
      { label: "Spring Boot", usedIn: ["Insurance claims"] },
      { label: "Flask", usedIn: ["IT monitoring"] },
      { label: "Node.js / Express", usedIn: ["EduRAG", "Multi-Style AI Writer"] },
      { label: "REST API design", usedIn: ["HireSense", "Insurance claims", "EduRAG"] },
    ],
  },
  {
    name: "Frontend",
    folder: "frontend",
    items: [
      { label: "React", usedIn: ["HireSense", "IT monitoring", "EduRAG"] },
      { label: "Tailwind CSS", usedIn: ["HireSense", "EduRAG", "IT monitoring"] },
      { label: "Vite", usedIn: ["HireSense", "EduRAG", "IT monitoring"] },
      { label: "Android (Java)", usedIn: ["WhereIsMySamaan"] },
    ],
  },
  {
    name: "Databases",
    folder: "databases",
    items: [
      { label: "PostgreSQL", usedIn: ["HireSense"] },
      { label: "MySQL", usedIn: ["Insurance claims"] },
      { label: "MongoDB" },
      { label: "Firebase", usedIn: ["IT monitoring", "WhereIsMySamaan"] },
    ],
  },
  {
    name: "Infrastructure and tools",
    folder: "infra",
    items: [
      { label: "Docker", usedIn: ["HireSense"] },
      { label: "AWS (EC2, S3, CloudWatch, Lambda)" },
      { label: "Git and Linux" },
    ],
  },
  {
    name: "Core computer science",
    folder: "foundations",
    items: [
      { label: "Data structures and algorithms" },
      { label: "OOP" },
      { label: "DBMS" },
      { label: "Operating systems" },
      { label: "Computer networks" },
      { label: "System design" },
    ],
  },
];
