import { makeUniqueId } from "../utils/uniqueId";
import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CustomPlayer, JourneyState, EvolutiveSocialPost, SocialPost } from "../types";
import { initSocialFeed } from "../engine/JourneyEngine";
import {
  Heart,
  BadgeCheck,
  Bookmark,
  Send,
  PlusCircle,
  Sparkles,
  Flame,
  MessageSquare,
  Repeat,
  Check,
} from "lucide-react";

interface Props {
  player: CustomPlayer;
  state?: JourneyState;
  setState?: React.Dispatch<React.SetStateAction<JourneyState>>;
}

export const SocialHistoryTab: React.FC<Props> = ({ player, state, setState }) => {
  const [likedPostIds, setLikedPostIds] = useState<Record<string, boolean>>({});
  const [repostedIds, setRepostedIds] = useState<Record<string, boolean>>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>({});
  const [pollVotes, setPollVotes] = useState<Record<string, number>>({});
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newPostText, setNewPostText] = useState("");
  const [activeFilter, setActiveFilter] = useState<"ALL" | "BREAKING" | "FAN" | "POLL">("ALL");

  const formatNumber = (num?: number) => {
    if (num === undefined || num === null || isNaN(num)) return "0";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return Math.round(num).toString();
  };

  const followersCount =
    state?.fans ||
    player.socialProfile?.followers ||
    Math.max(12000, Math.floor((player.ovr || 65) * 1500));
  const postsCount = (state?.socialFeed?.length || 0) + (player.socialProfile?.posts || 12);
  const isVerified = state ? state.reputation > 35 : true;
  const playerHandle = player.name.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "player";

  const historyPosts: EvolutiveSocialPost[] = player.socialProfile?.history || [];
  const livePosts: SocialPost[] = state?.socialFeed || [];

  const feedSource = useMemo(() => {
    const activeClub = state?.club || player.startClub || "FC";
    const activeClubName = typeof activeClub === "string" ? activeClub : activeClub?.name || "FC";
    const debutOpts = {
      clubTier: typeof activeClub === "object" ? activeClub?.tier : undefined,
      league: typeof activeClub === "object" ? activeClub?.league : undefined,
      clubReputation: typeof activeClub === "object" ? activeClub?.reputation : undefined,
      ovr: state?.ovr || player.ovr,
      fans: followersCount,
      reputation: state?.reputation,
      contractYears: state?.contractYearsLeft,
      stage: "debut" as const,
    };

    if (livePosts.length === 0) {
      return initSocialFeed(player, state?.year || 2026, activeClub, debutOpts);
    }

    // Reconcile older saves where season-0 debut posts were built from a pre-intro placeholder club
    if ((state?.careerSeasons?.length || 0) === 0 && activeClubName && activeClubName !== "Free Agent") {
      const hasMismatchedDebut = livePosts.some(
        (p) =>
          (p.id === "init_fabrizio" || p.id === "init_club_fans") &&
          !p.content.includes(activeClubName) &&
          !(p.sender || "").includes(activeClubName),
      );
      if (hasMismatchedDebut) {
        const reconciledDebut = initSocialFeed(player, state?.year || 2026, activeClub, debutOpts);
        const nonDebutPosts = livePosts.filter(
          (p) => p.id !== "init_fabrizio" && p.id !== "init_club_fans",
        );
        return [...nonDebutPosts, ...reconciledDebut];
      }
    }

    return livePosts;
  }, [livePosts, state?.club, state?.year, state?.ovr, state?.reputation, state?.contractYearsLeft, state?.careerSeasons?.length, player, followersCount]);

  const filteredPosts = useMemo(() => {
    if (activeFilter === "ALL") return feedSource;
    if (activeFilter === "BREAKING") {
      return feedSource.filter((p) => p.type === "breaking" || p.type === "award");
    }
    if (activeFilter === "POLL") {
      return feedSource.filter((p) => p.type === "poll" || p.type === "meme");
    }
    return feedSource.filter((p) => p.type === "celebration" || p.type === "match");
  }, [feedSource, activeFilter]);

  const handleToggleLike = (id: string) => {
    setLikedPostIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleRepost = (id: string) => {
    setRepostedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleVotePoll = (postId: string, optionIdx: number) => {
    setPollVotes((prev) => ({ ...prev, [postId]: optionIdx }));
  };

  const handleCreatePost = () => {
    if (!newPostText.trim() || !setState || !state) return;

    const newPost: SocialPost = {
      id: makeUniqueId("user_post"),
      sender: player.name,
      username: playerHandle,
      avatarColor: "bg-indigo-600",
      verified: true,
      content: newPostText.trim(),
      likes: Math.floor(followersCount * 0.18 + Math.random() * 5000),
      reposts: Math.floor(followersCount * 0.02 + Math.random() * 800),
      type: "celebration",
      year: state.year,
      comments: [
        {
          id: makeUniqueId("c"),
          username: "OfficialFanClub",
          avatarColor: "bg-rose-600",
          text: "Always behind you! Give it everything out there.",
          likes: 420,
          verified: true,
        },
      ],
    };

    setState((s) => ({
      ...s,
      fans: Math.min(1000000000, (s.fans || 55000) + Math.floor(Math.random() * 5000 + 1000)),
      aura: Math.min(100, (s.aura || 0) + 2),
      socialFeed: [newPost, ...(s.socialFeed || [])],
    }));

    setNewPostText("");
    setShowNewPostModal(false);
  };

  const getTypeLabel = (type?: string) => {
    switch (type) {
      case "breaking":
        return "Breaking";
      case "celebration":
        return "Club & Fans";
      case "award":
        return "Award";
      case "poll":
        return "Fan Poll";
      case "meme":
        return "Terrace";
      case "match":
        return "Matchday";
      default:
        return "Update";
    }
  };

  const getRarityClass = (rarity: string) => {
    switch (rarity) {
      case "Mythic":
        return "text-fuchsia-600 dark:text-fuchsia-400";
      case "Legendary":
        return "text-amber-600 dark:text-amber-400";
      case "Epic":
        return "text-purple-600 dark:text-purple-400";
      case "Rare":
        return "text-sky-600 dark:text-sky-400";
      default:
        return "text-[var(--text-muted)]";
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full animate-slideUp">
      {/* Crisp Editorial Social Profile Header */}
      <div className="paper-bg p-5 sm:p-6 rounded-xl border border-[var(--border-color)]">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center font-black text-3xl text-[var(--theme-accent)] font-display shrink-0">
            {player.name.charAt(0)}
          </div>

          <div className="flex-1 text-center md:text-left min-w-0">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-1.5">
              <h1 className="text-2xl font-black text-[var(--text-primary)] font-display uppercase tracking-tight">
                {player.name}
              </h1>
              {isVerified && (
                <BadgeCheck className="w-5 h-5 text-sky-500 shrink-0" />
              )}
              <span className="text-xs font-mono text-[var(--text-muted)]">
                @{playerHandle}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-muted)] mb-4">
              {player.position} ·{" "}
              <span className="font-semibold text-[var(--text-primary)]">
                {state?.club?.name || player.startClub || "FC"}
              </span>{" "}
              · Public Profile
            </p>

            <div className="flex justify-center md:justify-start gap-8 border-t border-[var(--border-color)] pt-3">
              <div>
                <span className="font-black text-lg text-[var(--text-primary)] font-mono tabular-nums block leading-tight">
                  {formatNumber(postsCount)}
                </span>
                <span className="text-[11px] text-[var(--text-faint)] uppercase tracking-wider font-semibold">
                  Posts
                </span>
              </div>
              <div>
                <span className="font-black text-lg text-emerald-600 dark:text-emerald-400 font-mono tabular-nums block leading-tight">
                  {formatNumber(followersCount)}
                </span>
                <span className="text-[11px] text-[var(--text-faint)] uppercase tracking-wider font-semibold">
                  Followers
                </span>
              </div>
              <div>
                <span className="font-black text-lg text-[var(--theme-accent)] font-mono tabular-nums block leading-tight">
                  {state?.aura || 15}
                </span>
                <span className="text-[11px] text-[var(--text-faint)] uppercase tracking-wider font-semibold">
                  Global Aura
                </span>
              </div>
            </div>
          </div>

          {setState && (
            <button
              type="button"
              onClick={() => setShowNewPostModal(true)}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[var(--theme-accent)] text-[var(--bg-primary)] font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:opacity-90 transition-opacity shrink-0 cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Post</span>
            </button>
          )}
        </div>
      </div>

      {/* New Post Modal */}
      {showNewPostModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[90] bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="paper-bg border border-[var(--border-color)] rounded-t-2xl sm:rounded-xl max-w-lg w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto pb-safe shadow-2xl animate-scaleUp">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[var(--border-color)]">
              <h3 className="font-black text-lg text-[var(--text-primary)] font-display uppercase tracking-wide flex items-center gap-2">
                <Send className="w-4 h-4 text-[var(--theme-accent)]" /> Share An Update
              </h3>
              <button
                type="button"
                onClick={() => setShowNewPostModal(false)}
                className="min-h-[36px] px-3 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold cursor-pointer"
              >
                Close
              </button>
            </div>

            <textarea
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              placeholder="Share your thoughts on training, the upcoming fixture, or thank the supporters..."
              rows={4}
              className="w-full p-3.5 rounded-lg paper-darker border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--theme-accent)] mb-4 resize-none"
            />

            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-mono font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> +Followers &amp; +2 Global Aura
              </span>
              <button
                type="button"
                onClick={handleCreatePost}
                disabled={!newPostText.trim()}
                className="min-h-[40px] px-5 py-2 rounded-lg bg-[var(--theme-accent)] text-[var(--bg-primary)] disabled:opacity-50 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
              >
                Publish Post <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>,
          document.body,
        )}

      {/* Live Social Chatter Feed */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-500 shrink-0" />
            <h3 className="font-black text-base text-[var(--text-primary)] font-display uppercase tracking-wide">
              Live Social Chatter &amp; Headlines
            </h3>
            <span className="text-xs font-mono text-[var(--text-faint)] tabular-nums">
              · Season {state?.year || 2026}
            </span>
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg paper-darker border border-[var(--border-color)] self-start sm:self-auto">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "BREAKING", label: "Headlines" },
                { id: "FAN", label: "Fans & Match" },
                { id: "POLL", label: "Polls & Banter" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeFilter === f.id
                    ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Posts List */}
        {filteredPosts.length === 0 ? (
          <div className="paper-darker p-8 rounded-xl border border-[var(--border-color)] text-center text-xs text-[var(--text-muted)]">
            No posts in this category yet—simulate matches or publish an update above.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredPosts.map((post) => {
              const isLiked = Boolean(likedPostIds[post.id]);
              const isReposted = Boolean(repostedIds[post.id]);
              const isBookmarked = Boolean(bookmarkedIds[post.id]);
              const likesCount = (post.likes || 0) + (isLiked ? 1 : 0);
              const repostsCount = (post.reposts || 0) + (isReposted ? 1 : 0);
              const commentsCount = post.comments ? post.comments.length : 0;
              const cleanHandle = (
                post.username || post.sender.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase()
              ).replace(/^@+/, "");
              const selectedPollOption = pollVotes[post.id];

              return (
                <article
                  key={post.id}
                  className="paper-bg p-5 rounded-xl border border-[var(--border-color)] transition-colors hover:border-[var(--theme-accent)]/50"
                >
                  {/* Header */}
                  <div className="flex justify-between items-start gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-sm shrink-0 ${
                          post.avatarColor?.startsWith("#") ? "bg-indigo-600" : post.avatarColor || "bg-indigo-600"
                        }`}
                      >
                        {post.sender ? post.sender.charAt(0) : "S"}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-[var(--text-primary)] truncate">
                            {post.sender}
                          </span>
                          {post.verified && (
                            <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
                          )}
                        </div>
                        <span className="text-xs text-[var(--text-faint)] font-mono block truncate">
                          @{cleanHandle} · {post.year}
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] shrink-0">
                      {getTypeLabel(post.type)}
                    </span>
                  </div>

                  {/* Content */}
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-3.5 whitespace-pre-line">
                    {post.content}
                  </p>

                  {/* Interactive Poll when present */}
                  {post.poll && post.poll.options?.length > 0 && (
                    <div className="mb-4 p-3 rounded-lg paper-darker border border-[var(--border-color)] space-y-2">
                      {(() => {
                        const baseVotes = post.poll.votes || post.poll.options.map(() => 100);
                        const totalVotes =
                          baseVotes.reduce((a, b) => a + b, 0) +
                          (selectedPollOption !== undefined ? 1 : 0);

                        return (
                          <>
                            {post.poll.options.map((opt, idx) => {
                              const optVotes = (baseVotes[idx] || 0) + (selectedPollOption === idx ? 1 : 0);
                              const pct = totalVotes > 0 ? Math.round((optVotes / totalVotes) * 100) : 0;
                              const isChosen = selectedPollOption === idx;
                              const showResults = selectedPollOption !== undefined;

                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleVotePoll(post.id, idx)}
                                  className={`w-full relative overflow-hidden rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                    isChosen
                                      ? "border-[var(--theme-accent)] font-bold text-[var(--text-primary)]"
                                      : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--theme-accent)]/60"
                                  }`}
                                >
                                  {showResults && (
                                    <span
                                      className="absolute inset-y-0 left-0 opacity-15 pointer-events-none"
                                      style={{
                                        width: `${pct}%`,
                                        backgroundColor: "var(--theme-accent)",
                                      }}
                                    />
                                  )}
                                  <span className="relative z-10 flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-1.5">
                                      {isChosen && <Check className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />}
                                      <span>{opt}</span>
                                    </span>
                                    {showResults && (
                                      <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                                        {pct}%
                                      </span>
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                            <div className="text-[10px] font-mono text-[var(--text-faint)] pt-0.5 tabular-nums">
                              {totalVotes.toLocaleString()} votes {selectedPollOption !== undefined ? "· Vote recorded" : "· Click an option to vote"}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)] font-mono font-bold tabular-nums">
                    <div className="flex items-center gap-6">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(post.id)}
                        className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isLiked ? "text-rose-500" : "hover:text-rose-500"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-500" : ""}`} />
                        <span>{formatNumber(likesCount)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleRepost(post.id)}
                        className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isReposted ? "text-emerald-500" : "hover:text-emerald-500"
                        }`}
                      >
                        <Repeat className="w-4 h-4" />
                        <span>{formatNumber(repostsCount)}</span>
                      </button>
                      <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                        <MessageSquare className="w-4 h-4" />
                        <span>{commentsCount}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(post.id)}
                      aria-label="Bookmark post"
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        isBookmarked
                          ? "text-[var(--theme-accent)]"
                          : "text-[var(--text-faint)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  {/* Top Comments */}
                  {post.comments && post.comments.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[var(--border-color)] space-y-2">
                      {post.comments.slice(0, 2).map((com) => (
                        <div
                          key={com.id}
                          className="text-xs flex items-start gap-2.5 paper-darker px-3 py-2 rounded-lg border border-[var(--border-color)]"
                        >
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5 ${
                              com.avatarColor || "bg-indigo-600"
                            }`}
                          >
                            {com.username.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1 leading-relaxed">
                            <span className="font-bold text-[var(--text-primary)] mr-1.5 inline-flex items-center gap-1">
                              @{com.username.replace(/^@+/, "")}
                              {com.verified && <BadgeCheck className="w-3 h-3 text-sky-500 inline" />}
                            </span>
                            <span className="text-[var(--text-secondary)]">{com.text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Historical Post History if present */}
        {historyPosts.length > 0 && (
          <div className="mt-8 pt-6 border-t border-[var(--border-color)]">
            <h4 className="font-black text-sm text-[var(--text-primary)] uppercase font-display tracking-wide mb-4">
              Career Social Archives ({historyPosts.length} Highlights)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {historyPosts.slice().reverse().map((hPost) => (
                <div
                  key={hPost.id}
                  className="paper-bg p-4 rounded-xl border border-[var(--border-color)] text-xs"
                >
                  <div className="flex justify-between items-center mb-2 gap-2">
                    <span className="font-bold text-[var(--text-primary)] truncate">
                      {hPost.author} · {hPost.year}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase shrink-0 ${getRarityClass(hPost.rarity)}`}
                    >
                      {hPost.rarity}
                    </span>
                  </div>
                  <p className="text-[var(--text-secondary)] italic font-serif">"{hPost.content}"</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
