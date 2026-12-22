export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  bullets: string[];
  tags: string[];
}

export interface ProjectItem {
  title: string;
  subtitle: string;
  summary: string;
  equation?: string;
  equationCaption?: string;
  highlight: string;
  highlights: string[];
  pipeline: string[];
  tags: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const SITE = {
  name: "Giovanni Santos Scalabrin",
  shortName: "Giovanni Scalabrin",
  handle: "gsscala",
  domain: "gsscala.com",
  email: "gsscalabr@protonmail.com",
  github: "https://github.com/gsscala",
  linkedin: "https://linkedin.com/in/gsscala",
  cvPath: "/cv.pdf",
  role: "Software Engineer & AI Researcher",
  tagline:
    "CS undergraduate at UNICAMP (#1/97) building autonomous backend systems, graph analysis pipelines, and applied ML at Amazon and Nubank.",
};

export const QUICK_FACTS = [
  { label: "University", value: "UNICAMP (#1/97)" },
  { label: "GPA", value: "3.8 / 4.0" },
  { label: "Contest", value: "ICPC Regional Gold (MPP 2025)" },
  { label: "Focus", value: "Backend, AI Agents, Graph ML" },
];

export const METRICS: MetricItem[] = [
  {
    value: "1,400 hrs",
    label: "Projected engineering time saved",
    detail: "Autonomous on-call ticket agent built at Amazon, designed to handle half the team queue (460 tickets) over two years.",
  },
  {
    value: "85% faster",
    label: "Graph query runtimes",
    detail: "Optimized O(1) edge lookups and multiprocessing across 35k+ transactions at Nubank, cutting compute usage by 60%.",
  },
  {
    value: "72k",
    label: "Interactions scored in under 5 hours",
    detail: "Benchmarked 36 open-source LLMs and deployed a 12B model for high-throughput scoring at Nubank.",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: "Amazon",
    role: "Software Development Engineer Intern",
    period: "Mar 2026 - Present",
    bullets: [
      "Built an autonomous AI agent to resolve on-call tickets, projected to handle half the team's queue (460 tickets) and save 1,400 engineering hours over 2 years.",
      "Automated production bug fixes that avoided 170 SLA breaches, cleared a ticket stuck for 25 days in 24 minutes, and raised weekly test pass rates from 65% to 90% (71% fewer flaky failures).",
      "Directed backend launch automation for 3 new Amazon fulfillment centers in Brazil with an AWS Lambda microservice that cut weeks of manual setup.",
      "Automated seller tax-rule generation across Java and React/TypeScript, eliminating tax configuration errors across 27 states and turning new state onboarding into a 5-minute config change.",
    ],
    tags: ["Java", "React", "TypeScript", "AWS Lambda", "AI Agents"],
  },
  {
    company: "Nubank",
    role: "AI Researcher (Part-time undergraduate research)",
    period: "Mar 2025 - Present",
    bullets: [
      "Built a graph analysis pipeline that detected collusive fraud rings accounting for 20% of all defaults across 35k+ transactions, improving ring detection by 22%.",
      "Reduced graph query runtimes by 85% and cut compute usage by 60% on 35k+ transactions using O(1) edge lookups and Python multiprocessing.",
      "Benchmarked 36 open-source LLMs on accuracy and throughput, then deployed a 12B model that scored 72k user interactions in under 5 hours.",
      "Built a DFS scraper that extracted 72k comments across 31k accounts while keeping full thread context, reducing API runtime by 76%.",
    ],
    tags: ["Python", "Graph ML", "Open-Source LLMs", "Multiprocessing"],
  },
  {
    company: "TotalEnergies",
    role: "Data Science Researcher (Part-time undergraduate research)",
    period: "Jul 2025 - Dec 2025",
    bullets: [
      "Trained an ensemble of decision trees (XGBoost) to estimate battery State of Health (SoH), achieving an R^2 score of 0.94.",
      "Built a battery analytics dataset that cut data storage footprints by 50% using HDF5 and Parquet binary serialization.",
      "Refactored legacy simulation scripts into a modular Python framework, improving code reuse and cutting synthetic data generation time by 21%.",
    ],
    tags: ["Python", "XGBoost", "HDF5", "Parquet"],
  },
];

export const FEATURED_PROJECT: ProjectItem = {
  title: "Physics-Informed Digital Twin for Battery Analytics",
  subtitle: "Real-Time MLOps & Scientific Machine Learning",
  summary:
    "Estimates battery State of Charge (SoC) by combining physical modeling with neural networks and a streaming data pipeline.",
  equation: "dSoC(t)/dt = -I(t) / C",
  equationCaption: "Embedded into a custom PyTorch Autograd loss function",
  highlight: "17% more accurate than standard neural networks during simulated sensor glitches",
  highlights: [
    "Used PyTorch and PyBaMM to predict battery State of Charge with physical fidelity.",
    "Embedded the charge differential equation directly into a custom Autograd loss function.",
    "Engineered a streaming pipeline with Apache Kafka ingestion and Apache Spark moving averages.",
  ],
  pipeline: ["PyBaMM", "Apache Kafka", "Apache Spark", "PyTorch PINN"],
  tags: ["PyTorch", "PyBaMM", "Apache Kafka", "Apache Spark", "MLOps"],
};

export const EDUCATION = {
  school: "State University of Campinas (UNICAMP)",
  degree: "B.S. in Computer Science",
  period: "Feb 2024 - Dec 2027",
  rank: "Ranked #1/97",
  gpa: "GPA 3.8 / 4.0",
  award: "Gold Medal at Regional ICPC-style Programming Contest (MPP 2025) in C++.",
  coursework: [
    "Data Structures",
    "Algorithms & Complexity",
    "Operating Systems",
    "Distributed Systems",
    "Computer Architecture",
  ],
};

export const SKILLS: SkillGroup[] = [
  {
    category: "Languages",
    items: ["Python", "Java", "C++", "SQL", "TypeScript", "Bash"],
  },
  {
    category: "AI & ML",
    items: [
      "PyTorch",
      "TensorFlow",
      "Scikit-learn",
      "XGBoost",
      "LangChain",
      "RAG",
      "Agentic Workflows",
      "Pandas",
      "NumPy",
    ],
  },
  {
    category: "Cloud & DevOps",
    items: [
      "AWS (S3, SQS, Lambda, EKS, SageMaker, EC2)",
      "Docker",
      "Kubernetes",
      "CI/CD",
    ],
  },
  {
    category: "Systems & Data",
    items: [
      "PostgreSQL",
      "MySQL",
      "DynamoDB",
      "MongoDB",
      "REST APIs",
      "gRPC",
      "Microservices",
      "Git",
      "Linux",
      "React.js",
      "Node.js",
    ],
  },
];
