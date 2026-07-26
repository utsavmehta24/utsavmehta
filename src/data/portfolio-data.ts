export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  category: "data" | "ai" | "devops" | "fullstack";
  categoryLabel: string;
  description: string;
  bulletPoints: string[];
  tags: string[];
  metrics?: { label: string; value: string }[];
  githubUrl: string;
  liveUrl?: string;
  featured?: boolean;
  imageUrl?: string;
  architectureDetails?: {
    overview: string;
    highlights: string[];
    techStack: { name: string; category: string }[];
  };
}

export interface Skill {
  name: string;
  level?: string;
  highlight?: boolean;
}

export interface SkillCategory {
  id: string;
  title: string;
  iconName: string;
  skills: Skill[];
}

export interface WorkExperience {
  role: string;
  company: string;
  location: string;
  period: string;
  points: string[];
  skillsUsed: string[];
}

export interface Education {
  degree: string;
  institution: string;
  location: string;
  period: string;
  score: string;
  details: string[];
}

export interface Certification {
  title: string;
  issuer: string;
  description: string;
  tags?: string[];
}

export interface Achievement {
  title: string;
  organization?: string;
  description: string;
  badge?: string;
}

export const PERSONAL_INFO = {
  name: "Utsav Mehta",
  title: "Data Operations & Software Engineer",
  tagline: "Building resilient data pipelines, scalable ML platforms & automated cloud infrastructure",
  bio: "Final-year B.E. student in Artificial Intelligence & Data Science (CGPA 9.09/10, June 2026 Batch) at Dr. D.Y. Patil Institute of Technology, Pune. Experienced in PySpark ETL pipelines, MLOps, zero-cost serverless GCP/LocalStack architectures, and DevSecOps automation.",
  email: "utsavmehta24072003@gmail.com",
  phone: "+91 9913816941",
  location: "Pune, Maharashtra, India",
  hometown: "Rajkot, Gujarat",
  github: "https://github.com/utsavmehta24",
  linkedin: "https://linkedin.com/in/utsav-mehta-462653258",
  portfolio: "https://utsavmehta24.github.io/utsavmehta/",
  availability: "Open for Full-Time & Apprentice Roles (Data Ops, SDE, AI/ML, DevOps)",
  cgpa: "9.09 / 10",
  resumePdfUrl: "UtsavMehta_Resume.pdf",
};

export const QUICK_STATS = [
  { label: "Academic CGPA", value: "9.09 / 10", description: "Top percentile in AI & Data Science (SPPU)" },
  { label: "Hackathon Highlight", value: "Awarded Recognition", description: "AI-Driven Circular Economy Prototype Showcase (30+ teams)" },
  { label: "ML Records Scaled", value: "50,000+", description: "Predictive pipeline with SHAP explainability" },
  { label: "Cloud Spend", value: "$0 / mo", description: "Serverless GCP & LocalStack S3 architectures" },
];

export const NAV_LINKS = [
  { name: "About", href: "#about" },
  { name: "Projects", href: "#projects" },
  { name: "Experience", href: "#experience" },
  { name: "Achievements", href: "#achievements" },
  { name: "Certificates", href: "#certifications" },
  { name: "Contact", href: "#contact" }
];

export const PROJECTS: Project[] = [
  {
    id: "retailflow-pipeline",
    title: "RetailFlow – Production Data Lake → Warehouse Pipeline",
    subtitle: "End-to-End Data Engineering • LocalStack & PostgreSQL Star Schema",
    category: "data",
    categoryLabel: "Data Engineering & DataOps",
    description: "Production-grade batch data pipeline ingesting multi-source retail transactions (POS CSV + e-commerce JSON), validating via Pydantic v2 quarantine zone, transforming with PySpark into Parquet Gold layer, and loading into PostgreSQL Star Schema.",
    imageUrl: "project-images/retailflow.svg",
    bulletPoints: [
      "Bronze Layer (Raw Lake): Ingests POS CSV + E-commerce JSON into LocalStack S3.",
      "Silver Layer (Validation): Pydantic v2 catches schema & type errors, routing invalid records to quarantine.",
      "Gold Layer (Curated): PySpark 3.5 transforms and compresses into Parquet columnar format (60-80% compression).",
      "Warehouse & UI: PostgreSQL 16 Star Schema fact/dim tables with live Flask + Chart.js real-time monitoring dashboard."
    ],
    tags: ["PySpark", "Pydantic v2", "LocalStack S3", "PostgreSQL", "Star Schema", "Terraform", "Docker", "Flask", "Chart.js"],
    metrics: [
      { label: "Cloud Cost", value: "$0 (LocalStack S3)" },
      { label: "Data Quality", value: "Pydantic v2 Quarantine" },
      { label: "Parquet Compression", value: "60-80%" }
    ],
    githubUrl: "https://github.com/utsavmehta24/RetailFlow",
    featured: true,
    architectureDetails: {
      overview: "Multi-layered Bronze/Silver/Gold ETL pipeline leveraging PySpark and Pydantic v2 for data validation, stored in Parquet format before warehouse loading.",
      highlights: [
        "Quarantine pattern for invalid records using Pydantic v2 strict schemas",
        "Spark Parquet Gold layer optimization for analytical query performance",
        "Flask + Chart.js dashboard displaying pipeline health, row counts, and data drift"
      ],
      techStack: [
        { name: "PySpark 3.5", category: "Data Transformation" },
        { name: "Pydantic v2", category: "Data Quality & Validation" },
        { name: "LocalStack S3", category: "Cloud Emulation" },
        { name: "PostgreSQL 16", category: "Data Warehouse" },
        { name: "Terraform 1.9", category: "Infrastructure as Code" }
      ]
    }
  },
  {
    id: "placementrisk-ai",
    title: "PlacementRisk AI – Predictive MLOps Platform",
    subtitle: "XGBoost Placement Risk • LightGBM Salary Estimator • SHAP & Airflow",
    category: "ai",
    categoryLabel: "AI / ML & GenAI",
    description: "End-to-end ML platform predicting student placement probability at 3, 6, and 12 months (XGBoost AUC >0.82) and expected salary ranges (LightGBM P10/P50/P90 quantile estimator) with SHAP explainability across 50,000+ synthetic records.",
    imageUrl: "project-images/placementrisk.svg",
    bulletPoints: [
      "XGBoost Classifier predicting placement risk score (LOW / MEDIUM / HIGH) with SHAP TreeExplainer for zero black-box predictions.",
      "LightGBM Quantile Estimator providing P10 / P50 / P90 expected salary range predictions.",
      "Apache Airflow DAGs for automated daily feature ingestion and weekly model retraining; MLflow experiment tracking; Evidently AI drift detection.",
      "Redis-cached FastAPI inference engine achieving sub-100ms API response latency under load."
    ],
    tags: ["XGBoost", "LightGBM", "SHAP", "FastAPI", "Apache Airflow", "MLflow", "Evidently AI", "PostgreSQL", "Redis", "Docker"],
    metrics: [
      { label: "XGBoost AUC", value: "> 0.82" },
      { label: "API Latency", value: "< 100 ms" },
      { label: "Dataset Scale", value: "50,000+ Records" }
    ],
    githubUrl: "https://github.com/utsavmehta24/PlacementRisk-AI",
    featured: true,
    architectureDetails: {
      overview: "Production MLOps ecosystem featuring automated feature ingestion, model training DAGs, MLflow experiment tracking, and Redis-cached inference.",
      highlights: [
        "SHAP TreeExplainer visualization for explainable AI risk factors",
        "Evidently AI automated data drift monitoring and alerting triggers",
        "Redis caching layer providing sub-100ms response time under high request load"
      ],
      techStack: [
        { name: "FastAPI + Redis", category: "Inference Engine" },
        { name: "Apache Airflow", category: "Orchestration & DAGs" },
        { name: "MLflow + Evidently AI", category: "MLOps & Drift Detection" },
        { name: "XGBoost + LightGBM", category: "ML Models" }
      ]
    }
  },
  {
    id: "legal-platform-ai",
    title: "Legal Platform – AI Case Analyst & Smart Matching System",
    subtitle: "Vande Bharatam Project • Serverless GCP Architecture",
    category: "ai",
    categoryLabel: "AI / ML & GenAI",
    description: "Serverless legal aid hub connecting citizens with pro-bono lawyers; integrated Google Gemini Pro API via Firebase Cloud Functions to analyze case files, generate instant summaries, law citations, and custom TF-IDF cosine similarity lawyer matching.",
    imageUrl: "project-images/legal-platform.svg",
    bulletPoints: [
      "Integrated Google Gemini Pro API via Firebase Cloud Functions to analyze complex case files and generate legal advice.",
      "Lightweight in-memory TF-IDF vectorizer and cosine similarity engine deployed inside Firebase Functions for intelligent lawyer matching.",
      "Achieved $0/month operating cost on GCP free-tier serverless architecture."
    ],
    tags: ["Google Gemini API", "Custom TF-IDF", "Cosine Similarity", "Firebase Serverless", "React", "TypeScript", "GCP"],
    metrics: [
      { label: "Monthly Cloud Cost", value: "$0 / Month" },
      { label: "Matching Latency", value: "< 150 ms" },
      { label: "Architecture", value: "100% Serverless" }
    ],
    githubUrl: "https://github.com/utsavmehta24/SIH-Website",
    featured: true
  },
  {
    id: "secopspulse",
    title: "SecOpsPulse – DevSecOps Compliance Engine",
    subtitle: "Ansible Host Auditing • Dynamic Jinja2 + Nginx Dashboard",
    category: "devops",
    categoryLabel: "DevOps & Cloud",
    description: "Authored Ansible playbooks automating Linux host security audits — scanning firewall rules (ufw), open ports (ss), network interfaces, and package surfaces (dpkg). Dynamically rendered live compliance dashboards via Jinja2 + Nginx.",
    imageUrl: "project-images/secopspulse.svg",
    bulletPoints: [
      "Ansible playbook (`deploy_audit.yml`) automating Linux host security audits.",
      "Collects firewall status (UFW), open ports (ss), installed package surfaces, and network interfaces.",
      "Renders dynamic `dashboard.html.j2` served live via Nginx at `http://localhost/` with zero silent failures."
    ],
    tags: ["Ansible", "Jinja2", "Nginx", "Linux Host Security", "Bash", "IaC", "Network Security"],
    metrics: [
      { label: "Audit Execution", value: "100% Automated" },
      { label: "Silent Failures", value: "0 Allowed" },
      { label: "Reporting Engine", value: "Jinja2 + Nginx" }
    ],
    githubUrl: "https://github.com/utsavmehta24/SecOpsPulse",
    featured: true
  },
  {
    id: "eco-raddi",
    title: "Eco Raddi – Full-Stack AI Scrap Marketplace",
    subtitle: "Awarded Recognition • AI Circular Economy Hackathon",
    category: "fullstack",
    categoryLabel: "Full-Stack Systems",
    description: "Production scrap management marketplace where customers list scrap items (metal, paper, electronics) and vendors receive collection orders with real-time scrap market rates and ML pricing models.",
    imageUrl: "project-images/eco-raddi.svg",
    bulletPoints: [
      "React + Node.js/Flask + MongoDB + Redis full-stack marketplace.",
      "Real-time scrap rate calculator and automated vendor order collection workflow.",
      "Automated CI/CD deployment to Netlify — earned recognition at the AI-Driven Circular Economy Hackathon (30+ teams)."
    ],
    tags: ["React", "Node.js", "Flask", "MongoDB", "Redis", "ML Pricing Model", "REST API", "Netlify"],
    metrics: [
      { label: "Hackathon Recognition", value: "Among 30+ Teams" },
      { label: "Live Website", value: "ecoraddi.netlify.app" },
      { label: "Tech Stack", value: "React + Node + ML" }
    ],
    githubUrl: "https://github.com/utsavmehta24/Eco-Raddi-Scrap-",
    liveUrl: "https://ecoraddi.netlify.app/",
    featured: true
  },
  {
    id: "customer-insights-eda",
    title: "US Customer Insights – Exploratory Data Analysis",
    subtitle: "Statistical Hypothesis Testing • SciPy • Seaborn Profiling",
    category: "data",
    categoryLabel: "Data Engineering & DataOps",
    description: "End-to-end statistical data analysis on 10,675+ US customer records across 12 features. Formulated and executed 5 business-relevant statistical hypothesis tests (t-tests, ANOVA, Chi-square) with SciPy and Seaborn profiling.",
    imageUrl: "project-images/default-data.svg",
    bulletPoints: [
      "Analyzed 10,675+ customer records using Pandas, NumPy, and SciPy.",
      "Formulated and executed t-tests, ANOVA, and Chi-square statistical hypothesis tests.",
      "Generated correlation heatmaps, distribution skewness analysis, and quantified recommendations."
    ],
    tags: ["Python", "Pandas", "NumPy", "SciPy", "Statistical Testing", "Matplotlib", "Seaborn"],
    metrics: [
      { label: "Records Analyzed", value: "10,675+ Customers" },
      { label: "Statistical Tests", value: "t-test, ANOVA, Chi-square" }
    ],
    githubUrl: "https://github.com/utsavmehta24/Customer-Insights-EDA-Analysis",
    featured: false
  },
  {
    id: "student-social-media-powerbi",
    title: "Student Social Media Analytics – Power BI Suite",
    subtitle: "10,000+ Records • Star Schema & Glassmorphic UI",
    category: "data",
    categoryLabel: "Data Engineering & DataOps",
    description: "Production-grade Power BI analytics suite with 6 interactive dashboard pages mapping 10,000+ student records across demographics, social media addiction, sleep patterns, and academic performance.",
    imageUrl: "project-images/default-data.svg",
    bulletPoints: [
      "Designed and shipped 6-page interactive Power BI suite mapping 10,000+ student records.",
      "Star Schema data model with calculated DAX measures (Addiction Rate %, Health Bands, Conflict Levels) and drill-through diagnostic cards."
    ],
    tags: ["Power BI", "DAX", "Star Schema", "Drill-through", "Bookmarks", "KPI Tracking", "Glassmorphic UI"],
    metrics: [
      { label: "Records Analyzed", value: "10,000+ Students" },
      { label: "Dashboard Pages", value: "6 Interactive Sheets" }
    ],
    githubUrl: "https://github.com/utsavmehta24/Student-social-media-analytics",
    featured: false
  },
  {
    id: "mini-devops-cicd",
    title: "Mini DevOps – Zero-Touch AWS CI/CD Pipeline",
    subtitle: "GitHub Actions • Docker Hub • SSH EC2 Auto-Deploy",
    category: "devops",
    categoryLabel: "DevOps & Cloud",
    description: "Automated zero-touch CI/CD: Git push triggers GitHub Actions → Docker build → Docker Hub push → SSH into EC2 → pull image → restart container → /health check → live. Versioned rollback mechanisms and GitHub Secrets credential security.",
    imageUrl: "project-images/default-devops.svg",
    bulletPoints: [
      "Git push triggers automated GitHub Actions workflow.",
      "Docker build & push to Docker Hub -> SSH into AWS EC2 -> container restart -> health check.",
      "Encrypted GitHub Secrets for zero credentials in source control."
    ],
    tags: ["Docker", "AWS EC2", "GitHub Actions", "Flask", "Linux", "Bash/SSH"],
    metrics: [
      { label: "Deployment Speed", value: "< 2 Minutes" },
      { label: "Touch Requirement", value: "0 Manual Steps" }
    ],
    githubUrl: "https://github.com/utsavmehta24/mini-devops-project",
    featured: false
  },
  {
    id: "timetable-app",
    title: "TimeTable App v2.0 – Java Android + Cloud Sync",
    subtitle: "v1.0.0 Release • Local-First Architecture",
    category: "fullstack",
    categoryLabel: "Full-Stack Systems",
    description: "Multi-role Android app built in Java with strict OOP design patterns; thread-safe ExecutorService for background operations; local-first architecture with MongoDB Atlas cloud sync and conflict resolution; published on Amazon Appstore.",
    imageUrl: "project-images/default-data.svg",
    bulletPoints: [
      "Multi-role Android app in Java with strict OOP design patterns and multithreaded ExecutorService.",
      "Local-first architecture with MongoDB Atlas cloud sync.",
      "Discontinued from Amazon Appstore, v1.0.0 APK downloadable on GitHub."
    ],
    tags: ["Java", "Android", "OOP", "MongoDB Atlas REST API", "ExecutorService", "Material Design 3"],
    metrics: [
      { label: "Platform", value: "Android App" },
      { label: "Architecture", value: "Local-First Cloud Sync" }
    ],
    githubUrl: "https://github.com/utsavmehta24/Time-Table",
    liveUrl: "https://github.com/utsavmehta24/Time-Table/releases/tag/v1.0.0",
    featured: false
  },
  {
    id: "retail-store-sql",
    title: "Retail Store SQL – Advanced Database Design",
    subtitle: "PostgreSQL • CTEs • Window Functions • Query Optimization",
    category: "data",
    categoryLabel: "Data Engineering & DataOps",
    description: "Designed retail relational database schema and built SQL queries across 6 progressive difficulty levels — mastering joins, subqueries, aggregations, CTEs, window functions (RANK, DENSE_RANK, LAG/LEAD), and set operations.",
    imageUrl: "project-images/default-data.svg",
    bulletPoints: [
      "Designed retail relational schema and built SQL queries across 6 progressive difficulty levels.",
      "Mastered CTEs, window functions (RANK, DENSE_RANK, LAG/LEAD), and query performance optimization."
    ],
    tags: ["SQL", "PostgreSQL", "CTEs", "Window Functions", "Schema Design", "Query Optimization"],
    metrics: [
      { label: "Difficulty Levels", value: "6 Progressive Levels" },
      { label: "Techniques", value: "CTEs, Window Functions, Joins" }
    ],
    githubUrl: "https://github.com/utsavmehta24/retail-store-sql",
    featured: false
  }
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "data-eng",
    title: "Data Engineering & DataOps",
    iconName: "Database",
    skills: [
      { name: "PySpark 3.5", level: "Advanced", highlight: true },
      { name: "Apache Airflow", level: "Advanced", highlight: true },
      { name: "ETL/ELT Pipelines", level: "Advanced", highlight: true },
      { name: "Pydantic v2", level: "Advanced" },
      { name: "Star Schema & Warehousing", level: "Advanced", highlight: true },
      { name: "LocalStack S3 / Parquet", level: "Intermediate" },
      { name: "Data Quality & Anomaly Checks", level: "Advanced" },
      { name: "Hadoop", level: "Foundational" }
    ]
  },
  {
    id: "ai-ml",
    title: "AI, ML & GenAI",
    iconName: "BrainCircuit",
    skills: [
      { name: "Google Gemini API & GenAI", level: "Advanced", highlight: true },
      { name: "XGBoost & LightGBM", level: "Advanced", highlight: true },
      { name: "TensorFlow & Keras", level: "Intermediate" },
      { name: "SHAP Explainability", level: "Advanced" },
      { name: "MLflow & Evidently AI", level: "Advanced", highlight: true },
      { name: "Custom TF-IDF & Cosine NLP", level: "Advanced" },
      { name: "LangChain & RAG", level: "Intermediate" },
      { name: "scikit-learn", level: "Advanced" }
    ]
  },
  {
    id: "cloud-devops",
    title: "Cloud, DevOps & IaC",
    iconName: "Cloud",
    skills: [
      { name: "AWS (S3, EC2, Lambda, RDS)", level: "Advanced", highlight: true },
      { name: "Docker & Docker Compose", level: "Advanced", highlight: true },
      { name: "Terraform IaC", level: "Intermediate", highlight: true },
      { name: "Ansible Security Audits", level: "Intermediate" },
      { name: "GitHub Actions CI/CD", level: "Advanced", highlight: true },
      { name: "Linux Admin & Bash", level: "Advanced" },
      { name: "Nginx & Reverse Proxies", level: "Intermediate" }
    ]
  },
  {
    id: "databases",
    title: "Databases & Analytics",
    iconName: "Server",
    skills: [
      { name: "PostgreSQL 16 & Optimization", level: "Advanced", highlight: true },
      { name: "MySQL & Stored Procedures", level: "Advanced" },
      { name: "MongoDB & Atlas Cloud", level: "Advanced" },
      { name: "Redis Caching", level: "Advanced", highlight: true },
      { name: "Power BI & DAX Modeling", level: "Advanced", highlight: true },
      { name: "Statistical Hypothesis Testing", level: "Advanced" }
    ]
  },
  {
    id: "languages",
    title: "Languages & Frameworks",
    iconName: "Code2",
    skills: [
      { name: "Python (Pandas, PySpark)", level: "Expert", highlight: true },
      { name: "SQL (CTEs, Window Functions)", level: "Expert", highlight: true },
      { name: "JavaScript / TypeScript", level: "Advanced" },
      { name: "Java (OOP, Multithreading)", level: "Advanced" },
      { name: "FastAPI & Flask", level: "Advanced", highlight: true },
      { name: "React & Next.js", level: "Advanced" },
      { name: "Node.js & REST APIs", level: "Advanced" },
      { name: "Bash Scripting", level: "Advanced" }
    ]
  }
];

export const WORK_EXPERIENCE: WorkExperience[] = [
  {
    role: "Network Executive",
    company: "VardhmanInfo Services Pvt. Ltd",
    location: "Rajkot, Gujarat",
    period: "Dec 2024 – Mar 2025",
    points: [
      "Conducted SQL querying, data validation, and anomaly detection to monitor infrastructure health KPIs and system performance metrics.",
      "Built Python automation scripts and ETL pipelines on AWS (S3, EC2) for data collection and infrastructure monitoring.",
      "Collaborated cross-functionally to gather analytics requirements, design data solutions, and deliver operational dashboards.",
      "Performed root cause analysis on network security alerts and resolved infrastructure incidents using Linux CLI tools."
    ],
    skillsUsed: ["SQL", "Python", "AWS S3/EC2", "ETL Pipelines", "Data Validation", "Linux CLI", "Data Visualization"]
  }
];

export const EDUCATION_LIST: Education[] = [
  {
    degree: "B.E. in Artificial Intelligence & Data Science",
    institution: "Dr. D.Y. Patil Institute of Technology, Pimpri, Pune (SPPU)",
    location: "Pune, Maharashtra",
    period: "Aug 2022 – June 2026",
    score: "CGPA: 9.09 / 10",
    details: [
      "Consistently maintained top academic percentile with a cumulative CGPA of 9.09 out of 10.",
      "Coursework: Data Engineering, Distributed Systems, Machine Learning, Deep Learning, Database Systems, Cloud Computing, Algorithms."
    ]
  }
];

export const CERTIFICATIONS: Certification[] = [
  {
    title: "AWS Cloud Practitioner Essentials",
    issuer: "Amazon Web Services",
    description: "Cloud architecture principles, core AWS services (S3, EC2, Lambda, RDS), security model, and cloud deployment strategies.",
    tags: ["AWS", "Cloud Architecture", "Security"]
  },
  {
    title: "AWS Introduction to Generative AI",
    issuer: "Amazon Web Services",
    description: "Generative AI fundamentals, Large Language Models (LLMs), foundation models, prompt engineering, and GenAI application patterns.",
    tags: ["GenAI", "LLMs", "Prompt Engineering"]
  },
  {
    title: "Complete Guide to TensorFlow for Deep Learning",
    issuer: "Udemy",
    description: "Deep Neural Networks, Convolutional Neural Networks (CNNs), Recurrent Neural Networks (RNNs), model training, evaluation, and optimization.",
    tags: ["TensorFlow", "Deep Learning", "CNNs", "RNNs"]
  },
  {
    title: "Introduction to Linux (LFS101)",
    issuer: "edX / Linux Foundation",
    description: "Linux system administration, file systems, process management, bash scripting, networking, and command-line tools.",
    tags: ["Linux", "Bash", "System Administration"]
  },
  {
    title: "AWS Educate: Introduction to Cloud 101",
    issuer: "Amazon Web Services",
    description: "Foundational cloud computing concepts, virtualization, storage infrastructure, and cloud networking.",
    tags: ["AWS Educate", "Cloud Basics"]
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    title: "Recognition – AI-Driven Circular Economy Hackathon",
    organization: "30+ Competitive Teams",
    description: "Designed and built 'Eco Raddi' (ecoraddi.netlify.app) — a production full-stack scrap marketplace with real-time ML pricing models.",
    badge: "🏆 Recognition"
  },
  {
    title: "3rd Place – Code-e-Fiesta DSA Competition",
    organization: "GeeksforGeeks",
    description: "Demonstrated strong algorithmic problem-solving speed and data structure mastery under timed competition conditions.",
    badge: "🥉 3rd Place"
  },
  {
    title: "Technical Specialist",
    organization: "DSAII Club, DY Patil University (Jan–Sep 2024)",
    description: "Designed and led workshops on AI/ML, data engineering pipelines, and DevOps workflows; mentored 100+ peer students on system design and project delivery.",
    badge: "Technical Leader"
  },
  {
    title: "Public Relations Lead",
    organization: "DevKraft Club (Jan–Sep 2024)",
    description: "Managed cross-functional student teams, led industry stakeholder outreach, and organized expert engineering events for a 500+ member student community.",
    badge: "Community Lead"
  }
];
