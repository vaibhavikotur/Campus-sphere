import { useState } from 'react';
import { MapPin, MessageSquareText, Search, ShieldAlert, ThumbsUp, X } from 'lucide-react';
import { appConfig } from '../../config/appConfig';
import { PageHeroBanner } from '../PageHeroBanner';
import type {
  BranchCode,
  ConcreteBranch,
  WikiLocation,
  WikiPost,
  WikiSortMode,
} from '../../types/campus';
import { computeWikiRelevanceScore } from '../../utils/campusHelpers';

interface WikiViewProps {
  posts: WikiPost[];
  globalSearch: string;
  branchFilter: BranchCode;
  userBranch: ConcreteBranch;
  onToggleLike: (postId: number) => void;
  onOpenAskQuestion: () => void;
  onOpenReply: (post: WikiPost) => void;
  onPromoteToGuide: (postId: number) => void;
}

export function WikiView({
  posts,
  globalSearch,
  branchFilter,
  userBranch,
  onToggleLike,
  onOpenAskQuestion,
  onOpenReply,
  onPromoteToGuide,
}: WikiViewProps) {
  const [localSearch, setLocalSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState<'ALL' | WikiLocation>('ALL');
  const [sortMode, setSortMode] = useState<WikiSortMode>('likes');

  const combinedQuery = `${globalSearch} ${localSearch}`.trim();
  const normGlobal = globalSearch.toLowerCase().trim();
  const normLocal = localSearch.toLowerCase().trim();

  const filtered = posts.filter((post) => {
    const matchesLoc = locationFilter === 'ALL' || post.location === locationFilter;
    const text = `${post.question} ${post.answer} ${post.location} ${post.branch}`.toLowerCase();
    const matchesGlobal = !normGlobal || text.includes(normGlobal);
    const matchesLocal = !normLocal || text.includes(normLocal);
    const matchesGuide = sortMode !== 'guides' || post.isGuide;
    return matchesLoc && matchesGlobal && matchesLocal && matchesGuide;
  });

  const scored = filtered.map((post) => ({
    post,
    relevanceScore: computeWikiRelevanceScore(
      post,
      combinedQuery,
      userBranch,
      branchFilter
    ),
  }));

  scored.sort((a, b) => {
    if (sortMode === 'relevance') {
      if (b.relevanceScore !== a.relevanceScore) {
        return b.relevanceScore - a.relevanceScore;
      }
      return b.post.createdAt.localeCompare(a.post.createdAt);
    }
    // Both 'likes' (Most Liked) and 'guides' sort by likes descending
    if (b.post.likes !== a.post.likes) {
      return b.post.likes - a.post.likes;
    }
    return b.post.id - a.post.id;
  });

  const sortExplanation =
    sortMode === 'likes'
      ? 'Sorted strictly by total likes (highest first).'
      : sortMode === 'relevance'
        ? `Ranked by keyword match, ${branchFilter !== 'ALL' ? branchFilter : userBranch} branch fit, guide status & recency.`
        : 'Showing permanent campus guides only, sorted by likes.';

  return (
    <section className="space-y-5">
      {/* Seamless Blended 3D Wiki & Community Banner */}
      <PageHeroBanner
        imageSrc="/hero-community.jpg"
        imageAlt="Students collaborating with books, Q&A bubbles, and guides"
        badge="Campus Knowledge Base"
        badgeIcon={<MessageSquareText className="h-3 w-3" />}
        title="Ask doubts once, help every batch after you"
        description="Search lab viva guides, PYQ counters, and project stack advice ranked by likes or relevance. Auto-moderation keeps threads helpful."
        imagePositionClass="object-[center_35%]"
        actions={
          <button
            type="button"
            onClick={onOpenAskQuestion}
            className="rounded-full bg-cream px-4 py-2 text-xs font-bold text-ink shadow transition hover:bg-peach"
          >
            + Ask Question
          </button>
        }
        stats={[
          { value: posts.length, label: 'Threads' },
          { value: posts.filter((p) => p.isGuide).length, label: 'Guides' },
        ]}
      />

      <div className="space-y-3 rounded-3xl border border-peach-border bg-cream p-4 shadow-card">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search Campus Wiki (try 'Societal', 'Lab', or 'calculator')..."
              className="w-full rounded-xl border border-peach-border bg-cream-pure py-2.5 pl-10 pr-9 text-xs text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                aria-label="Clear wiki search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle hover:bg-peach-soft hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value as 'ALL' | WikiLocation)}
            className="rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs font-medium text-ink focus:border-ink focus:outline-none"
          >
            <option value="ALL">All Campus Locations</option>
            <option value="Main Block">Main Academic Block</option>
            <option value="Lab Block">CSE / Electronics Lab Block</option>
            <option value="Library">Central Library</option>
            <option value="Hostel">Yelahanka Hostel / PG</option>
          </select>

          <button
            type="button"
            onClick={onOpenAskQuestion}
            className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-ink-hover"
          >
            + Ask Question
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'likes', label: 'Most Liked (Default)' },
                { id: 'relevance', label: 'Top Relevance' },
                { id: 'guides', label: 'Permanent Guides' },
              ] as const
            ).map((btn) => {
              const active = sortMode === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setSortMode(btn.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-ink text-cream shadow-sm'
                      : 'border border-peach-border bg-peach-soft text-ink-soft hover:bg-peach-muted hover:text-ink'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
            <ShieldAlert className="h-3.5 w-3.5 text-[#9F1239]" />
            Auto-moderation deducts{' '}
            <strong className="text-[#9F1239]">
              -{appConfig.moderationPenaltyPoints} pts
            </strong>
          </span>
        </div>

        <div className="text-[11px] font-medium text-peach-deep">{sortExplanation}</div>
      </div>

      {scored.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-peach-border bg-cream p-8 text-center text-xs text-ink-muted">
          No wiki entries match this filter. Try switching location or asking a new question.
        </div>
      ) : (
        <div className="space-y-4">
          {scored.map(({ post, relevanceScore }) => (
            <article
              key={post.id}
              className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card"
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {post.isGuide ? (
                    <span className="rounded-full bg-pastel-amberBg px-2.5 py-0.5 text-[10px] font-bold uppercase text-pastel-amber">
                      ★ Permanent Wiki Guide
                    </span>
                  ) : (
                    <span className="rounded-full border border-peach-border bg-peach-soft px-2.5 py-0.5 text-[10px] font-semibold text-ink-soft">
                      Peer Q&A
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-peach-border bg-cream-pure px-2.5 py-0.5 text-[10px] font-medium text-ink-soft">
                    <MapPin className="h-3 w-3" />
                    {post.location}
                  </span>
                  <span className="text-[11px] font-semibold text-ink-muted">
                    {post.branch}
                  </span>
                  <span className="text-[11px] text-ink-subtle">{post.createdAt}</span>
                  {sortMode === 'relevance' && (
                    <span className="rounded-full bg-pastel-lavenderBg px-2 py-0.5 text-[10px] font-bold text-pastel-lavender">
                      Score: {relevanceScore}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    post.liked
                      ? 'bg-ink text-cream'
                      : 'border border-peach-border bg-peach-soft text-ink hover:bg-peach-muted'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{post.likes} Likes</span>
                </button>
              </div>

              <h3 className="font-display text-base font-bold text-ink">
                {post.question}
              </h3>

              <p className="mt-2.5 rounded-2xl border border-peach-border bg-peach-soft/65 p-3.5 text-xs leading-relaxed text-ink">
                {post.answer}
              </p>

              {post.replies && post.replies.length > 0 && (
                <div className="mt-2.5 space-y-1.5">
                  {post.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2 text-xs text-ink-soft"
                    >
                      <span className="font-semibold text-ink">{reply.author}:</span>{' '}
                      {reply.text}
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                <span>Answered by {post.author}</span>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenReply(post)}
                    className="font-semibold text-pastel-lavender hover:underline"
                  >
                    + Add Answer / Comment
                  </button>
                  {!post.isGuide && (
                    <button
                      type="button"
                      onClick={() => onPromoteToGuide(post.id)}
                      className="font-semibold text-peach-deep hover:underline"
                    >
                      Convert to Guide (+10 pts)
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
