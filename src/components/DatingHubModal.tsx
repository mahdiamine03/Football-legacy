import React, { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart,
  Sparkles,
  Users,
  Calendar,
  Gift,
  Gem,
  Building,
  ShieldCheck,
  CheckCircle2,
  X,
  Compass,
  Smile,
  AlertCircle,
  Camera,
  Plane,
  Church,
  PartyPopper,
  MessageCircle,
  HelpCircle,
  TrendingUp,
} from "lucide-react";
import { CustomPlayer, JourneyState } from "../types";
import { PartnerProspect, Relationship } from "../types/lifestyle";
import {
  DATING_PROSPECTS_POOL,
  getEraDatingActivitiesExtended,
  getEraEngagementRings,
  getEraWeddingVenues,
  generateSpontaneousRelationshipEvent,
  DatingLocationActivity,
  EngagementRingOption,
  WeddingVenueOption,
  RelationshipStoryDilemma,
} from "../data/datingData";
import { getCurrency } from "../utils/currency";
import { formatMoneyRaw } from "../utils/contractFormatter";
import { getEraName } from "../data/lifestyleData";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  setPlayer: React.Dispatch<React.SetStateAction<CustomPlayer>>;
  setState: React.Dispatch<React.SetStateAction<JourneyState>>;
  onClose: () => void;
  playSound: (type: string) => void;
  showToast: (msg: string, type?: "success" | "warning" | "info") => void;
}

export const DatingHubModal: React.FC<Props> = ({
  player,
  state,
  setPlayer,
  setState,
  onClose,
  playSound,
  showToast,
}) => {
  const currentYear = state.year || 2024;
  const eraTitle = getEraName(currentYear);

  const [activeView, setActiveView] = useState<
    "dashboard" | "prospects" | "dates" | "rings" | "wedding" | "history"
  >("dashboard");

  const [activeDilemma, setActiveDilemma] = useState<RelationshipStoryDilemma | null>(null);
  const [selectedRing, setSelectedRing] = useState<EngagementRingOption | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<WeddingVenueOption | null>(null);

  const rel = player.lifestyle?.relationship;
  const datingActivities = getEraDatingActivitiesExtended(currentYear);
  const ringOptions = getEraEngagementRings(currentYear);
  const weddingVenues = getEraWeddingVenues(currentYear);

  const handleStartDating = (prospect: PartnerProspect) => {
    playSound("click");
    setPlayer((p) => {
      const updated = { ...p };
      if (!updated.lifestyle) {
        updated.lifestyle = {
          enabled: true,
          points: 100,
          money: state.money,
          budget: {
            home: "Balanced",
            health: "Balanced",
            training: "Balanced",
            family: "Balanced",
            relationship: "Balanced",
            entertainment: "Balanced",
            fashion: "Balanced",
            travel: "Balanced",
            socialLife: "Balanced",
            charity: "Balanced",
            business: "Balanced",
            security: "Balanced",
          },
          home: { tier: "Starter", name: "Apartment", upgrades: [] },
          cars: [],
          transport: [],
          staff: [],
          luxuryItems: [],
          businesses: [],
          hobbies: [],
          collectibles: [],
          sponsorships: [],
          children: [],
          timeline: [],
          followers: 50000,
        };
      }

      const newRel: Relationship = {
        partnerId: prospect.id,
        partnerName: prospect.name,
        partnerOccupation: prospect.occupation,
        partnerArchetype: prospect.archetype,
        partnerBio: prospect.bio,
        partnerTraits: prospect.personalityTraits,
        status: "dating",
        happiness: 80,
        trust: 75,
        compatibility: prospect.lifestyleCompatibility,
        timeSpent: 60,
        careerPressure: 15,
        yearsTogether: 0,
        datingHistory: [
          {
            activity: "First Coffee & Deep Conversation",
            cost: 0,
            dateYear: state.year,
            outcome: `Connected instantly about life beyond football! Sparks flew between you and ${prospect.name}.`,
          },
        ],
      };

      updated.lifestyle.relationship = newRel;
      if (prospect.socialMediaFollowersBoost) {
        updated.lifestyle.followers = (updated.lifestyle.followers || 0) + prospect.socialMediaFollowersBoost;
      }

      return updated;
    });

    showToast(`You and ${prospect.name} are officially dating!`, "success");
    setActiveView("dashboard");
  };

  const handleGoOnDate = (act: DatingLocationActivity) => {
    if (state.money < act.cost) {
      showToast(`Insufficient liquid funds (${getCurrency()}${act.cost.toLocaleString()} needed)`, "warning");
      return;
    }

    playSound("click");
    setState((s) => ({ ...s, money: s.money - act.cost }));

    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle?.relationship) {
        const r = updated.lifestyle.relationship;
        const newHappiness = Math.min(100, r.happiness + act.boost);
        const newTrust = Math.min(100, r.trust + act.trustBoost);
        r.happiness = newHappiness;
        r.trust = newTrust;
        r.timeSpent = Math.min(100, r.timeSpent + 10);

        if (!r.datingHistory) r.datingHistory = [];
        r.datingHistory.unshift({
          activity: act.name,
          cost: act.cost,
          dateYear: state.year,
          outcome: act.partnerReactions.positive + ` (+${act.boost} Happiness, +${act.trustBoost} Trust)`,
        });
      }
      return updated;
    });

    showToast(`Date completed: ${act.name}!`, "success");

    // Chance for a spontaneous relationship dilemma
    if (rel && Math.random() < 0.35) {
      const dilemma = generateSpontaneousRelationshipEvent(rel, state.year);
      if (dilemma) {
        setActiveDilemma(dilemma);
      }
    }
  };

  const handlePropose = (ring: EngagementRingOption) => {
    if (!rel) return;
    if (state.money < ring.cost) {
      showToast(`Insufficient funds for this ring (${getCurrency()}${ring.cost.toLocaleString()})`, "warning");
      return;
    }

    playSound("cheer");
    setState((s) => ({ ...s, money: s.money - ring.cost }));

    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle?.relationship) {
        const r = updated.lifestyle.relationship;
        r.status = "engaged";
        r.happiness = 100;
        r.trust = Math.min(100, r.trust + 20);
        r.engagementRing = {
          name: ring.name,
          carat: ring.carat,
          cost: ring.cost,
          style: ring.cut,
        };
        if (!r.datingHistory) r.datingHistory = [];
        r.datingHistory.unshift({
          activity: `💍 Romantic Proposal (${ring.name})`,
          cost: ring.cost,
          dateYear: state.year,
          outcome: `SHE SAID YES! Presented the breathtaking ${ring.name}. The press broke the engagement story worldwide!`,
        });
      }
      return updated;
    });

    showToast(`💍 She said YES! You are now engaged to ${rel.partnerName}!`, "success");
    setSelectedRing(null);
    setActiveView("dashboard");
  };

  const handleGetMarried = (venue: WeddingVenueOption) => {
    if (!rel) return;
    if (state.money < venue.cost) {
      showToast(`Insufficient funds for wedding venue (${getCurrency()}${venue.cost.toLocaleString()})`, "warning");
      return;
    }

    playSound("cheer");
    setState((s) => ({ ...s, money: s.money - venue.cost }));

    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle?.relationship) {
        const r = updated.lifestyle.relationship;
        r.status = "married";
        r.happiness = 100;
        r.trust = 100;
        r.weddingVenue = {
          name: venue.name,
          location: venue.location,
          cost: venue.cost,
          guests: venue.capacityGuests,
        };
        if (!r.datingHistory) r.datingHistory = [];
        r.datingHistory.unshift({
          activity: `💒 Grand Wedding Ceremony at ${venue.name}`,
          cost: venue.cost,
          dateYear: state.year,
          outcome: `Tied the knot in front of ${venue.capacityGuests} guests in ${venue.location}! A celebration for the ages.`,
        });

        // Add to career timeline
        if (!updated.lifestyle.timeline) updated.lifestyle.timeline = [];
        updated.lifestyle.timeline.push({
          year: state.year,
          type: "family",
          title: `Married to ${rel.partnerName}`,
          description: `Held a sensational wedding at ${venue.name} in ${venue.location}.`,
        });
      }
      return updated;
    });

    showToast(`💒 Congratulations! You and ${rel.partnerName} are now officially married!`, "success");
    setSelectedVenue(null);
    setActiveView("dashboard");
  };

  const handleDilemmaChoice = (choice: any) => {
    playSound("click");
    if (choice.moneyCost > 0) {
      if (state.money < choice.moneyCost) {
        showToast("Insufficient funds for this choice", "warning");
        return;
      }
      setState((s) => ({ ...s, money: s.money - choice.moneyCost }));
    }

    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle?.relationship) {
        const r = updated.lifestyle.relationship;
        r.happiness = Math.max(0, Math.min(100, r.happiness + choice.happinessDelta));
        r.trust = Math.max(0, Math.min(100, r.trust + choice.trustDelta));
        if (!r.datingHistory) r.datingHistory = [];
        r.datingHistory.unshift({
          activity: activeDilemma?.title || "Relationship Encounter",
          cost: choice.moneyCost,
          dateYear: state.year,
          outcome: choice.outcomeStory,
        });
      }
      return updated;
    });

    showToast(choice.outcomeStory, choice.happinessDelta >= 0 ? "success" : "info");
    setActiveDilemma(null);
  };

  const handleBreakup = () => {
    if (!rel) return;
    playSound("click");
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle) {
        updated.lifestyle.relationship = undefined;
      }
      return updated;
    });
    showToast(`You and ${rel.partnerName} have separated.`, "info");
    setActiveView("dashboard");
  };

  const modalContent = (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 overflow-y-auto sim-overlay-enter">
      <div className="w-full max-w-4xl paper-bg rounded-t-3xl sm:rounded-2xl border border-[var(--border-color)] shadow-2xl overflow-hidden sm:my-6 max-h-[92dvh] flex flex-col pb-safe sim-modal-enter">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-color)] flex items-center justify-between gap-3 paper-darker shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <Heart className="w-5 h-5 fill-rose-500/30" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2 flex-wrap">
                <span>Dating & Relationships</span>
                <span className="text-xs font-mono text-rose-700 dark:text-rose-400 font-normal">({eraTitle})</span>
              </h2>
              <p className="text-xs text-[var(--text-muted)] line-clamp-1 sm:line-clamp-none">
                Manage personal romances, era-specific dates, milestone proposals, and grand weddings
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close dating hub"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[var(--border-color)] px-3 sm:px-4 bg-[var(--bg-secondary)] gap-2 overflow-x-auto scrollbar-none shrink-0">
          <button
            onClick={() => setActiveView("dashboard")}
            className={`min-h-[44px] py-3 px-3 sm:px-4 text-xs font-bold uppercase transition border-b-2 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeView === "dashboard"
                ? "border-rose-500 text-rose-700 dark:text-rose-400"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Heart className="w-3.5 h-3.5" /> Partner Overview
          </button>

          {!rel && (
            <button
              onClick={() => setActiveView("prospects")}
              className={`min-h-[44px] py-3 px-3 sm:px-4 text-xs font-bold uppercase transition border-b-2 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeView === "prospects"
                  ? "border-rose-500 text-rose-700 dark:text-rose-400"
                  : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Users className="w-3.5 h-3.5" /> Dating Prospects ({DATING_PROSPECTS_POOL.length})
            </button>
          )}

          {rel && (
            <>
              <button
                onClick={() => setActiveView("dates")}
                className={`min-h-[44px] py-3 px-3 sm:px-4 text-xs font-bold uppercase transition border-b-2 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeView === "dates"
                    ? "border-rose-500 text-rose-700 dark:text-rose-400"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" /> Plan Date Nights
              </button>

              {rel.status === "dating" && (
                <button
                  onClick={() => setActiveView("rings")}
                  className={`min-h-[44px] py-3 px-3 sm:px-4 text-xs font-bold uppercase transition border-b-2 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    activeView === "rings"
                      ? "border-amber-500 text-amber-700 dark:text-amber-400"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Gem className="w-3.5 h-3.5" /> Engagement Rings
                </button>
              )}

              {rel.status === "engaged" && (
                <button
                  onClick={() => setActiveView("wedding")}
                  className={`min-h-[44px] py-3 px-3 sm:px-4 text-xs font-bold uppercase transition border-b-2 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    activeView === "wedding"
                      ? "border-pink-500 text-pink-700 dark:text-pink-400"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Church className="w-3.5 h-3.5" /> Wedding Venues
                </button>
              )}

              <button
                onClick={() => setActiveView("history")}
                className={`min-h-[44px] py-3 px-3 sm:px-4 text-xs font-bold uppercase transition border-b-2 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeView === "history"
                    ? "border-rose-500 text-rose-700 dark:text-rose-400"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Camera className="w-3.5 h-3.5" /> Memories ({rel.datingHistory?.length || 0})
              </button>
            </>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-6">
          {/* Active Story Dilemma Modal */}
          {activeDilemma && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-rose-950/30 border-2 border-rose-500/40 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-400 text-xs font-black uppercase tracking-wider">
                  Relationship Crossroads
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">Year {state.year}</span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{activeDilemma.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{activeDilemma.prompt}</p>
              <div className="p-3 bg-black/40 rounded-xl border-l-4 border-rose-400 italic text-xs text-rose-200">
                {activeDilemma.partnerQuote}
              </div>
              <div className="grid grid-cols-1 gap-2 pt-2">
                {activeDilemma.choices.map((c, i) => (
                  <button
                    key={i}
                    onClick={() => handleDilemmaChoice(c)}
                    className="p-3 rounded-xl bg-[var(--surface-color)] hover:bg-rose-950/40 border border-[var(--border-color)] hover:border-rose-500/50 text-left transition cursor-pointer flex justify-between items-center"
                  >
                    <div>
                      <div className="text-xs font-bold text-[var(--text-primary)]">{c.text}</div>
                      {c.careerEffect && <div className="text-[10px] text-amber-400 mt-0.5">{c.careerEffect}</div>}
                    </div>
                    <div className="text-right text-[11px] font-mono whitespace-nowrap pl-4">
                      {c.moneyCost > 0 ? (
                        <span className="text-rose-400">-{getCurrency()}{c.moneyCost.toLocaleString()}</span>
                      ) : (
                        <span className="text-emerald-400">Free</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* VIEW: DASHBOARD */}
          {activeView === "dashboard" && (
            <div className="space-y-6">
              {rel ? (
                <div className="space-y-6">
                  {/* Partner Card */}
                  <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-[var(--border-color)]">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-3xl shadow-lg shadow-rose-500/20">
                          {rel.partnerTraits?.includes("Style Maven")
                            ? "✨"
                            : rel.partnerTraits?.includes("Fitness Obsessed")
                            ? "🎾"
                            : rel.partnerTraits?.includes("Intellectual")
                            ? "💼"
                            : "🌸"}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-black text-[var(--text-primary)]">{rel.partnerName}</h3>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                rel.status === "married"
                                  ? "bg-pink-500/20 text-pink-400 border border-pink-500/30"
                                  : rel.status === "engaged"
                                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                  : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                              }`}
                            >
                              {rel.status}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {rel.partnerOccupation || "Partner"} • {rel.yearsTogether} {rel.yearsTogether === 1 ? "Year" : "Years"} Together
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setActiveView("dates")}
                          className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md shadow-rose-600/30"
                        >
                          <Calendar className="w-3.5 h-3.5" /> Plan Date
                        </button>
                        <button
                          onClick={handleBreakup}
                          className="px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 text-red-300 text-xs font-bold uppercase tracking-wider cursor-pointer"
                        >
                          Separate
                        </button>
                      </div>
                    </div>

                    {/* Vitals Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 bg-[var(--surface-color)]/60 rounded-xl border border-[var(--border-color)]">
                        <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Happiness</div>
                        <div className="text-base font-black text-emerald-400 mt-1">{rel.happiness}/100</div>
                        <div className="w-full h-1.5 bg-black/40 rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${rel.happiness}%` }}
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-[var(--surface-color)]/60 rounded-xl border border-[var(--border-color)]">
                        <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Trust & Loyalty</div>
                        <div className="text-base font-black text-sky-400 mt-1">{rel.trust}/100</div>
                        <div className="w-full h-1.5 bg-black/40 rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-sky-500 rounded-full"
                            style={{ width: `${rel.trust}%` }}
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-[var(--surface-color)]/60 rounded-xl border border-[var(--border-color)]">
                        <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Compatibility</div>
                        <div className="text-base font-black text-pink-400 mt-1">{rel.compatibility}/100</div>
                        <div className="w-full h-1.5 bg-black/40 rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-pink-500 rounded-full"
                            style={{ width: `${rel.compatibility}%` }}
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-[var(--surface-color)]/60 rounded-xl border border-[var(--border-color)]">
                        <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Time Spent</div>
                        <div className="text-base font-black text-amber-400 mt-1">{rel.timeSpent}/100</div>
                        <div className="w-full h-1.5 bg-black/40 rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-amber-500 rounded-full"
                            style={{ width: `${rel.timeSpent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Personality & Background */}
                    {rel.partnerBio && (
                      <div className="p-3.5 bg-[var(--surface-color)]/40 rounded-xl text-xs text-[var(--text-secondary)] leading-relaxed">
                        {rel.partnerBio}
                      </div>
                    )}

                    {/* Milestones achieved */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {rel.engagementRing && (
                        <div className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-xl flex items-center gap-3">
                          <Gem className="w-5 h-5 text-amber-400 shrink-0" />
                          <div>
                            <div className="text-[10px] font-mono text-amber-400 uppercase">Engagement Ring</div>
                            <div className="text-xs font-bold text-[var(--text-primary)]">{rel.engagementRing.name}</div>
                          </div>
                        </div>
                      )}

                      {rel.weddingVenue && (
                        <div className="p-3 bg-pink-950/20 border border-pink-500/30 rounded-xl flex items-center gap-3">
                          <Church className="w-5 h-5 text-pink-400 shrink-0" />
                          <div>
                            <div className="text-[10px] font-mono text-pink-400 uppercase">Wedding Ceremony</div>
                            <div className="text-xs font-bold text-[var(--text-primary)]">{rel.weddingVenue.name} ({rel.weddingVenue.location})</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Action Banner */}
                  {rel.status === "dating" && rel.happiness >= 80 && (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/40 to-rose-950/40 border border-amber-500/30 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-black uppercase text-amber-300 flex items-center gap-1.5">
                          <Gem className="w-4 h-4" /> Ready for the Next Chapter?
                        </h4>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          Your relationship happiness is high. Browse era engagement rings to plan your proposal.
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveView("rings")}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase cursor-pointer"
                      >
                        Shop Rings
                      </button>
                    </div>
                  )}

                  {rel.status === "engaged" && !rel.weddingVenue && (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-pink-950/40 to-purple-950/40 border border-pink-500/30 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-black uppercase text-pink-300 flex items-center gap-1.5">
                          <Church className="w-4 h-4" /> Plan Your Dream Wedding
                        </h4>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          Choose an unforgettable global venue and tie the knot in style.
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveView("wedding")}
                        className="px-3 py-1.5 rounded-lg bg-pink-500 hover:bg-pink-400 text-black text-xs font-bold uppercase cursor-pointer"
                      >
                        Select Venue
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* SINGLE STATE: Welcome to Dating */
                <div className="text-center py-12 px-6 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
                  <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-3xl mx-auto text-rose-400">
                    <Heart className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-black uppercase tracking-wider text-[var(--text-primary)]">
                    You Are Currently Single
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                    Balance the intense pressures of elite football with a fulfilling romantic life. Meet accomplished dating prospects across art, fashion, medicine, athletics, and business.
                  </p>
                  <button
                    onClick={() => setActiveView("prospects")}
                    className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer shadow-lg shadow-rose-600/30 inline-flex items-center gap-2"
                  >
                    <Users className="w-4 h-4" /> View Dating Prospects
                  </button>
                </div>
              )}
            </div>
          )}

          {/* VIEW: PROSPECTS */}
          {activeView === "prospects" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
                    Potential Dating Partners
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Each partner brings unique background synergies, traits, and social dynamics
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DATING_PROSPECTS_POOL.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl paper-darker border border-[var(--border-color)] hover:border-rose-500/40 transition space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-2xl shrink-0">
                          {p.avatarEmoji}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-[var(--text-primary)]">{p.name}</h4>
                            <span className="text-xs text-[var(--text-muted)]">({p.age} yrs)</span>
                          </div>
                          <div className="text-xs text-rose-400 font-medium">{p.occupation}</div>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[var(--surface-color)] text-[10px] font-mono text-[var(--text-muted)] uppercase">
                            {p.archetype}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] mt-3 leading-relaxed">
                        {p.bio}
                      </p>

                      <div className="p-2.5 bg-black/30 rounded-lg italic text-[11px] text-rose-200 mt-2">
                        "{p.initialDialogue}"
                      </div>

                      {/* Personality Traits */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {p.personalityTraits.map((trait, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-rose-950/30 border border-rose-500/20 text-[10px] text-rose-300"
                          >
                            {trait}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-color)] flex justify-between items-center mt-2">
                      <div className="text-[11px] font-mono text-emerald-400">
                        Compatibility: {p.lifestyleCompatibility}%
                      </div>
                      <button
                        onClick={() => handleStartDating(p)}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Ask Out
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: PLAN DATES */}
          {activeView === "dates" && rel && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-rose-400" /> Plan Date Night ({eraTitle})
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Quality time deepens trust, raises happiness, and creates lasting career memories
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {datingActivities.map((act) => (
                  <div
                    key={act.id}
                    className="p-4 rounded-xl paper-darker border border-[var(--border-color)] hover:border-rose-500/40 transition space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 text-[10px] font-bold uppercase tracking-wider">
                          {act.category}
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400">
                          {act.cost > 0 ? `${getCurrency()}${act.cost.toLocaleString()}` : "Free"}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-[var(--text-primary)] mt-2">{act.name}</h4>
                      <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                        {act.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-color)] flex justify-between items-center">
                      <div className="text-[11px] font-mono text-pink-400">
                        +{act.boost} Happiness • +{act.trustBoost} Trust
                      </div>
                      <button
                        onClick={() => handleGoOnDate(act)}
                        disabled={state.money < act.cost}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Book Date
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: ENGAGEMENT RINGS */}
          {activeView === "rings" && rel && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Gem className="w-4 h-4 text-amber-400" /> High-Jewelry Engagement Rings ({eraTitle})
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Select a bespoke ring to propose to {rel.partnerName}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ringOptions.map((ring) => (
                  <div
                    key={ring.id}
                    className="p-4 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-500/40 transition space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-mono uppercase">
                          {ring.carat} Carat • {ring.cut}
                        </span>
                        <span className="text-sm font-mono font-bold text-amber-400">
                          {getCurrency()}{ring.cost.toLocaleString()}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-[var(--text-primary)] mt-2">{ring.name}</h4>
                      <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                        {ring.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-color)] flex justify-between items-center">
                      <span className="text-[11px] text-amber-300 font-mono">+{ring.prestigeBoost} Aura & Clout</span>
                      <button
                        onClick={() => handlePropose(ring)}
                        disabled={state.money < ring.cost}
                        className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Propose 💍
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: WEDDING VENUES */}
          {activeView === "wedding" && rel && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Church className="w-4 h-4 text-pink-400" /> Palatial Wedding Venues ({eraTitle})
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Plan your once-in-a-lifetime ceremony with {rel.partnerName}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {weddingVenues.map((venue) => (
                  <div
                    key={venue.id}
                    className="p-4 rounded-xl paper-darker border border-[var(--border-color)] hover:border-pink-500/40 transition space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded bg-pink-500/20 text-pink-400 text-[10px] font-mono uppercase">
                          {venue.location} • {venue.capacityGuests} Guests
                        </span>
                        <span className="text-sm font-mono font-bold text-pink-400">
                          {getCurrency()}{venue.cost.toLocaleString()}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-[var(--text-primary)] mt-2">{venue.name}</h4>
                      <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                        {venue.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-color)] flex justify-between items-center">
                      <span className="text-[11px] text-pink-300 font-mono">+{venue.auraBoost} Aura • +{venue.happinessBoost} Happiness</span>
                      <button
                        onClick={() => handleGetMarried(venue)}
                        disabled={state.money < venue.cost}
                        className="px-4 py-1.5 rounded-lg bg-pink-500 hover:bg-pink-400 disabled:opacity-50 text-black text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Tie The Knot 💒
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: MEMORIES & HISTORY */}
          {activeView === "history" && rel && (
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
                Relationship Timeline & Memories
              </h3>

              {rel.datingHistory && rel.datingHistory.length > 0 ? (
                <div className="space-y-3">
                  {rel.datingHistory.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-1"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-[var(--text-primary)]">{item.activity}</span>
                        <span className="text-[10px] font-mono text-[var(--text-muted)]">Year {item.dateYear}</span>
                      </div>
                      <p className="text-xs text-rose-300/90 leading-relaxed">{item.outcome}</p>
                      {item.cost > 0 && (
                        <div className="text-[10px] font-mono text-[var(--text-muted)] pt-1">
                          Spent: {getCurrency()}{item.cost.toLocaleString()}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">No recorded memories yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalContent, document.body)
    : modalContent;
};
