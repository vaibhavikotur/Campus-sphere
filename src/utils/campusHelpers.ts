import { BANNED_WORDS } from '../data/sampleData';
import type { ConcreteBranch, WikiPost } from '../types/campus';

export function sanitizeAndModerateText(rawText: string): {
  cleanText: string;
  flagged: boolean;
} {
  let moderated = rawText;
  let flagged = false;

  for (const word of BANNED_WORDS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    if (regex.test(moderated)) {
      flagged = true;
      moderated = moderated.replace(regex, '*'.repeat(word.length));
    }
  }

  return { cleanText: moderated, flagged };
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CS';
  return parts
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function inferBranchFromLabel(label: string): ConcreteBranch {
  if (label.startsWith('ISE')) return 'ISE';
  if (label.startsWith('AIML')) return 'AIML';
  if (label.startsWith('ECE')) return 'ECE';
  return 'CSE';
}

export function getMentorTier(points: number): 'Platinum' | 'Gold' | 'Silver' {
  if (points >= 100) return 'Platinum';
  if (points >= 70) return 'Gold';
  return 'Silver';
}

/**
 * Computes a relevance score distinct from raw like counts so
 * "Top Relevance" and "Most Liked" visibly prioritize different signals:
 *  - Query keyword matches in question, answer, location, or branch
 *  - Branch alignment with the active user/filter branch
 *  - Permanent guide status
 *  - Recency bonus
 *  - Dampened (log) likes factor
 */
export function computeWikiRelevanceScore(
  post: WikiPost,
  query: string,
  preferredBranch: ConcreteBranch,
  activeBranchFilter: string
): number {
  let score = 0;

  // Keyword matching
  const terms = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const qText = post.question.toLowerCase();
  const aText = post.answer.toLowerCase();
  const metaText = `${post.branch} ${post.location} ${post.author}`.toLowerCase();

  for (const term of terms) {
    if (qText.includes(term)) score += 40;
    if (aText.includes(term)) score += 20;
    if (metaText.includes(term)) score += 10;
  }

  // Branch relevance (specific match outranks generic ALL)
  const targetBranch =
    activeBranchFilter !== 'ALL' ? activeBranchFilter : preferredBranch;
  if (post.branch === targetBranch) {
    score += 24;
  } else if (post.branch === 'ALL') {
    score += 8;
  }

  // Guide bonus
  if (post.isGuide) {
    score += 12;
  }

  // Recency bonus (newer posts get up to +14)
  const parsedTime = Date.parse(post.createdAt);
  if (!Number.isNaN(parsedTime)) {
    const refTime = Date.parse('2026-11-25');
    const daysAgo = Math.max(0, (refTime - parsedTime) / (1000 * 60 * 60 * 24));
    score += Math.max(0, Math.round(14 - daysAgo * 0.3));
  }

  // Modest log-scaled likes factor so high likes alone don't dominate relevance
  score += Math.round(Math.log2(Math.max(1, post.likes) + 1) * 1.5);

  return score;
}
