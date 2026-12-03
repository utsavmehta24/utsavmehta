/**
 * Offline keyword matcher used by the portfolio chat.
 * The answer is templated from matched project titles and taglines only; it never invents.
 */
import { PROJECTS, SKILLS } from '../data/profile';
import { KNOWLEDGE, PROJECT_IDS } from './knowledge';
import type { Chunk } from './knowledge';

export interface AskResult {
  answer: string;
  focusNodeIds: string[];
}

const STOP = new Set(
  (
    'a an and are as at be by can did do does for from has have how i in is it its me my of on or ' +
    'show tell about what which who with you your utsav utsavs his he work works worked build built ' +
    'building made make any all some project projects experience have used use using ' +
    'please give list the to that this was were will would should could there their them they we our us if so but not no yes than then into over also more most other such only own same too very just'
  ).split(' '),
);

/** Synonym map: a query term or phrase expands to related tokens. */
const SYNONYMS: Record<string, string[]> = {
  mlops: ['mlflow', 'evidently', 'airflow', 'drift', 'retraining'],
  'data engineering': ['pyspark', 'airflow', 'etl', 'pipeline', 'warehouse', 'star schema'],
  devops: ['docker', 'ansible', 'terraform', 'github actions', 'ci/cd'],
  cloud: ['aws', 'gcp', 'localstack'],
  ml: ['xgboost', 'lightgbm', 'shap', 'scikit-learn'],
  analytics: ['power bi', 'tableau', 'dax'],
  bi: ['power bi', 'tableau', 'dax'],
  genai: ['llm', 'language model', 'langchain', 'rag'],
  llm: ['genai', 'language model', 'langchain', 'rag'],
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, ' ')
    .trim();

const stem = (t: string) =>
  t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t;

/** Shared tokenizer: lowercase, split on non-alphanumerics, drop stop words, light stemming. */
export function tokenize(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((t) => t && !STOP.has(t))
    .map(stem);
}

interface Term {
  token: string;
  weight: number;
}

/** Query terms with synonym expansion. Expanded terms count less than literal ones. */
export function queryTerms(question: string): Term[] {
  const norm = ` ${normalize(question)} `;
  const terms = new Map<string, number>();
  for (const t of tokenize(question)) terms.set(t, 1);
  for (const [key, aliases] of Object.entries(SYNONYMS)) {
    if (norm.includes(` ${normalize(key)} `) || norm.includes(` ${normalize(key)}s `)) {
      for (const a of aliases) for (const t of tokenize(a)) if (!terms.has(t)) terms.set(t, 0.7);
    }
  }
  return [...terms].map(([token, weight]) => ({ token, weight }));
}

const chunkTokens = new Map<string, Set<string>>();
const docFreq = new Map<string, number>();
for (const c of KNOWLEDGE) {
  const set = new Set(tokenize(c.text));
  chunkTokens.set(c.id, set);
  for (const t of set) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);
}
const N = KNOWLEDGE.length;
const idf = (t: string) => Math.log(1 + N / (1 + (docFreq.get(t) ?? 0)));

/** Score every chunk against the question (shared with the server's retrieval). */
export function scoreChunks(question: string): { chunk: Chunk; score: number }[] {
  const terms = queryTerms(question);
  return KNOWLEDGE.map((chunk) => {
    const set = chunkTokens.get(chunk.id)!;
    let score = 0;
    for (const { token, weight } of terms) if (set.has(token)) score += weight * idf(token);
    return { chunk, score };
  }).sort((a, b) => b.score - a.score);
}

/** Skills that are listed on the site but used by no project. */
const unusedSkills = SKILLS.filter((s) => !PROJECTS.some((p) => p.skillIds.includes(s.id)));

const NO_MATCH =
  "I don't have anything on that in Utsav's portfolio. Try asking about MLOps, data pipelines or a specific project.";

export function localMatch(question: string): AskResult {
  const q = question.trim();
  if (!q) return { answer: NO_MATCH, focusNodeIds: [] };

  // Literal mentions of skills with no project behind them: say so honestly.
  const literal = new Set(tokenize(q));
  const unused = unusedSkills.filter((s) => tokenize(s.name).some((t) => literal.has(t)));

  const projectScores = scoreChunks(q).filter((r) => r.chunk.kind === 'project' && r.score > 0);
  const top = projectScores[0]?.score ?? 0;
  const matches = projectScores
    .filter((r) => r.score >= top * 0.5)
    .slice(0, 3)
    .map((r) => PROJECTS.find((p) => p.id === r.chunk.projectIds[0])!)
    .filter(Boolean);

  const parts: string[] = [];
  if (unused.length) {
    const names = unused.map((s) => s.name).join(' and ');
    parts.push(
      `${names} ${unused.length > 1 ? 'are' : 'is'} listed among Utsav's skills, but none of his portfolio projects uses ${unused.length > 1 ? 'them' : 'it'}.`,
    );
  }
  // If the only signal was an unused skill, don't pad with weak project matches.
  const useMatches = matches.length > 0 && (!unused.length || top >= 3);
  if (useMatches) {
    parts.push(`Closest matches: ${matches.map((p) => `${p.title} (${p.tagline})`).join(', ')}.`);
  }
  if (!parts.length) return { answer: NO_MATCH, focusNodeIds: [] };

  return {
    answer: parts.join(' '),
    focusNodeIds: useMatches
      ? matches.map((p) => p.id).filter((id) => PROJECT_IDS.includes(id))
      : [],
  };
}
