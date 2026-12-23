export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string;
}

export interface RepositoryItem {
  name: string;
  url: string;
  language: string;
  stars?: number;
  summary: string;
}

export interface SkillRow {
  category: string;
  items: string;
}

export const SITE = {
  name: "Giovanni Santos Scalabrin",
  shortName: "Giovanni Scalabrin",
  monogram: "GS",
  handle: "gsscala",
  domain: "gsscala.com",
  location: "Campinas, São Paulo, Brazil",
  citizenship: "US & Brazil (Dual)",
  email: "gsscalabr@protonmail.com",
  github: "https://github.com/gsscala",
  linkedin: "https://www.linkedin.com/in/gsscala",
  cvPath: "/cv.pdf",
  role: "Software Engineer & AI Researcher",
  intro:
    "Dual US and Brazilian citizen studying Computer Science at UNICAMP (#1/97). I build backend automation and agentic tooling at Amazon, research graph fraud detection and open-weight LLMs at Nubank, and study signed complex networks at UNICAMP's Institute of Computing.",
};

export const SECTIONS = [
  { id: "overview", index: "01", label: "Overview" },
  { id: "experience", index: "02", label: "Experience" },
  { id: "research", index: "03", label: "Research" },
  { id: "engineering", index: "04", label: "Engineering" },
  { id: "education", index: "05", label: "Education" },
] as const;

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: "Amazon",
    role: "Software Development Engineer Intern",
    period: "Mar 2026 - Present",
    location: "Fulfillment by Amazon, Brazil",
    summary:
      "Backend automation, tax-rule infrastructure, and internal agentic tooling for Fulfillment by Amazon.",
    highlights: [
      "Built an autonomous AI agent to resolve on-call tickets, projected to handle half the team's queue (460 tickets) and save 1,400 engineering hours over two years.",
      "Automated production bug fixes that avoided 170 SLA breaches, cleared a ticket stuck for 25 days in 24 minutes, and lifted weekly test pass rates from 65% to 90% (71% fewer flaky failures).",
      "Led backend launch automation for 3 new fulfillment centers in Brazil with an AWS Lambda microservice that eliminated weeks of manual setup.",
      "Automated seller tax-rule generation across Java and React/TypeScript, removing configuration errors across 27 states and turning new state onboarding into a 5-minute change.",
    ],
    stack: "Java, TypeScript, React, AWS Lambda, AI Agents",
  },
  {
    company: "Nubank",
    role: "AI Researcher",
    period: "Mar 2025 - Present",
    location: "Campinas / Remote",
    summary:
      "Part-time undergraduate research on collusive fraud detection and high-throughput LLM scoring.",
    highlights: [
      "Detected collusive fraud rings where accounts gave each other high trust ratings while defaulting on counterparties, accounting for 16% to 21% of network defaults.",
      "Improved coordinated fraud ring detection by 22% with fewer false positives than simple node-ranking methods.",
      "Cut graph query runtimes by 85% and compute usage by 60% on 35k+ transactions through O(1) edge lookups and Python multiprocessing.",
      "Benchmarked 36 open-source LLMs on accuracy and speed, then deployed an open-weight 12B model that scored 72k user interactions in under 5 hours.",
      "Built a DFS Reddit scraper collecting 72k comments across 31k users while keeping full thread context, reducing API runtime by 76%.",
      "Built visualization tools for security teams to inspect high-risk account clusters and their direct transaction networks.",
    ],
    stack: "Python, Graph Analysis, Open-Weight LLMs, Multiprocessing",
  },
  {
    company: "TotalEnergies",
    role: "Data Science Researcher",
    period: "Jul 2025 - Dec 2025",
    location: "Campinas, Brazil",
    summary:
      "Part-time undergraduate research on battery degradation modeling, telemetry pipelines, and scientific storage.",
    highlights: [
      "Trained an XGBoost ensemble to estimate battery State of Health (SoH) with R^2 = 0.94, supporting predictive maintenance.",
      "Built a binary battery analytics dataset using HDF5 and Parquet, cutting storage footprint by 50%.",
      "Refactored legacy simulation scripts into a modular Python framework, cutting synthetic data generation runtime by 21%.",
      "Delivered real-time SoC estimators from live voltage, current, and temperature sensor data integrated into battery management systems.",
    ],
    stack: "Python, XGBoost, HDF5, Parquet",
  },
];

export const RESEARCH = {
  title:
    "An End-to-End Pipeline for Structural Balance Analysis of Continuously Signed Networks",
  authors: "Giovanni Scalabrin, Ruben Interian",
  affiliation: "Institute of Computing, UNICAMP (DigIT Lab)",
  status: "Manuscript under journal revision",
  abstract:
    "Structural balance theory usually treats ties as binary and shuffles edge weights uniformly when testing significance. We analyze two Reddit networks built from 72,730 replies across ten political subreddits (scored by a language model chosen from a 36-model benchmark) alongside Bitcoin OTC and Bitcoin Alpha trust networks. Under uniform permutation, all-negative triads appear overrepresented. Under the node-heterogeneous null model of Gallo et al., their z-score flips negative in all four networks (-5.82 to -15.32), showing the apparent excess comes from individual user negativity. Exact hypergeometric tests with FDR control flag 45 to 117 anomalous vertices per network.",
  metrics: [
    { label: "Replies analyzed", value: "72,730" },
    { label: "LLMs benchmarked", value: "36" },
    { label: "All-negative triad z-score", value: "-5.82 to -15.32" },
    { label: "Anomalous nodes / network", value: "45 to 117" },
  ],
};

export const FEATURED_PROJECT = {
  title: "Physics-Informed Digital Twin for Battery Analytics",
  repo: "https://github.com/gsscala/battery-pinn",
  equation: "dSoC(t)/dt = -I(t) / C",
  summary:
    "Estimates battery State of Charge (SoC) by embedding the charge-conservation ODE directly into a custom PyTorch Autograd loss function alongside PyBaMM simulations and a Kafka-to-Spark streaming pipeline.",
  result:
    "17% more accurate than standard neural networks during simulated sensor glitches.",
};

export const REPOSITORIES: RepositoryItem[] = [
  {
    name: "battery-pinn",
    url: "https://github.com/gsscala/battery-pinn",
    language: "Python",
    stars: 3,
    summary:
      "Physics-informed neural network for battery SoC prediction under noisy sensors.",
  },
  {
    name: "llm-comparison",
    url: "https://github.com/gsscala/llm-comparison",
    language: "Python",
    summary:
      "Benchmark of 28 open-weight LLMs, 8 thinking ablations, and 8 zero-shot encoders on SST-5 and SemEval-2017 within 24 GiB VRAM.",
  },
  {
    name: "reddit-graph",
    url: "https://github.com/gsscala/reddit-graph",
    language: "Python",
    stars: 1,
    summary:
      "DFS Reddit thread crawler with SQLite WAL queuing and local-LLM sentiment labeling into signed .gexf graphs.",
  },
  {
    name: "financial-graph",
    url: "https://github.com/gsscala/financial-graph",
    language: "Python",
    summary:
      "Signed trust-network analysis on Bitcoin OTC and Alpha with structural balance and null-model tooling.",
  },
];

export const EDUCATION = {
  school: "State University of Campinas (UNICAMP)",
  degree: "B.S. in Computer Science",
  period: "2024 - 2027",
  rank: "Ranked #1 / 97",
  gpa: "GPA 3.8 / 4.0",
  coursework:
    "Data Structures, Algorithms & Complexity, Operating Systems, Distributed Systems, Computer Architecture",
};

export const HONORS: string[] = [
  "Gold Medal, Maratona Paulista de Programação (MPP 2025, ICPC-style regional)",
  "Bronze Medal, Olimpíada Brasileira Online de Informática (OBOI)",
  "Silver Medal, Canguru Mathematics Olympiad",
  "Bronze Medal, Olimpíada Brasileira de Astronomia (OBA)",
];

export const LANGUAGES_NOTE =
  "English (Native / Bilingual), Portuguese (Native / Bilingual), French (Full Professional, TCF C1)";

export const SKILLS: SkillRow[] = [
  {
    category: "Languages",
    items: "Python, Java, C++, SQL, TypeScript, Bash",
  },
  {
    category: "AI & ML",
    items:
      "PyTorch, TensorFlow, Scikit-learn, XGBoost, LangChain, RAG, Agentic Workflows, Pandas, NumPy",
  },
  {
    category: "Cloud & Infra",
    items: "AWS (S3, SQS, Lambda, EKS, SageMaker, EC2), Docker, Kubernetes, CI/CD, A/B Testing",
  },
  {
    category: "Data & Systems",
    items:
      "PostgreSQL, MySQL, DynamoDB, MongoDB, REST APIs, gRPC, Microservices, Git, Linux, React.js, Node.js",
  },
];
