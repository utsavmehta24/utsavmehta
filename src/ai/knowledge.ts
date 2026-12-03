/**
 * Knowledge base for the "Ask Utsav" assistant, built from profile.ts at module load.
 * Used by the browser keyword matcher.
 * Strings carrying a [TODO: confirm] marker are rewritten as "(unconfirmed)".
 */
import {
  EDUCATION,
  NEXT,
  PERSON,
  PROJECTS,
  SKILLS,
  SKILL_DOMAINS,
  TIMELINE,
  TODO_CONFIRM,
} from '../data/profile';
import type { SkillDomain } from '../data/profile';

export type ChunkKind =
  'person' | 'education' | 'skill-domain' | 'project' | 'timeline' | 'role' | 'next';

export interface Chunk {
  id: string;
  kind: ChunkKind;
  projectIds: string[];
  text: string;
}

/** Replace the TODO marker so unverified content is flagged, never silently asserted. */
export function sanitize(s: string): string {
  return s.split(TODO_CONFIRM).join('(unconfirmed)').replace(/\s+/g, ' ').trim();
}

const list = (xs: string[]) => xs.map(sanitize).join('; ');

const skillName = new Map(SKILLS.map((s) => [s.id, s.name]));

const chunks: Chunk[] = [];

chunks.push({
  id: 'person',
  kind: 'person',
  projectIds: [],
  text: sanitize(
    `Utsav Mehta. ${PERSON.headline} ${PERSON.summary} Based in ${PERSON.location} (from ${PERSON.hometown}). ${PERSON.relocation} Looking for: ${PERSON.lookingFor.join(', ')}. Languages: ${PERSON.languages.join(', ')}.`,
  ),
});

chunks.push({
  id: 'education',
  kind: 'education',
  projectIds: [],
  text: sanitize(
    `Education: ${EDUCATION.degree}, ${EDUCATION.institution} (${EDUCATION.university}), ${EDUCATION.period}. CGPA ${EDUCATION.cgpa}. Coursework: ${EDUCATION.coursework.join(', ')}. ${EDUCATION.foundations}`,
  ),
});

chunks.push({
  id: 'role',
  kind: 'role',
  projectIds: [],
  // Deliberately minimal: nothing beyond title, employer and start month.
  text: `Current role: Analyst at dentsu since August 2026. No further details about the role, clients or tools are available or shared.`,
});

chunks.push({
  id: 'next',
  kind: 'next',
  projectIds: [],
  text: sanitize(`${NEXT.heading}: ${NEXT.body}`),
});

for (const [domain, meta] of Object.entries(SKILL_DOMAINS) as [
  SkillDomain,
  (typeof SKILL_DOMAINS)[SkillDomain],
][]) {
  const parts = SKILLS.filter((s) => s.domain === domain).map((s) => {
    const used = PROJECTS.filter((p) => p.skillIds.includes(s.id));
    return used.length
      ? `${s.name} (used in: ${used.map((p) => p.title).join(', ')})`
      : `${s.name} (listed skill, no portfolio project uses it)`;
  });
  const ids = [
    ...new Set(
      PROJECTS.filter((p) =>
        p.skillIds.some((id) => SKILLS.find((s) => s.id === id)?.domain === domain),
      ).map((p) => p.id),
    ),
  ];
  chunks.push({
    id: `skills-${domain}`,
    kind: 'skill-domain',
    projectIds: ids,
    text: `Skill domain "${meta.label}": ${meta.blurb} Skills: ${parts.join('; ')}.`,
  });
}

for (const p of PROJECTS) {
  const skills = p.skillIds.map((id) => skillName.get(id) ?? id).join(', ');
  chunks.push({
    id: `project-${p.id}`,
    kind: 'project',
    projectIds: [p.id],
    text: sanitize(
      `Project "${p.title}" (id: ${p.id}): ${p.tagline}. Problem: ${p.problem} Built: ${list(p.built)}. Impact: ${list(p.impact)}. Metrics: ${
        p.metrics.length
          ? p.metrics.map((m) => `${m.label} ${m.value}`).join(', ')
          : 'none recorded'
      }. Stack: ${p.stack.join(', ')}. Skills: ${skills}.`,
    ),
  });
}

for (const m of TIMELINE) {
  // The dentsu entry is covered by the minimal role chunk.
  if (m.id === 'dentsu') continue;
  const ids = PROJECTS.filter((p) => m.body.includes(p.title)).map((p) => p.id);
  chunks.push({
    id: `timeline-${m.id}`,
    kind: 'timeline',
    projectIds: ids,
    text: sanitize(
      `Timeline (${m.kind}), ${m.date}: ${m.title}${m.org ? `, ${m.org}` : ''}. ${m.body}`,
    ),
  });
}

export const KNOWLEDGE: readonly Chunk[] = chunks;
export const PROJECT_IDS: readonly string[] = PROJECTS.map((p) => p.id);
