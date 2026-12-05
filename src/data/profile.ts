/**
 * Single source of truth for every word on the site.
 * Edit projects, experience, skills and links here; 3D and UI code only read this file.
 *
 * Anything marked TODO_CONFIRM is not yet verified with Utsav. Search for "[TODO: confirm]"
 * to find every open item. Never replace one with a guess.
 */

export const TODO_CONFIRM = '[TODO: confirm]';

/* ------------------------------------------------------------------ types */

/** Pipeline stage a piece of content lives in. Drives camera position and color. */
export type Stage = 'ingest' | 'transform' | 'model' | 'serve';

/** Skill domains: the clusters of the skills constellation. */
export type SkillDomain = 'ml' | 'data' | 'mlops' | 'cloud' | 'web';

/** Project domain decides the node's place on the sodium → mineral → cryo color ramp. */
export type ProjectDomain = 'ml' | 'data' | 'analytics' | 'devops' | 'fullstack';

/** Labels and the node shape for each project domain (shown in the graph legend and on node cards). */
export const PROJECT_DOMAINS: Record<ProjectDomain, { label: string; shape: string }> = {
  ml: { label: 'Machine learning & AI', shape: 'Icosahedron' },
  data: { label: 'Data engineering', shape: 'Cylinder' },
  analytics: { label: 'Analytics & BI', shape: 'Dodecahedron' },
  devops: { label: 'DevOps & MLOps', shape: 'Knot' },
  fullstack: { label: 'Full-stack apps', shape: 'Cube' },
};

export interface Link {
  label: string;
  href: string;
}

export interface Metric {
  label: string;
  value: string;
}

export interface Project {
  /** Stable id: used by the graph, the AI agent's focusNodeIds and URLs. */
  id: string;
  title: string;
  /** One line under the title. */
  tagline: string;
  domain: ProjectDomain;
  /** Shown first in Recruiter Mode and given larger nodes. */
  featured: boolean;
  problem: string;
  /** What was built, as short bullet points. */
  built: string[];
  impact: string[];
  metrics: Metric[];
  stack: string[];
  /** Skill ids (see SKILLS) this project used. Drives the upstream lineage pulse. */
  skillIds: string[];
  /** Other project ids this connects to in the graph (shared stack or theme). */
  related: string[];
  github?: string;
  demo?: string;
  image?: string;
  /** Where the facts came from, so conflicts can be traced. */
  source: string;
}

export interface Skill {
  id: string;
  name: string;
  domain: SkillDomain;
  /** Brighter, larger star. */
  core?: boolean;
}

export interface Milestone {
  id: string;
  date: string;
  /** ISO-ish sortable date (YYYY-MM). */
  sortKey: string;
  title: string;
  org?: string;
  body: string;
  kind: 'education' | 'work' | 'award' | 'patent' | 'leadership';
  /** The one milestone the timeline flares. */
  highlight?: boolean;
}

export interface Certification {
  title: string;
  issuer: string;
  note?: string;
}

/* --------------------------------------------------------------- identity */

export const PERSON = {
  name: 'Utsav Mehta',
  firstName: 'Utsav',
  role: 'Analyst at dentsu',
  /** Hero line: where he is and where he is going. */
  headline: 'Analyst at dentsu, building toward AI, data engineering and MLOps.',
  summary:
    'I build systems that take messy data in, make it trustworthy, and turn it into something a person can act on: ingestion, validation, transformation, models and the dashboard on top. I graduated in AI & Data Science in June 2026 and joined dentsu as an Analyst in August 2026. Next, I want to work full-time on data platforms, ML systems and MLOps.',
  location: 'Pune, India',
  hometown: 'Rajkot, Gujarat',
  relocation: 'Open to relocating anywhere in India, and to remote roles.',
  lookingFor: ['AI / ML engineering', 'Data engineering', 'MLOps'],
  email: 'utsavmehta24072003@gmail.com',
  links: {
    github: 'https://github.com/utsavmehta24',
    linkedin: 'https://www.linkedin.com/in/utsav-mehta-462653258/',
    medium: 'https://medium.com/@utsavmehta24072003',
    huggingface: 'https://huggingface.co/utsavmehta24',
    tableau: 'https://public.tableau.com/app/profile/utsav.mehta3047',
  },
  /** Relative to the site base URL. */
  resume: 'UtsavMehta_Resume.pdf',
  languages: ['English (proficient)', 'Hindi (proficient)', 'Gujarati (native)'],
} as const;

/* ------------------------------------------------------- INGEST: education */

export const EDUCATION = {
  degree: 'B.E. in Artificial Intelligence & Data Science',
  institution: 'Dr. D.Y. Patil Institute of Technology, Pimpri, Pune',
  university: 'Savitribai Phule Pune University',
  period: 'Aug 2022 – Jun 2026',
  // Brief and old site say 9.09/10 (final); resume PDF says 8.97/10 (semesters 1–7).
  cgpa: '9.09 / 10', // Confirmed by Utsav (Dec 2026).
  coursework: [
    'Machine learning',
    'Deep learning',
    'Data engineering',
    'Distributed systems',
    'Database systems',
    'Cloud computing',
    'Algorithms',
  ],
  foundations:
    'Four years of AI & Data Science: statistics and ML theory, then the engineering around them, databases, distributed systems and the cloud.',
};

/* ----------------------------------------------------- TRANSFORM: skills */

export const SKILL_DOMAINS: Record<SkillDomain, { label: string; blurb: string }> = {
  ml: { label: 'Machine learning', blurb: 'Gradient-boosted models, explainability, LLM tooling.' },
  data: {
    label: 'Data engineering',
    blurb: 'Batch and streaming pipelines, warehousing, data quality.',
  },
  mlops: {
    label: 'MLOps & DevOps',
    blurb: 'Tracking, drift, orchestration, CI/CD, infrastructure as code.',
  },
  cloud: { label: 'Cloud', blurb: 'AWS services and containers in production-like setups.' },
  web: { label: 'Web & BI', blurb: 'APIs, front ends and dashboards people actually use.' },
};

export const SKILLS: Skill[] = [
  // ML
  { id: 'python', name: 'Python', domain: 'ml', core: true },
  { id: 'xgboost', name: 'XGBoost', domain: 'ml', core: true },
  { id: 'lightgbm', name: 'LightGBM', domain: 'ml' },
  { id: 'shap', name: 'SHAP', domain: 'ml' },
  { id: 'sklearn', name: 'scikit-learn', domain: 'ml' },
  { id: 'tensorflow', name: 'TensorFlow / Keras', domain: 'ml' },
  { id: 'langchain', name: 'LangChain', domain: 'ml' },
  { id: 'llm-apis', name: 'LLM APIs', domain: 'ml' },
  { id: 'nlp', name: 'Rule-based NLP & TF-IDF', domain: 'ml' },
  { id: 'stats', name: 'Statistical testing', domain: 'ml' },
  // Data engineering
  { id: 'sql', name: 'SQL', domain: 'data', core: true },
  { id: 'pyspark', name: 'PySpark', domain: 'data', core: true },
  { id: 'airflow', name: 'Airflow', domain: 'data', core: true },
  { id: 'kafka', name: 'Kafka', domain: 'data' },
  { id: 'postgresql', name: 'PostgreSQL', domain: 'data', core: true },
  { id: 'mysql', name: 'MySQL', domain: 'data' },
  { id: 'mongodb', name: 'MongoDB', domain: 'data' },
  { id: 'redis', name: 'Redis', domain: 'data' },
  { id: 'pydantic', name: 'Pydantic', domain: 'data' },
  { id: 'star-schema', name: 'Star schema & warehousing', domain: 'data' },
  { id: 'pandas', name: 'pandas', domain: 'data' },
  // MLOps / DevOps
  { id: 'mlflow', name: 'MLflow', domain: 'mlops', core: true },
  { id: 'evidently', name: 'Evidently AI', domain: 'mlops' },
  { id: 'docker', name: 'Docker', domain: 'mlops', core: true },
  { id: 'kubernetes', name: 'Kubernetes', domain: 'mlops' },
  { id: 'terraform', name: 'Terraform', domain: 'mlops' },
  { id: 'ansible', name: 'Ansible', domain: 'mlops' },
  { id: 'github-actions', name: 'GitHub Actions', domain: 'mlops' },
  { id: 'linux', name: 'Linux & Bash', domain: 'mlops' },
  // Cloud
  { id: 'aws', name: 'AWS', domain: 'cloud', core: true },
  { id: 'localstack', name: 'LocalStack', domain: 'cloud' },
  { id: 'gcp', name: 'GCP / Firebase', domain: 'cloud' },
  { id: 'nginx', name: 'Nginx', domain: 'cloud' },
  // Web & BI
  { id: 'fastapi', name: 'FastAPI', domain: 'web', core: true },
  { id: 'flask', name: 'Flask', domain: 'web' },
  { id: 'react', name: 'React', domain: 'web' },
  { id: 'typescript', name: 'TypeScript', domain: 'web' },
  { id: 'nodejs', name: 'Node.js', domain: 'web' },
  { id: 'kotlin', name: 'Kotlin / Android', domain: 'web' },
  { id: 'gradio', name: 'Gradio', domain: 'web' },
  { id: 'tableau', name: 'Tableau', domain: 'web' },
  { id: 'powerbi', name: 'Power BI', domain: 'web' },
  { id: 'excel', name: 'Excel and VBA', domain: 'web' },
];

/* ----------------------------------------------------- MODEL: projects */

export const PROJECTS: Project[] = [
  {
    id: 'placementrisk-ai',
    title: 'PlacementRisk AI',
    tagline: 'Explainable placement-risk and salary models, with the MLOps around them',
    domain: 'ml',
    featured: true,
    problem:
      'Education lenders find out a student is at risk of not being placed only when repayments stop. They need an early, explainable signal.',
    built: [
      'XGBoost classifier that scores placement risk at 3, 6 and 12 months, explained per prediction with SHAP.',
      'LightGBM quantile model for P10 / P50 / P90 salary ranges.',
      'Airflow DAGs for daily feature ingestion and weekly retraining; MLflow tracking; Evidently AI drift checks.',
      'FastAPI inference service with a Redis cache, deployed with Docker Compose.',
    ],
    impact: [
      'Every score traces back to the features that drove it, so a lender can act on it.',
      'Retraining and drift monitoring run on a schedule instead of by hand.',
    ],
    metrics: [
      { label: 'XGBoost AUC', value: '> 0.82' },
      { label: 'API latency', value: '< 100 ms' },
      { label: 'Synthetic records', value: '50,000+' },
    ],
    stack: [
      'XGBoost',
      'LightGBM',
      'SHAP',
      'FastAPI',
      'Airflow',
      'MLflow',
      'Evidently AI',
      'PostgreSQL',
      'Redis',
      'Docker',
      'AWS',
    ],
    skillIds: [
      'python',
      'xgboost',
      'lightgbm',
      'shap',
      'airflow',
      'mlflow',
      'evidently',
      'fastapi',
      'postgresql',
      'redis',
      'docker',
      'aws',
    ],
    related: ['retailflow', 'resume-analyzer', 'mini-devops'],
    github: 'https://github.com/utsavmehta24/PlacementRisk-AI',
    image: 'project-images/placementrisk.svg',
    source: 'old site data + resume PDF',
  },
  {
    id: 'retailflow',
    title: 'RetailFlow',
    tagline: 'A medallion data lake to star-schema warehouse pipeline that runs on a laptop',
    domain: 'data',
    featured: true,
    problem:
      'Retail data arrives from POS exports and e-commerce feeds in different shapes, and bad rows silently corrupt reporting tables.',
    built: [
      'Bronze: POS CSV and e-commerce JSON land in LocalStack S3 via boto3.',
      'Silver: Pydantic v2 validates every record; rejects route to a quarantine prefix instead of failing the run.',
      'Gold: PySpark deduplicates and writes compressed Parquet.',
      'Warehouse: PostgreSQL star schema (fact_orders with customer, product and date dimensions); Terraform provisions buckets; Flask + Chart.js dashboard monitors the run.',
    ],
    impact: [
      'Bad data is isolated and visible instead of silently loaded.',
      'Zero cloud cost: anyone can clone it and watch the full pipeline run.',
    ],
    metrics: [
      { label: 'Cloud cost', value: '$0' },
      { label: 'Parquet compression', value: '60–80%' },
    ],
    stack: [
      'PySpark',
      'Pydantic v2',
      'LocalStack S3',
      'PostgreSQL',
      'Terraform',
      'Docker',
      'Flask',
      'Chart.js',
    ],
    skillIds: [
      'python',
      'pyspark',
      'pydantic',
      'postgresql',
      'star-schema',
      'localstack',
      'terraform',
      'docker',
      'flask',
      'sql',
    ],
    related: ['retail-store-sql', 'placementrisk-ai', 'refutrack'],
    github: 'https://github.com/utsavmehta24/RetailFlow',
    image: 'project-images/retailflow.svg',
    source: 'old site data + GitHub profile README + resume PDF',
  },
  {
    id: 'eco-raddi',
    title: 'Eco Raddi',
    tagline: 'A scrap marketplace with ML-based live pricing, now with a patent filed',
    domain: 'fullstack',
    featured: true,
    problem:
      'People selling household scrap have no fair, transparent price, and collectors have no organised way to receive pickup orders.',
    built: [
      'React + Node.js/Flask + MongoDB + Redis marketplace where customers list scrap and vendors receive collection orders.',
      'ML-based real-time pricing served over a REST API.',
      'CI/CD to Netlify.',
    ],
    impact: [
      '1st place at the AI-Driven Circular Economy Hackathon (30+ teams), and a Special Prize with a cash award when pitched at an Ideathon.',
      'Patent application filed in December 2025.',
    ],
    metrics: [{ label: 'Competing teams', value: '30+' }],
    stack: ['React', 'Node.js', 'Flask', 'MongoDB', 'Redis', 'ML pricing model', 'Netlify'],
    skillIds: ['react', 'nodejs', 'flask', 'mongodb', 'redis', 'python', 'sklearn'],
    related: ['secopspulse', 'timetable'],
    github: 'https://github.com/utsavmehta24/Eco-Raddi-Scrap-',
    demo: 'https://ecoraddi.netlify.app/',
    image: 'project-images/eco-raddi.svg',
    source: 'old site data + resume PDF + brief (patent)',
  },
  {
    id: 'secopspulse',
    title: 'SecOpsPulse',
    tagline: 'Host security audits as code, with a live compliance dashboard',
    domain: 'devops',
    featured: true,
    problem:
      'Manual security checklists are slow, inconsistent and leave no record of what was checked.',
    built: [
      'Ansible playbooks that audit firewall rules (ufw), open ports (ss), network interfaces and installed packages (dpkg).',
      'Provisions Nginx and renders a live compliance dashboard with Jinja2.',
      'Post-deployment validation playbooks with HTTP assertions, so nothing fails silently.',
    ],
    impact: [
      'The audit is repeatable and version-controlled instead of a checklist someone works through by hand.',
    ],
    metrics: [{ label: 'Manual steps', value: '0' }],
    stack: ['Ansible', 'Jinja2', 'Nginx', 'Linux', 'Bash'],
    skillIds: ['ansible', 'linux', 'nginx'],
    related: ['mini-devops', 'eco-raddi'],
    github: 'https://github.com/utsavmehta24/SecOpsPulse',
    image: 'project-images/secopspulse.svg',
    source: 'old site data + GitHub repo description + resume PDF',
  },
  {
    id: 'resume-analyzer',
    title: 'Resume Analyzer',
    tagline: 'Explainable resume-to-job matching, live on Hugging Face Spaces',
    domain: 'ml',
    featured: true,
    problem: 'Resume scorers are black boxes: candidates see a number but not why, or what to fix.',
    built: [
      'Extracts text from a PDF resume with pypdf and detects skills with an alias dictionary (JS → JavaScript).',
      'Takes a job description by URL, pasted text or both, and computes a transparent keyword-overlap match score.',
      'Gives concrete feedback on sections, action verbs, measurable achievements and length.',
    ],
    impact: [
      'Every match traces to a specific rule or keyword, and the score is documented as an indicator, not an ATS score.',
    ],
    metrics: [],
    stack: ['Python', 'Gradio', 'pypdf', 'Rule-based NLP', 'Hugging Face Spaces'],
    skillIds: ['python', 'nlp', 'gradio'],
    related: ['placementrisk-ai', 'legal-platform'],
    github: 'https://github.com/utsavmehta24/Resume_Analyzer',
    demo: 'https://huggingface.co/spaces/utsavmehta24/Resume_Analyzer',
    source: 'GitHub README',
  },
  {
    id: 'mini-devops',
    title: 'Mini DevOps Pipeline',
    tagline: 'Zero-touch CI/CD from git push to a health-checked container on EC2',
    domain: 'devops',
    featured: false,
    problem:
      'Manual deploys are slow and error-prone, and credentials end up in places they should not.',
    built: [
      'Every push triggers GitHub Actions: Docker build, push to Docker Hub, SSH into EC2, pull, restart, then a /health check.',
      'Versioned images for rollback; credentials kept in GitHub Secrets.',
    ],
    impact: ['Deploys need no manual steps.'],
    metrics: [{ label: 'Deploy time', value: '< 2 min' }],
    stack: ['Docker', 'GitHub Actions', 'AWS EC2', 'Flask', 'Bash'],
    skillIds: ['docker', 'github-actions', 'aws', 'flask', 'linux'],
    related: ['secopspulse', 'placementrisk-ai'],
    github: 'https://github.com/utsavmehta24/mini-devops-project',
    demo: 'https://hub.docker.com/r/rockingut/devops-flask',
    image: 'project-images/default-devops.svg',
    source: 'old site data + resume PDF + GitHub repo description',
  },
  {
    id: 'fundflow',
    title: 'FundFlow',
    tagline: 'Building and back-testing mutual fund allocation strategies on Sensex data',
    domain: 'analytics',
    featured: false,
    problem: 'Choosing a fund allocation on intuition hides the trade-off between return and risk.',
    built: [
      'Cleans historical daily closing prices for leading Sensex stocks.',
      'Computes return, volatility and risk-adjusted metrics such as the Sharpe ratio, and selects a portfolio on them.',
      'Simulates long-term SIP growth and visualises the results.',
    ],
    impact: [
      'Written up as an article, "Turning Data Into Wealth: How to Build a Mutual Fund Strategy with Python", including a simulated ₹5,000-a-month SIP.',
    ],
    metrics: [],
    stack: ['Python', 'pandas', 'Jupyter'],
    skillIds: ['python', 'pandas', 'stats'],
    related: ['customer-insights'],
    github: 'https://github.com/utsavmehta24/FundFlow',
    source: 'GitHub README',
  },
  {
    id: 'refutrack',
    title: 'RefuTrack',
    tagline: 'Fifty years of UN displacement data, through an ETL into MySQL and Power BI',
    domain: 'analytics',
    featured: false,
    problem:
      'Who hosts the most refugees, where they come from, and how displacement changed over time is hard to see in raw UN tables.',
    built: [
      'Python ETL that cleans UN refugee and IDP records (1951–2001) and loads them into MySQL.',
      'Interactive Power BI dashboard of displacement trends by country, year and population type.',
      'Written up on Medium.',
    ],
    impact: ['Turns half a century of raw records into a dashboard anyone can explore.'],
    metrics: [{ label: 'Years covered', value: '1951–2001' }],
    stack: ['Python', 'MySQL', 'Power BI'],
    skillIds: ['python', 'mysql', 'sql', 'powerbi'],
    related: ['retailflow', 'student-social-media'],
    github: 'https://github.com/utsavmehta24/RefuTrack',
    source: 'GitHub README',
  },
  {
    id: 'timetable',
    title: 'TimeTable App v2.0',
    tagline: 'A local-first Android timetable app with cloud sync',
    domain: 'fullstack',
    featured: false,
    problem: 'Teachers and students need one timetable that works offline and stays in sync.',
    built: [
      'Multi-role Android app (teacher and student views) with strict OOP design.',
      'Thread-safe background work with ExecutorService.',
      'Local-first storage with MongoDB Atlas sync and conflict resolution.',
    ],
    impact: ['Previously published on the Amazon Appstore; the v1.0.0 APK is on GitHub.'],
    metrics: [],
    // Confirmed by Utsav (Dec 2026): Kotlin.
    stack: ['Kotlin', 'Android', 'MongoDB Atlas', 'Material Design 3'],
    skillIds: ['kotlin', 'mongodb'],
    related: ['eco-raddi'],
    github: 'https://github.com/utsavmehta24/Time-Table',
    demo: 'https://github.com/utsavmehta24/Time-Table/releases/tag/v1.0.0',
    source: 'old site data + resume PDF',
  },
  {
    id: 'retail-store-sql',
    title: 'Retail Store SQL',
    tagline: 'A retail schema and six levels of progressively harder SQL',
    domain: 'data',
    featured: false,
    problem:
      'Learning SQL beyond SELECT needs a realistic schema and problems that build on each other.',
    built: [
      'Designed a relational retail schema.',
      'Queries across six difficulty levels: joins, subqueries, aggregations, CTEs, window functions (RANK, LAG/LEAD) and set operations.',
    ],
    impact: ['Built as a teaching resource others can work through.'],
    metrics: [{ label: 'Difficulty levels', value: '6' }],
    stack: ['SQL', 'PostgreSQL', 'MySQL'],
    skillIds: ['sql', 'postgresql', 'mysql'],
    related: ['retailflow'],
    github: 'https://github.com/utsavmehta24/retail-store-sql',
    image: 'project-images/default-data.svg',
    source: 'old site data + resume PDF',
  },
  // Projects below come from the old site and GitHub but were not in Utsav's brief list.
  {
    id: 'legal-platform',
    title: 'Legal Aid Platform',
    tagline: 'AI case summaries and lawyer matching on a serverless free tier',
    domain: 'ml',
    featured: false,
    problem:
      'Citizens who need pro-bono legal help struggle to understand their case and find the right lawyer.',
    built: [
      'A large-language-model API in Firebase Cloud Functions summarises case files and suggests relevant law citations.',
      'In-memory TF-IDF and cosine-similarity matching between cases and lawyers.',
    ],
    impact: ['Runs at $0 per month on the GCP free tier.'],
    metrics: [
      { label: 'Monthly cost', value: '$0' },
      { label: 'Matching latency', value: '< 150 ms' },
    ],
    stack: ['LLM API', 'Firebase Functions', 'TF-IDF', 'React', 'TypeScript', 'GCP'],
    skillIds: ['llm-apis', 'nlp', 'gcp', 'react', 'typescript'],
    related: ['resume-analyzer'],
    github: 'https://github.com/utsavmehta24/SIH-Website',
    demo: 'https://sihwebsite-lac.vercel.app',
    image: 'project-images/legal-platform.svg',
    source: 'old site data',
  },
  {
    id: 'customer-insights',
    title: 'Customer Insights EDA',
    tagline: 'Hypothesis testing on 10,000+ customer records',
    domain: 'analytics',
    featured: false,
    problem: 'Retention and targeting decisions need evidence, not hunches.',
    built: [
      'Statistical EDA with t-tests, ANOVA and chi-square tests, written up as business recommendations.',
    ],
    impact: ['Quantified recommendations for retention and demographic targeting.'],
    metrics: [{ label: 'Records', value: '10,675+' }],
    stack: ['Python', 'pandas', 'SciPy', 'seaborn'],
    skillIds: ['python', 'pandas', 'stats'],
    related: ['fundflow'],
    github: 'https://github.com/utsavmehta24/Customer-Insights-EDA-Analysis',
    source: 'old site data',
  },
  {
    id: 'student-social-media',
    title: 'Student Social Media Analytics',
    tagline: 'A six-page Power BI suite on social media, sleep and grades',
    domain: 'analytics',
    featured: false,
    problem:
      'How social media use relates to sleep and academic performance is easy to argue about and hard to see.',
    built: [
      'Star-schema model with DAX measures, drill-through diagnostic cards and bookmark navigation across six pages.',
    ],
    impact: ['Makes 10,000+ student records explorable by non-analysts.'],
    metrics: [{ label: 'Records', value: '10,000+' }],
    stack: ['Power BI', 'DAX', 'Star schema'],
    skillIds: ['powerbi', 'star-schema'],
    related: ['refutrack', 'municipal-real-estate'],
    github: 'https://github.com/utsavmehta24/Student-social-media-analytics',
    source: 'old site data',
  },
  {
    id: 'municipal-real-estate',
    title: 'Municipal Real Estate Portal',
    tagline: 'A Tableau storyboard of US municipal property sales, 2011–2022',
    domain: 'analytics',
    featured: false,
    problem:
      'Executives need one view of sales, valuations, zoning and tax ratios across a decade.',
    built: ['Interactive Tableau Public dashboard and executive storyboard.'],
    impact: ['Published publicly on Tableau.'],
    metrics: [{ label: 'Years covered', value: '2011–2022' }],
    stack: ['Tableau'],
    skillIds: ['tableau'],
    related: ['student-social-media'],
    github: 'https://github.com/utsavmehta24/Municipal-real-estate-performance-portal',
    demo: 'https://public.tableau.com/app/profile/utsav.mehta3047/viz/MunicipalRealEstatePerformancePortal/RealEstatePerformanceInsights',
    source: 'GitHub repo description',
  },
  {
    id: 'amazon-sales-excel',
    title: 'Amazon Sales Analysis',
    tagline: 'An Excel dashboard of Amazon sales, profit and regional targets',
    domain: 'analytics',
    featured: false,
    problem: 'Sales, profit and target performance are scattered across raw order rows.',
    built: [
      'Pivot tables and calculated fields for sales, profit and quantity analysis.',
      'Region-wise target versus actual comparison.',
      'Interactive dashboard with slicers, in a macro-enabled workbook that automates the refresh.',
    ],
    impact: ['One workbook that answers the main sales questions without touching the raw data.'],
    metrics: [],
    stack: ['Excel', 'VBA'],
    skillIds: ['excel'],
    related: ['municipal-real-estate', 'refutrack'],
    github: 'https://github.com/utsavmehta24/SalesDataAnalysis',
    source: 'LinkedIn post + GitHub README',
  },
  {
    id: 'data-encryption',
    title: 'Flask Cryptography Web App',
    tagline: 'Encrypt and decrypt text in the browser, and share the result as a QR code',
    domain: 'fullstack',
    featured: false,
    problem:
      'Sharing sensitive text safely needs encryption that non-specialists can actually use.',
    built: [
      'Flask app with Fernet symmetric encryption and decryption.',
      'Generates a QR code of the encrypted text for sharing.',
      'Simple HTML and CSS interface.',
    ],
    impact: ['Open source, with file encryption and user accounts as next steps.'],
    metrics: [],
    stack: ['Python', 'Flask', 'cryptography (Fernet)', 'HTML', 'CSS'],
    skillIds: ['python', 'flask'],
    related: ['secopspulse'],
    github: 'https://github.com/utsavmehta24/Data-Encryption',
    source: 'LinkedIn post + GitHub README',
  },
];

/* ------------------------------------------------- SERVE: experience */

export const CURRENT_ROLE = {
  title: 'Analyst',
  org: 'dentsu',
  // LinkedIn lists the role as Analyst at Dentsu Global Services, Bengaluru (hybrid).
  start: 'Aug 2026',
  // Keep this high-level: no clients, internal tools or confidential details.
  team: TODO_CONFIRM,
  summary: `Analyst at dentsu since August 2026. ${TODO_CONFIRM}: a one-line, non-confidential description of the work.`,
};

export const TIMELINE: Milestone[] = [
  {
    id: 'clubs',
    date: 'Jan – Sep 2024',
    sortKey: '2024-01',
    title: 'Technical Specialist at DSAII Club and PR Lead at DevKraft Club',
    org: 'Dr. D.Y. Patil Institute of Technology',
    body: 'Led AI/ML, data engineering and DevOps workshops; ran outreach and events for a 500+ member community.',
    kind: 'leadership',
  },
  {
    id: 'internship',
    // Confirmed by Utsav (Dec 2026): ended May 2025.
    date: 'Dec 2024 – May 2025',
    sortKey: '2024-12',
    title: 'Network Executive intern',
    org: 'VardhmanInfo Services Pvt. Ltd, Rajkot',
    body: 'Python automation and ETL on AWS (S3, EC2) for infrastructure monitoring; SQL anomaly checks on system-health KPIs; root-cause analysis of incidents.',
    kind: 'work',
  },
  {
    id: 'hackathon',
    // Utsav (Dec 2026): about two years ago; exact month not remembered.
    date: '2024',
    sortKey: '2024-10',
    // Confirmed by Utsav (Dec 2026): 1st place here; a separate Special Prize at an Ideathon pitch.
    title: '1st place, AI-Driven Circular Economy Hackathon',
    body: 'Eco Raddi, a scrap marketplace with ML pricing, competing against 30+ teams.',
    kind: 'award',
  },
  {
    id: 'patent',
    date: 'Dec 2025',
    sortKey: '2025-12',
    title: 'Patent application filed',
    // Title from Utsav's LinkedIn post announcing publication by the Indian Patent Office.
    body: '“Eco-Raddi: Platform for Hassle-Free Scrap Collection”, later published by the Indian Patent Office.',
    kind: 'patent',
  },
  {
    id: 'graduation',
    date: 'Jun 2026',
    sortKey: '2026-06',
    title: 'Graduated, B.E. in AI & Data Science',
    org: 'Dr. D.Y. Patil Institute of Technology, Pune',
    body: `CGPA ${EDUCATION.cgpa}.`,
    kind: 'education',
  },
  {
    id: 'dentsu',
    date: 'Aug 2026',
    sortKey: '2026-08',
    title: 'Analyst',
    org: 'dentsu',
    body: CURRENT_ROLE.summary,
    kind: 'work',
    highlight: true,
  },
];

export const ACHIEVEMENTS = [
  '1st place with Eco Raddi, AI-Driven Circular Economy Hackathon (30+ teams)',
  'Special Prize and cash award for the Eco Raddi pitch at an Ideathon',
  'Patent application filed, December 2025 (Eco Raddi)',
  '3rd place, Code-e-Fiesta DSA competition (GeeksforGeeks)',
  'Technical Specialist, DSAII Club (2024)',
  'PR Lead, DevKraft Club (2024)',
];

/** Brief says 8 certifications (AWS, IBM, Linux Foundation, Udemy); only 5 are on record. */
export const CERTIFICATIONS: Certification[] = [
  { title: 'AWS Cloud Practitioner Essentials', issuer: 'Amazon Web Services' },
  { title: 'AWS Introduction to Generative AI', issuer: 'Amazon Web Services' },
  { title: 'AWS Educate: Introduction to Cloud 101', issuer: 'Amazon Web Services' },
  { title: 'Introduction to Linux (LFS101)', issuer: 'The Linux Foundation (edX)' },
  { title: 'Complete Guide to TensorFlow for Deep Learning with Python', issuer: 'Udemy' },
  // From LinkedIn (Dec 2026). The IBM certificate in the brief is not on LinkedIn, so it is left out.
  { title: 'Data Analytics with GenAI', issuer: 'Career247' },
  { title: 'Introduction to Data Science', issuer: 'Simplilearn SkillUp' },
  {
    title: 'Excel 365: PivotTables, logical functions and collaboration (5 courses)',
    issuer: 'Skillsoft',
  },
];

/* ------------------------------------------------------- what's next */

export const NEXT = {
  heading: 'What I want to build next',
  body: 'Data platforms and ML systems that run reliably in production: streaming ingestion, feature pipelines, model serving and the monitoring that keeps them honest. I am looking for AI, data engineering and MLOps roles.',
};

/* ------------------------------------------------------ stage copy */

export const STAGES: Record<Stage, { label: string; heading: string; body: string }> = {
  ingest: {
    label: 'Ingest',
    heading: 'Foundations',
    body: EDUCATION.foundations,
  },
  transform: {
    label: 'Transform',
    heading: 'The stack',
    body: 'Tools I have used to clean, move and model data, grouped by what they do in a pipeline.',
  },
  model: {
    label: 'Model',
    heading: 'Things I built',
    body: 'Sixteen projects, grouped and coloured by the kind of work. Hover one to light up the projects that share its skills; open a card for the problem, the build and the result.',
  },
  serve: {
    label: 'Serve',
    heading: 'Where it goes',
    body: 'From an internship and a patent filing to an Analyst role at dentsu, and next, AI and data engineering.',
  },
};

/** Ids the AI agent and the camera can focus. */
export const NODE_IDS = PROJECTS.map((p) => p.id);
