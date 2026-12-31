import React, { useState, useEffect } from "react";
import {
  AgencyDepartmentKey,
  AgencyDepartmentUpgrades,
  AgentProfileState,
  AgentClient,
  AgencyStaffMember,
  RegionalOffice,
  FormerClientRecord,
  AgentNetworkContact,
  PoachingAlert,
  AgencyAchievement,
  AgencyAllTimeRecord,
  AgencyFinancialStatement,
  AgencySuccessionPlan,
  RivalAgent,
  AgentFinancialLedgerEntry,
  StaffDelegationTask,
} from "../../types/agentCareer";
import {
  Building2,
  ShieldCheck,
  TrendingUp,
  Award,
  DollarSign,
  Users,
  Check,
  ArrowUpRight,
  Globe2,
  Briefcase,
  UserPlus,
  UserX,
  RefreshCw,
  Scale,
  Megaphone,
  BarChart3,
  Search,
  Zap,
  MapPin,
  Flame,
  Star,
  Clock,
  HeartHandshake,
  FileCheck,
  ChevronRight,
  AlertTriangle,
  Crown,
  Lock,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { HorizontalTabStrip } from "./HorizontalTabStrip";

interface Props {
  agent: AgentProfileState;
  clients: AgentClient[];
  staff: AgencyStaffMember[];
  staffCandidates: AgencyStaffMember[];
  regionalOffices: RegionalOffice[];
  formerClients: FormerClientRecord[];
  networkContacts: AgentNetworkContact[];
  poachingAlerts: PoachingAlert[];
  achievements: AgencyAchievement[];
  agencyRecords: AgencyAllTimeRecord[];
  financials: AgencyFinancialStatement;
  successionPlan: AgencySuccessionPlan | null;
  agencyHistory: any[];
  rivalAgents: RivalAgent[];
  currentYear: number;
  onUpgradeDepartment: (dept: keyof AgencyDepartmentUpgrades, cost: number) => void;
  onHireStaff?: (staff: AgencyStaffMember) => void;
  onFireStaff?: (staffId: string) => void;
  onRenewStaff?: (staffId: string) => void;
  onOpenOffice?: (officeId: string) => void;
  onUpgradeOffice?: (officeId: string) => void;
  onCloseOffice?: (officeId: string) => void;
  onResolvePoachingAlert?: (alertId: string, action: "REASSURE" | "NEW_CONTRACT" | "BONUS" | "RELEASE") => void;
  onSetSuccessor?: (plan: AgencySuccessionPlan) => void;
  initialSubTab?: "PROFILE" | "STAFF" | "OFFICES" | "FINANCIALS" | "FACILITIES" | "NETWORK" | "LEGACY";
  financialLedger?: AgentFinancialLedgerEntry[];
  onAssignStaffDelegation?: (staffId: string, task: StaffDelegationTask, clientId?: string) => void;
  onAssignStaffRole?: (
    staffId: string,
    updates: {
      department?: AgencyDepartmentKey;
      authorityLimit?: AgencyStaffMember["authorityLimit"];
    },
  ) => void;
  onRecruitLocalRep?: (officeId: string) => void;
  onEstablishAgency?: (agencyName: string, tagline: string) => void;
}

const DEPARTMENTS: {
  key: keyof AgencyDepartmentUpgrades;
  title: string;
  desc: string;
  icon: string;
  baseCost: number;
  perksByLevel: string[];
}[] = [
  {
    key: "office",
    title: "Headquarters & Facilities",
    desc: "Expands client capacity, manages wealth, and impresses world-class superstars during pitches.",
    icon: "🏢",
    baseCost: 50000,
    perksByLevel: [
      "Level 1: Rented Local Office (Max 5 Clients)",
      "Level 2: Wealth Management (+10% Agency Revenue from Investments)",
      "Level 3: Luxury European Headquarters (Max 20 Clients, +20% Pitch Success)",
      "Level 4: Mayfair Glass Penthouse (Unlimited Clients, +35% Super-Club Respect)",
      "Level 5: Global Sports Empire Megastructure (Full Super-Agent Status)",
    ],
  },
  {
    key: "scouting",
    title: "Chief Scout & Youth Specialist",
    desc: "Expands scout reach, discovers high-potential teenage wonderkids, and reveals exact ratings.",
    icon: "🌐",
    baseCost: 40000,
    perksByLevel: [
      "Level 1: Domestic League Coverage",
      "Level 2: Youth Specialist (+15% Wonderkid Discovery & Growth)",
      "Level 3: South American & African Talent Pipelines (+30% Wonderkid Accuracy)",
      "Level 4: Worldwide AI Talent Scanner (+50% Wonderkid Discovery, 100% Potential Certainty)",
      "Level 5: Global Academy Monopolization",
    ],
  },
  {
    key: "legal",
    title: "Legal Counsel & Contracts",
    desc: "Maximizes contract wage clauses, drafts release clauses, and protects against boardroom disputes.",
    icon: "⚖️",
    baseCost: 60000,
    perksByLevel: [
      "Level 1: Standard Contract Review",
      "Level 2: Senior Sports Lawyer (+15% Wage Extraction)",
      "Level 3: Release Clause Exemption Protection & Sign-on Bonus Multiplier",
      "Level 4: Master Tax Optimization (+20% Net Agency Commission Retained)",
      "Level 5: Indomitable Legal Supremacy",
    ],
  },
  {
    key: "marketing",
    title: "PR Manager & Commercial",
    desc: "Secures multi-million euro brand endorsements, boot deals, and luxury global houses.",
    icon: "📸",
    baseCost: 45000,
    perksByLevel: [
      "Level 1: Local Brand Endorsements",
      "Level 2: PR Manager (+25% Endorsement Payouts, Media Deflection)",
      "Level 3: Global Boot Deals (Nike/Adidas Flagship Representation)",
      "Level 4: Worldwide Billboard Campaigns (+60% Commercial Revenue)",
      "Level 5: Global Cultural Icon Status",
    ],
  },
  {
    key: "analytics",
    title: "Data Analyst & Sports Science",
    desc: "Monitors player fatigue, predicts market value peaks, and designs optimal training schedules.",
    icon: "📊",
    baseCost: 55000,
    perksByLevel: [
      "Level 1: Basic Match Statistics",
      "Level 2: Lead Data Analyst (xG & Performance Analytics)",
      "Level 3: Market Value Peak Forecasting (Sell at the perfect career moment)",
      "Level 4: Injury Risk Biometrics (-40% Client Muscle Injuries)",
      "Level 5: Omniscient Football Intelligence",
    ],
  },
  {
    key: "recruitment",
    title: "Head Negotiator & Talent Poaching",
    desc: "Protects your clients from rival super-agents and allows poaching dissatisfied stars from rivals.",
    icon: "🎯",
    baseCost: 50000,
    perksByLevel: [
      "Level 1: Basic Client Relationship Care",
      "Level 2: Master Negotiator (+20% Client Loyalty, Better Transfers)",
      "Level 3: Targeted Rival Poaching Operations",
      "Level 4: Total Agency Fortification (Clients Never Fire Agency)",
      "Level 5: Predator Super-Agency Hegemony",
    ],
  },
];

export const AgentAgencyHeadquarters: React.FC<Props> = ({
  agent,
  clients,
  staff = [],
  staffCandidates = [],
  regionalOffices = [],
  formerClients = [],
  networkContacts = [],
  poachingAlerts = [],
  achievements = [],
  agencyRecords = [],
  financials,
  successionPlan,
  agencyHistory = [],
  rivalAgents = [],
  currentYear,
  onUpgradeDepartment,
  onHireStaff,
  onFireStaff,
  onRenewStaff,
  onOpenOffice,
  onUpgradeOffice,
  onCloseOffice,
  onResolvePoachingAlert,
  onSetSuccessor,
  initialSubTab,
  financialLedger = [],
  onAssignStaffDelegation,
  onAssignStaffRole,
  onRecruitLocalRep,
  onEstablishAgency,
}) => {
  const [subTab, setSubTab] = useState<
    "PROFILE" | "STAFF" | "OFFICES" | "FINANCIALS" | "FACILITIES" | "NETWORK" | "LEGACY"
  >(initialSubTab || "PROFILE");

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const isAgencyUnlocked = agent.agencyUnlocked !== false;
  const isEmployed = agent.employerAgency?.status === "EMPLOYED";
  const defaultProposedName =
    agent.agencyName &&
    !agent.agencyName.toLowerCase().includes("independent") &&
    !agent.agencyName.toLowerCase().includes("meridian")
      ? agent.agencyName
      : `${(agent.name || "Apex").split(" ").slice(-1)[0]} Football Representation`;
  const [newAgencyName, setNewAgencyName] = useState(defaultProposedName);
  const [newAgencyTagline, setNewAgencyTagline] = useState(
    agent.agencyTagline || "Independent Football Representation"
  );

  const activeClientCount = clients.filter((c) => c.status === "ACTIVE").length;
  const hasCredibilityForAgency = agent.reputation >= 12 || activeClientCount >= 1;
  const hasCapitalForAgency = agent.funds >= 20000;
  const isAgencyGatedTab =
    !isAgencyUnlocked &&
    (subTab === "PROFILE" || subTab === "STAFF" || subTab === "OFFICES" || subTab === "FACILITIES");

  const currentFunds = agent.funds;
  const rep = agent.reputationBreakdown || {
    overall: agent.reputation,
    negotiation: 50,
    playerDevelopment: 50,
    youthScouting: 50,
    elitePlayer: 50,
    clubRelationship: 50,
    commercial: 50,
    international: 50,
  };

  const getRepColor = (val: number) => {
    if (val >= 80) return "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    if (val >= 60) return "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/30";
    if (val >= 40) return "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30";
    return "text-[var(--text-muted)] bg-[var(--bg-tertiary)] border-[var(--border-color)]";
  };

  return (
    <div id="agency-headquarters-view" className="space-y-6">
      {/* Top Permanent Agency Header */}
      <div className="p-4 sm:p-6 rounded-2xl paper-darker border border-[var(--border-color)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-indigo-600 flex items-center justify-center text-2xl sm:text-3xl shadow-lg shadow-amber-500/15 border border-[var(--border-color)] shrink-0">
            🏢
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-xl font-black text-[var(--text-primary)] tracking-tight">{agent.agencyName}</h2>
              <span className="text-[10px] bg-amber-500/20 text-amber-700 dark:text-amber-300 font-extrabold px-2 py-0.5 rounded-full border border-amber-500/30">
                {agent.agencyTier} TIER
              </span>
              <span className="text-[10px] bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-extrabold px-2 py-0.5 rounded-full border border-indigo-500/30">
                RANK #{agent.globalRanking || 1}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[var(--text-muted)] mt-1">
              Founder & Lead Agent: <strong className="text-[var(--text-primary)]">{agent.name}</strong> • Identity: <span className="text-amber-700 dark:text-amber-400 font-bold">{agent.identityTitle}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 paper-bg p-3 sm:p-4 rounded-xl border border-[var(--border-color)] self-stretch md:self-auto justify-between md:justify-start">
          <div>
            <span className="text-[9px] text-[var(--text-muted)] uppercase block font-bold">Agency Valuation</span>
            <span className="text-base sm:text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
              €{agent.agencyValuation || financials?.agencyValuation || 50}M
            </span>
          </div>
          <div className="w-[1px] h-8 paper-darker" />
          <div>
            <span className="text-[9px] text-[var(--text-muted)] uppercase block font-bold">Capital Reserves</span>
            <span className="text-base sm:text-xl font-black font-mono text-amber-700 dark:text-amber-400">
              €{(currentFunds / 1000).toLocaleString()}k
            </span>
          </div>
        </div>
      </div>

      {/* Scrollable Navigation Sub-Tabs */}
      <HorizontalTabStrip
        items={[
          { id: "PROFILE", label: "Profile & Reputation", icon: Crown },
          { id: "STAFF", label: "Staff & Team", count: staff.length, icon: Users },
          { id: "OFFICES", label: "Regional Offices", count: regionalOffices.filter((o) => o.isOpen).length, icon: Globe2 },
          { id: "FINANCIALS", label: "Finances & P&L", icon: DollarSign },
          { id: "FACILITIES", label: "HQ Upgrades", icon: Building2 },
          {
            id: "NETWORK",
            label: "Network & Poaching",
            count: poachingAlerts.length > 0 ? `!${poachingAlerts.length}` : networkContacts.length,
            badgeTone: poachingAlerts.length > 0 ? "alert" : "default",
            icon: ShieldCheck,
          },
          { id: "LEGACY", label: "Legacy & Records", count: achievements.filter((a) => a.isUnlocked).length, icon: Award },
        ]}
        activeId={subTab}
        onChange={(id) => setSubTab(id as any)}
        ariaLabel="Agency headquarters sections"
      />

      {/* PROGRESSIVE AGENCY UNLOCK GATE (Independent Agent / Small Agency Employee) */}
      {isAgencyGatedTab && (
        <div className="p-5 sm:p-6 rounded-2xl paper-darker border border-[var(--border-color)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-center text-amber-500 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--theme-accent)] block">
                  {isEmployed ? `Employed at ${agent.employerAgency?.agencyName}` : "Independent Licensed Agent"}
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                  Establish Your Own Football Agency
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 max-w-2xl">
                  {isEmployed
                    ? `You currently work under Managing Director ${agent.employerAgency?.directorName || "your Director"} earning €${(agent.employerAgency?.monthlySalary ?? 0).toLocaleString()}/month plus ${agent.employerAgency?.commissionSharePercent ?? 0}% of deal commissions. Resign and incorporate your own agency to hire employees, delegate scouting, and open regional offices.`
                    : "You are currently operating solo as an independent agent. Build initial credibility and capital to incorporate your own licensed agency, unlock specialist employees, delegate tasks, and open international offices."}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Incorporation Requirements
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[var(--text-primary)] font-semibold">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        hasCredibilityForAgency ? "text-emerald-500" : "text-[var(--text-muted)] opacity-45"
                      }`}
                    />
                    <span>1+ Active Client or 12+ Reputation</span>
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      hasCredibilityForAgency ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {activeClientCount} clients · {agent.reputation} Rep
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[var(--text-primary)] font-semibold">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        hasCapitalForAgency ? "text-emerald-500" : "text-[var(--text-muted)] opacity-45"
                      }`}
                    />
                    <span>€20,000 Incorporation Capital</span>
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      hasCapitalForAgency ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    €{Math.round(currentFunds).toLocaleString()}
                  </span>
                </div>
              </div>
              {isEmployed && (
                <p className="text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-color)]">
                  Note: Employer-assigned clients with Trust 65+ will follow you to your new agency; others remain with {agent.employerAgency?.agencyName}.
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Register New Agency
              </h4>
              <div className="space-y-2.5">
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">
                    Agency Name
                  </label>
                  <input
                    type="text"
                    value={newAgencyName}
                    onChange={(e) => setNewAgencyName(e.target.value)}
                    placeholder="e.g. Sterling Football Representation"
                    className="w-full px-3 py-2 rounded-lg paper-darker border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--theme-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">
                    Agency Philosophy / Tagline
                  </label>
                  <input
                    type="text"
                    value={newAgencyTagline}
                    onChange={(e) => setNewAgencyTagline(e.target.value)}
                    placeholder="e.g. Player-First Career Architecture"
                    className="w-full px-3 py-2 rounded-lg paper-darker border border-[var(--border-color)] text-xs font-medium text-[var(--text-primary)] focus:border-[var(--theme-accent)] focus:outline-none"
                  />
                </div>
                {onEstablishAgency && (
                  <button
                    type="button"
                    disabled={!hasCredibilityForAgency || !hasCapitalForAgency || !newAgencyName.trim()}
                    onClick={() => onEstablishAgency(newAgencyName, newAgencyTagline)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-45 text-slate-950 font-black text-xs transition-all"
                  >
                    {isEmployed ? "Resign & Establish Agency (€20,000)" : "Establish Football Agency (€20,000)"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 1: PERMANENT PROFILE & REPUTATION */}
      {subTab === "PROFILE" && !isAgencyGatedTab && (
        <div className="space-y-6">
          {/* Multi-Dimensional Reputation Breakdown */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400" /> Multi-Dimensional Agency Reputation
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Clubs, wonderkids, and corporate sponsors evaluate each reputation category independently when dealing with your agency.
                </p>
              </div>
              <div className="text-right flex items-center gap-2">
                <span className="text-xs text-[var(--text-muted)]">Overall Agency Rating:</span>
                <span className="text-base font-black text-amber-400 font-mono">{rep.overall}/100</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Negotiation Power", val: rep.negotiation, desc: "Clubs grant higher wages and lower release clauses" },
                { label: "Player Development", val: rep.playerDevelopment, desc: "Youngsters grow faster and trust advice" },
                { label: "Youth Scouting", val: rep.youthScouting, desc: "Higher certainty on hidden potential & discovery" },
                { label: "Elite Player Magnetism", val: rep.elitePlayer, desc: "World-class superstars accept pitches" },
                { label: "Club Relationships", val: rep.clubRelationship, desc: "Sporting directors prioritize your calls" },
                { label: "Commercial Appeal", val: rep.commercial, desc: "Higher value Nike/Adidas brand deals" },
                { label: "International Reach", val: rep.international, desc: "Cross-border transfers & visa privileges" },
                { label: "Overall Prestige", val: rep.overall, desc: "Global ranking multiplier" },
              ].map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-[var(--text-primary)]">{item.label}</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-black font-mono border ${getRepColor(item.val)}`}>
                      {item.val}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full paper-darker overflow-hidden border border-[var(--border-color)]">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, item.val)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] leading-tight">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Emergent Agency Specializations */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" /> Emergent Agency Specializations
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Specializations emerge naturally from your agency's client makeup, regional operations, and transfer style.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                {
                  id: "WONDERKID_FACTORY",
                  name: "Wonderkid Factory",
                  icon: "🌱",
                  desc: "Represents 3+ high-potential teenagers. Wonderkids sign for 25% lower commission fee demands.",
                  isActive: (agent.specializations || []).includes("WONDERKID_FACTORY" as any) || clients.filter((c) => (c.age || 20) <= 21 && c.potential >= 84).length >= 2,
                },
                {
                  id: "SUPER_CLUB_POWER_BROKER",
                  name: "Super-Club Power Broker",
                  icon: "👑",
                  desc: "Represents elite 85+ OVR superstars. Super-clubs offer instant access to tier-1 transfer talks.",
                  isActive: (agent.specializations || []).includes("SUPER_CLUB_POWER_BROKER" as any) || clients.some((c) => c.ovr >= 85),
                },
                {
                  id: "SOUTH_AMERICAN_PIPELINE",
                  name: "South American Pipeline",
                  icon: "🌎",
                  desc: "Has active South American regional office. Unlocks direct wonderkid imports from Brazil and Argentina.",
                  isActive: regionalOffices.some((o) => (o.region === "South America") && o.isOpen),
                },
                {
                  id: "COMMERCIAL_MOGUL",
                  name: "Commercial Mogul",
                  icon: "💎",
                  desc: "Negotiated extensive brand deals. Endorsement payouts to agency increased by +25%.",
                  isActive: (agent.specializations || []).includes("COMMERCIAL_MOGUL" as any) || rep.commercial >= 60,
                },
                {
                  id: "PREMIER_LEAGUE_SPECIALIST",
                  name: "Premier League Specialist",
                  icon: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
                  desc: "Active London office & high UK club trust. Wage offers from England boosted by +15%.",
                  isActive: regionalOffices.some((o) => o.id === "office_london" && o.isOpen),
                },
                {
                  id: "FREE_AGENT_KING",
                  name: "Free Agent King",
                  icon: "📑",
                  desc: "Expert at expiring contract moves. Sign-on bonuses extracted are doubled.",
                  isActive: (agent.specializations || []).includes("FREE_AGENT_KING" as any) || (agent.careerStats?.transfersCompleted || 0) >= 5,
                },
              ].map((spec) => (
                <div
                  key={spec.id}
                  className={`p-4 rounded-xl border transition-all ${
                    spec.isActive
                      ? "paper-bg border-amber-500/50 shadow-md shadow-amber-500/5"
                      : "paper-darker border-[var(--border-color)] opacity-60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{spec.icon}</span>
                      <span className="font-bold text-xs text-[var(--text-primary)]">{spec.name}</span>
                    </div>
                    {spec.isActive ? (
                      <span className="text-[9px] font-black bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        ACTIVE PERK
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-[var(--text-muted)] paper-darker px-2 py-0.5 rounded border border-[var(--border-color)]">
                        LOCKED
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{spec.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Permanent Agency Stats Bento */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] text-center">
              <span className="text-[10px] text-[var(--text-muted)] uppercase block font-bold">Active Clients</span>
              <span className="text-xl font-black font-mono text-[var(--text-primary)]">
                {clients.filter((c) => c.status === "ACTIVE").length}
              </span>
            </div>
            <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] text-center">
              <span className="text-[10px] text-[var(--text-muted)] uppercase block font-bold">Former Clients</span>
              <span className="text-xl font-black font-mono text-indigo-400">
                {formerClients.length}
              </span>
            </div>
            <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] text-center">
              <span className="text-[10px] text-[var(--text-muted)] uppercase block font-bold">Active Staff</span>
              <span className="text-xl font-black font-mono text-amber-400">
                {staff.length}
              </span>
            </div>
            <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] text-center">
              <span className="text-[10px] text-[var(--text-muted)] uppercase block font-bold">Regional Offices</span>
              <span className="text-xl font-black font-mono text-emerald-400">
                {regionalOffices.filter((o) => o.isOpen).length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: STAFF OPERATIONS */}
      {subTab === "STAFF" && !isAgencyGatedTab && (
        <div className="space-y-6">
          {/* Active Staff Roster */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" /> Active Agency Employees & Delegation
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Delegate real weekly tasks — your employees find unrepresented prospects, manage client trust, prepare renewals, and contact club directors as time advances.
                </p>
              </div>
              <span className="text-xs font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
                Payroll: €{staff.reduce((a, b) => a + b.monthlySalary, 0).toLocaleString()}/mo
              </span>
            </div>

            {staff.length === 0 ? (
              <div className="text-center py-8 text-xs text-[var(--text-muted)]">
                No active employees hired. Recruit specialists from the talent market below to scale your agency.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {staff.map((member) => {
                  const activeTask: StaffDelegationTask = member.delegatedTask || "IDLE";
                  const activeClientsForSelect = clients.filter((c) => c.status === "ACTIVE");
                  return (
                    <div key={member.id} className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-[var(--text-primary)] truncate">{member.name}</div>
                          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">{member.role}</div>
                        </div>
                        <span className="text-[10px] bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-mono font-bold px-2 py-0.5 rounded border border-indigo-500/30 shrink-0">
                          {member.experience} EXP
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg paper-darker text-[10px] text-[var(--text-muted)] space-y-1">
                        <div><strong>Specialty:</strong> {member.specialPerk || member.specialization || "General Representation"}</div>
                        <div>
                          <strong>Salary:</strong> <span className="font-mono tabular-nums">€{member.monthlySalary.toLocaleString()}/mo</span> ·{" "}
                          <strong>Rel:</strong> <span className="font-mono tabular-nums">{member.reliability ?? 68}</span> ·{" "}
                          <strong>Perf:</strong> <span className="font-mono tabular-nums">{member.performanceScore ?? member.experience}</span>
                        </div>
                        <div>
                          <strong>Contract:</strong> <span className="font-mono tabular-nums">{member.contractYearsLeft}y</span> left · Morale:{" "}
                          <span className="font-mono tabular-nums">{member.morale}%</span>
                          {(member.blundersCount || 0) > 0 ? ` · Blunders: ${member.blundersCount}` : ""}
                        </div>
                      </div>

                      {onAssignStaffRole && (
                        <div className="grid grid-cols-2 gap-1.5">
                          <select
                            value={member.department || "PLAYER_REPRESENTATION"}
                            onChange={(e) =>
                              onAssignStaffRole(member.id, { department: e.target.value as AgencyDepartmentKey })
                            }
                            className="px-2 py-1 rounded-lg paper-darker border border-[var(--border-color)] text-[10px] font-semibold text-[var(--text-primary)] outline-none"
                          >
                            <option value="PLAYER_REPRESENTATION">Player Rep</option>
                            <option value="TALENT_SCOUTING">Talent Scouting</option>
                            <option value="CONTRACT_NEGOTIATIONS">Negotiations</option>
                            <option value="CONTRACT_LEGAL">Legal &amp; Contracts</option>
                            <option value="FINANCE_ADMIN">Finance &amp; Admin</option>
                            <option value="INTERNATIONAL_DESK">Intl Desk</option>
                            <option value="COMMERCIAL_MEDIA">Commercial &amp; PR</option>
                          </select>
                          <select
                            value={member.authorityLimit || "STANDARD_DELEGATION"}
                            onChange={(e) =>
                              onAssignStaffRole(member.id, {
                                authorityLimit: e.target.value as AgencyStaffMember["authorityLimit"],
                              })
                            }
                            className="px-2 py-1 rounded-lg paper-darker border border-[var(--border-color)] text-[10px] font-semibold text-[var(--text-primary)] outline-none"
                          >
                            <option value="ADVISORY_ONLY">Advisory Only</option>
                            <option value="STANDARD_DELEGATION">Standard Authority</option>
                            <option value="SENIOR_AUTONOMY">Senior Autonomy</option>
                          </select>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                          Delegated Task
                        </label>
                        <select
                          value={activeTask}
                          onChange={(e) => {
                            const nextTask = e.target.value as StaffDelegationTask;
                            onAssignStaffDelegation?.(
                              member.id,
                              nextTask,
                              nextTask === "MANAGE_CLIENT"
                                ? member.delegatedClientId || activeClientsForSelect[0]?.id
                                : undefined
                            );
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] focus:border-[var(--theme-accent)] text-[11px] font-bold text-[var(--text-primary)] outline-none"
                        >
                          <option value="IDLE">Standby / General Support</option>
                          <option value="MANAGE_CLIENT">Manage Assigned Client (+Trust/Happiness)</option>
                          <option value="FIND_CLIENTS">Find Unrepresented Prospects (Player Market)</option>
                          <option value="MONITOR_TRANSFERS">Monitor Transfer Opportunities</option>
                          <option value="HANDLE_RENEWALS">Prepare Contract Renewals</option>
                          <option value="CONTACT_CLUBS">Club Sporting Director Outreach</option>
                        </select>

                        {activeTask === "MANAGE_CLIENT" && activeClientsForSelect.length > 0 && (
                          <select
                            value={member.delegatedClientId || activeClientsForSelect[0]?.id || ""}
                            onChange={(e) =>
                              onAssignStaffDelegation?.(member.id, "MANAGE_CLIENT", e.target.value)
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] text-[11px] font-semibold text-[var(--text-primary)] outline-none"
                          >
                            {activeClientsForSelect.map((c) => (
                              <option key={c.id} value={c.id}>
                                Client: {c.name} ({c.club?.name || "Free Agent"})
                              </option>
                            ))}
                          </select>
                        )}

                        {member.lastTaskSummary && (
                          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium leading-snug pt-0.5">
                            Latest: {member.lastTaskSummary}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {onRenewStaff && (
                          <button
                            type="button"
                            onClick={() => onRenewStaff(member.id)}
                            className="flex-1 py-1.5 min-h-[36px] rounded-lg paper-darker hover:paper-bg text-[10px] font-bold border border-[var(--border-color)] text-indigo-600 dark:text-indigo-300 flex items-center justify-center gap-1 transition-colors"
                          >
                            <RefreshCw className="w-3 h-3" /> Renew (+2y)
                          </button>
                        )}
                        {onFireStaff && (
                          <button
                            type="button"
                            onClick={() => onFireStaff(member.id)}
                            className="p-1.5 min-h-[36px] rounded-lg paper-darker hover:bg-rose-500/20 text-rose-500 border border-[var(--border-color)] transition-colors"
                            title="Terminate Staff Member"
                          >
                            <UserX className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hire Staff Market */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-500" /> Available Employee Candidates
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Recruit licensed agents, recruitment specialists, contract lawyers, financial managers, scouts, and administrative staff.
              </p>
            </div>

            {staffCandidates.length === 0 ? (
              <div className="text-center py-6 text-xs text-[var(--text-muted)]">
                No new candidates available right now. New specialists enter the market each transfer window.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {staffCandidates.map((candidate) => {
                  const hiringFee = candidate.hiringCost ?? candidate.monthlySalary * 3;
                  return (
                    <div key={candidate.id} className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-[var(--text-primary)] truncate">{candidate.name}</div>
                          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">{candidate.role}</div>
                        </div>
                        <span className="text-[10px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono font-bold px-2 py-0.5 rounded border border-emerald-500/30 shrink-0">
                          {candidate.experience} EXP
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg paper-darker text-[10px] text-[var(--text-muted)] space-y-1">
                        <div><strong>Specialty:</strong> {candidate.specialPerk}</div>
                        <div><strong>Salary:</strong> <span className="font-mono tabular-nums">€{candidate.monthlySalary.toLocaleString()}/month</span></div>
                        <div><strong>Hiring Fee:</strong> <span className="font-mono tabular-nums">€{hiringFee.toLocaleString()}</span></div>
                      </div>

                      {onHireStaff && (
                        <button
                          type="button"
                          onClick={() => onHireStaff({ ...candidate, hiringCost: hiringFee })}
                          disabled={currentFunds < hiringFee}
                          className="w-full py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <UserPlus className="w-3.5 h-3.5" /> Hire for €{hiringFee.toLocaleString()}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: REGIONAL OFFICES */}
      {subTab === "OFFICES" && !isAgencyGatedTab && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-emerald-400" /> Global Regional Hubs & Offices
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Establishing regional hubs expands local scouting pipelines, unlocks high-level club contacts, and protects overseas talent.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400">
                {regionalOffices.filter((o) => o.isOpen).length} / {regionalOffices.length} Hubs Established
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {regionalOffices.map((office) => {
                const cityLabel = office.city || office.cityName || String(office.region);
                const monthlyLease = office.monthlyLeaseCost ?? office.monthlyCost ?? 4500;
                const setupCost = office.setupCost ?? Math.max(28000, monthlyLease * 9);
                const reachBonus = office.scoutingReachBonus ?? office.scoutingDiscoveryBonus ?? office.scoutingBonus ?? 15;
                const clubBonus = office.clubRelationshipBonus ?? office.clubRelationBonus ?? 15;
                const penetration = office.marketPenetrationPct ?? (office.isOpen ? 24 : 0);

                return (
                  <div
                    key={office.id}
                    className={`p-4 rounded-xl border space-y-3 transition-all ${
                      office.isOpen
                        ? "paper-bg border-emerald-500/40 shadow-sm"
                        : "paper-darker border-[var(--border-color)] opacity-85"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <MapPin className={`w-4 h-4 ${office.isOpen ? "text-emerald-400" : "text-slate-400"}`} />
                        <div>
                          <div className="font-bold text-xs text-[var(--text-primary)]">
                            {cityLabel}{office.country ? `, ${office.country}` : ""}
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)]">{String(office.region).replace(/_/g, " ")}</div>
                        </div>
                      </div>
                      {office.isOpen ? (
                        <span className="text-[9px] font-black bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-mono">
                          TIER {office.tier} · {penetration}% REACH
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold text-[var(--text-muted)] paper-darker px-2 py-0.5 rounded border border-[var(--border-color)]">
                          CLOSED
                        </span>
                      )}
                    </div>

                    <div className="p-2.5 rounded-lg paper-darker text-[10px] text-[var(--text-muted)] space-y-1">
                      <div><strong>Specialty:</strong> {office.localSpecialty || office.specialLocalPerk || "Regional network hub"}</div>
                      <div>
                        <strong>Lease Cost:</strong> <span className="font-mono tabular-nums">€{monthlyLease.toLocaleString()}/month</span>
                        {office.localRepAssigned && (
                          <span> · Rep: {office.localRepName} (€{(office.localRepMonthlySalary || 3200).toLocaleString()}/mo)</span>
                        )}
                      </div>
                      <div><strong>Market Penetration:</strong> <span className="font-mono tabular-nums">{penetration}%</span> · Clubs Connected: <span className="font-mono tabular-nums">{office.clubsConnectedCount || (office.isOpen ? 2 : 0)}</span></div>
                      <div><strong>Scouting / Club Boost:</strong> +{reachBonus}% reach · +{clubBonus} trust</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!office.isOpen && onOpenOffice && (
                        <button
                          onClick={() => onOpenOffice(office.id)}
                          disabled={currentFunds < setupCost}
                          className="w-full py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer"
                        >
                          Open Office (€{setupCost.toLocaleString()})
                        </button>
                      )}
                      {office.isOpen && !office.localRepAssigned && onRecruitLocalRep && (
                        <button
                          onClick={() => onRecruitLocalRep(office.id)}
                          disabled={currentFunds < 12000}
                          className="w-full py-1.5 rounded-lg bg-[var(--accent-primary)]/15 hover:bg-[var(--accent-primary)]/25 border border-[var(--accent-primary)]/40 text-[var(--accent-primary)] text-[10px] font-bold disabled:opacity-40 cursor-pointer"
                        >
                          Recruit Local Representative (€12,000 + €3.2k/mo)
                        </button>
                      )}
                      {office.isOpen && office.tier < 3 && onUpgradeOffice && (
                        <button
                          onClick={() => onUpgradeOffice(office.id)}
                          disabled={currentFunds < Math.round(setupCost * 1.35)}
                          className="flex-1 py-1.5 rounded-lg paper-darker hover:paper-bg text-emerald-500 text-[10px] font-bold border border-[var(--border-color)] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          Upgrade Tier {office.tier + 1} (€{Math.round(setupCost * 1.35).toLocaleString()})
                        </button>
                      )}
                      {office.isOpen && onCloseOffice && (
                        <button
                          onClick={() => onCloseOffice(office.id)}
                          className="p-1.5 rounded-lg paper-darker hover:bg-rose-500/20 text-rose-400 text-[10px] font-bold border border-[var(--border-color)] transition-colors cursor-pointer"
                          title="Close Office to save on lease"
                        >
                          Close
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: FINANCIALS & P&L */}
      {subTab === "FINANCIALS" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" /> Agency Financial Statement & Profit/Loss
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Annual revenue generated from client wage commissions, transfer cuts, and commercial sponsorships vs operational overhead.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                <span className="text-[10px] text-[var(--text-muted)] uppercase block font-bold">Annual Revenues</span>
                <span className="text-2xl font-black font-mono text-emerald-400">
                  €{(financials?.totalAnnualRevenue || 0).toLocaleString()}
                </span>
                <div className="text-[10px] text-[var(--text-muted)] space-y-1 pt-2 border-t border-[var(--border-color)]">
                  <div>• Transfer Commissions: €{(financials?.transferCommissions || 0).toLocaleString()}</div>
                  <div>• Player Wage Fees: €{(financials?.wageCommissions || 0).toLocaleString()}</div>
                  <div>• Brand Endorsement Cuts: €{(financials?.commercialEndorsementCuts || 0).toLocaleString()}</div>
                </div>
              </div>

              <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                <span className="text-[10px] text-[var(--text-muted)] uppercase block font-bold">Operating Expenses</span>
                <span className="text-2xl font-black font-mono text-rose-400">
                  €{(financials?.totalAnnualExpenses || 0).toLocaleString()}
                </span>
                <div className="text-[10px] text-[var(--text-muted)] space-y-1 pt-2 border-t border-[var(--border-color)]">
                  <div>• Staff Salaries: €{(financials?.staffSalaries || 0).toLocaleString()}</div>
                  <div>• Scout Network: €{(financials?.scoutingOperations || 0).toLocaleString()}</div>
                  <div>• Regional Office Leases: €{(financials?.officeLeases || 0).toLocaleString()}</div>
                </div>
              </div>

              <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                <span className="text-[10px] text-[var(--text-muted)] uppercase block font-bold">Net Annual Profit</span>
                <span className={`text-2xl font-black font-mono ${(financials?.netProfit || 0) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  €{(financials?.netProfit || 0).toLocaleString()}
                </span>
                <div className="text-[10px] text-[var(--text-muted)] space-y-1 pt-2 border-t border-[var(--border-color)]">
                  <div>• Agency Valuation: €{financials?.agencyValuation || 50}M</div>
                  <div>• Capital Reserves: €{(currentFunds / 1000).toLocaleString()}k</div>
                  <div>• Global Ranking: #{agent.globalRanking || 1}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Transaction Ledger */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Financial Ledger</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Recorded salaries, commissions, signing incentives, personal costs, and agency payroll.
                </p>
              </div>
              <span className="text-xs font-mono font-bold tabular-nums text-[var(--text-muted)]">
                {financialLedger.length} entries
              </span>
            </div>

            {financialLedger.length === 0 ? (
              <div className="text-center py-6 text-xs text-[var(--text-muted)]">
                No ledger entries recorded yet. Advance the calendar or sign deals to populate your transaction history.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-color)] max-h-[340px] overflow-y-auto custom-scrollbar">
                {financialLedger.slice(0, 30).map((entry) => (
                  <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[var(--text-primary)] truncate">{entry.label}</div>
                      <div className="text-[11px] text-[var(--text-muted)] font-mono">
                        {entry.date} · {entry.category.replace(/_/g, " ")}
                      </div>
                    </div>
                    <span
                      className={`font-mono font-black tabular-nums shrink-0 ${
                        entry.amount >= 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {entry.amount >= 0 ? "+" : "-"}€{Math.abs(Math.round(entry.amount)).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: FACILITIES & DEPARTMENT UPGRADES */}
      {subTab === "FACILITIES" && !isAgencyGatedTab && (
        <div className="space-y-4">
          <div className="border-b border-[var(--border-color)] pb-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-400" /> Agency Department Upgrades & Infrastructure
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Invest agency capital into elite infrastructure to expand player capacity, boost legal defense, and unlock super-agent perks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DEPARTMENTS.map((dept) => {
              const currentLevel = (agent.departmentUpgrades || agent.upgrades)?.[dept.key] || 1;
              const nextLevel = currentLevel + 1;
              const isMax = currentLevel >= 5;
              const cost = dept.baseCost * currentLevel;
              const canAfford = currentFunds >= cost;

              return (
                <div
                  key={dept.key}
                  className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] flex flex-col justify-between space-y-4 transition-all hover:border-[var(--text-muted)]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{dept.icon}</span>
                      <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        <span className="text-xs font-black text-amber-400">LVL {currentLevel}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">/ 5</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-black text-sm text-[var(--text-primary)]">{dept.title}</h3>
                      <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{dept.desc}</p>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 paper-bg rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 transition-all duration-300"
                        style={{ width: `${(currentLevel / 5) * 100}%` }}
                      />
                    </div>

                    {/* Perks Breakdown */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                        Capabilities & Perks
                      </span>
                      {dept.perksByLevel.map((perk, idx) => {
                        const levelNum = idx + 1;
                        const isUnlocked = levelNum <= currentLevel;
                        const isNext = levelNum === nextLevel;

                        return (
                          <div
                            key={idx}
                            className={`flex items-start gap-2 text-[11px] p-1.5 rounded-lg transition-colors ${
                              isUnlocked
                                ? "text-emerald-400 bg-emerald-500/5 font-medium"
                                : isNext
                                ? "text-[var(--text-primary)] paper-bg font-bold border border-amber-500/30"
                                : "text-[var(--text-muted)] opacity-50"
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {isUnlocked ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <span className="w-3 h-3 block rounded-full border border-current text-[8px] leading-none text-center">
                                  {levelNum}
                                </span>
                              )}
                            </span>
                            <span className="leading-tight">{perk}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Upgrade CTA */}
                  <div>
                    {isMax ? (
                      <div className="w-full py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold text-center flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4" /> Maximum Level Reached
                      </div>
                    ) : (
                      <button
                        id={`btn-upgrade-${dept.key}`}
                        onClick={() => onUpgradeDepartment(dept.key, cost)}
                        disabled={!canAfford}
                        className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-between transition-all ${
                          canAfford
                            ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-lg shadow-orange-500/10 transform hover:scale-[1.01]"
                            : "paper-bg text-[var(--text-muted)] opacity-50 cursor-not-allowed border border-[var(--border-color)]"
                        }`}
                      >
                        <span className="flex items-center gap-1 font-black">
                          Upgrade to Level {nextLevel}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-mono font-black">€{(cost / 1000).toLocaleString()}k</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 6: NETWORK & POACHING DEFENSE */}
      {subTab === "NETWORK" && (
        <div className="space-y-6">
          {/* Poaching Alerts */}
          {poachingAlerts.length > 0 && (
            <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-4">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" /> Active Rival Poaching Threats ({poachingAlerts.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {poachingAlerts.map((alert) => (
                  <div key={alert.id} className="p-4 rounded-xl paper-bg border border-rose-500/30 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-xs text-[var(--text-primary)]">{alert.clientName}</div>
                        <div className="text-[10px] text-rose-400">Targeted by {alert.rivalAgentName} ({alert.rivalAgencyName})</div>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded">
                        {alert.poachRisk}% RISK
                      </span>
                    </div>

                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{alert.triggerReason}</p>

                    {onResolvePoachingAlert && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => onResolvePoachingAlert(alert.id, "REASSURE")}
                          className="py-1.5 rounded-lg paper-darker hover:paper-bg text-[10px] font-bold text-amber-300 border border-[var(--border-color)]"
                        >
                          Reassure Client
                        </button>
                        <button
                          onClick={() => onResolvePoachingAlert(alert.id, "BONUS")}
                          className="py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-[10px] font-bold text-emerald-300 border border-emerald-500/30"
                        >
                          Pay Loyalty Bonus (€25k)
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sporting Directors Rolodex */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-indigo-400" /> Sporting Director Rolodex & Industry Contacts
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Trusted connections with club decision makers streamline transfers and open exclusive backdoor negotiations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {networkContacts.map((contact) => (
                <div key={contact.id} className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-xs text-[var(--text-primary)]">{contact.name}</div>
                      <div className="text-[10px] text-amber-400">{contact.organization} ({contact.role})</div>
                    </div>
                    <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-mono font-bold px-2 py-0.5 rounded border border-indigo-500/30">
                      {contact.relationshipLevel} REP
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    <div><strong>Favored Style:</strong> {contact.favoredPlayerProfile}</div>
                    <div><strong>Trust:</strong> {contact.influenceScore}/100 • Deals: {contact.dealsDoneTogether}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 7: LEGACY, RECORDS, PROFILE & ETHICS */}
      {subTab === "LEGACY" && (
        <div className="space-y-6">
          {/* Agent Profile, Specialisation & Professional Ethics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-3">
              <div className="border-b border-[var(--border-color)] pb-2.5">
                <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[var(--theme-accent)]" /> Agent Profile & Credentials
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Experience Level</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {(agent.experienceLevel || "BEGINNER").replace(/_/g, " ")}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Specialisation</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {(agent.primarySpecialization || "GENERALIST").replace(/_/g, " ")}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Languages</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {(agent.languages && agent.languages.length > 0 ? agent.languages : ["English"]).join(", ")}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Target Markets</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {(agent.preferredMarkets && agent.preferredMarkets.length > 0 ? agent.preferredMarkets : ["Domestic"]).join(", ")}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5">
                <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-emerald-500" /> Professional Ethics & Conduct
                </h3>
                <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {agent.ethics?.standingLabel || "Professional"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Ethics</span>
                  <span className="text-lg font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    {agent.ethics?.ethicsRating ?? 82}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Confidentiality</span>
                  <span className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)]">
                    {agent.ethics?.confidentialityScore ?? 85}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Transparency</span>
                  <span className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)]">
                    {agent.ethics?.transparencyScore ?? 80}
                  </span>
                </div>
              </div>
              {(agent.ethics?.unethicalIncidents?.length || 0) > 0 && (
                <div className="text-[11px] text-rose-600 dark:text-rose-400 pt-1">
                  Latest notice: {agent.ethics?.unethicalIncidents[0].summary} ({agent.ethics?.unethicalIncidents[0].date})
                </div>
              )}
            </div>
          </div>

          {/* All-Time Agency Records */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-400" /> All-Time Agency Records
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Historical peak benchmarks achieved by your agency across decades of representation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {agencyRecords.map((rec) => (
                <div key={rec.id} className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)] uppercase block font-bold">{rec.title}</span>
                  <div className="text-lg font-black font-mono text-amber-400">
                    {rec.unit} {typeof rec.value === "number" ? rec.value.toLocaleString() : rec.value}
                  </div>
                  <div className="text-[11px] text-[var(--text-primary)] font-semibold">{rec.holderName}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">Achieved in {rec.yearAchieved}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Agency Achievements */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" /> Agency Career Achievements
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Unlock career milestones to gain perpetual prestige badges and reputation boosts.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    ach.isUnlocked
                      ? "paper-bg border-emerald-500/40"
                      : "paper-darker border-[var(--border-color)] opacity-60"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{ach.icon}</span>
                      <div>
                        <div className="font-bold text-xs text-[var(--text-primary)]">{ach.title}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{ach.desc}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[var(--text-muted)]">Reward: {ach.rewardReputationBonus}</span>
                    {ach.isUnlocked ? (
                      <span className="font-black text-emerald-400">UNLOCKED ({ach.unlockedYear})</span>
                    ) : (
                      <span className="font-mono text-amber-400">{ach.progress} / {ach.target}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Former Clients Archive */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" /> Former Clients & Hall of Fame Alumni
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Retired legends and past players who built your agency's foundational heritage.
              </p>
            </div>

            {formerClients.length === 0 ? (
              <div className="text-center py-6 text-xs text-[var(--text-muted)]">
                No alumni yet. As your clients retire over the decades, their permanent records and post-career paths will be immortalized here.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {formerClients.map((client) => (
                  <div key={client.id} className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-xs text-[var(--text-primary)]">{client.name}</div>
                        <div className="text-[10px] text-amber-400">{client.nationality} • {client.position}</div>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">
                        PEAK {client.peakOvr} OVR
                      </span>
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] space-y-0.5">
                      <div>• {client.yearsWithAgency} years with agency ({client.trophiesWon} trophies)</div>
                      <div>• Generated €{(client.totalCommissionsGenerated / 1000).toFixed(0)}k in agency fees</div>
                      <div>• Current: <strong className="text-[var(--text-primary)]">{client.currentOccupation}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Succession Planning */}
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-3">
            <div className="border-b border-[var(--border-color)] pb-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-400" /> Agency Succession Planning
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Designate a successor to inherit the agency's client roster, offices, and global ranking when your lead agent transitions to Chairman.
              </p>
            </div>
            <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)]">
                  {successionPlan ? `Designated Successor: ${successionPlan.successorName} (${successionPlan.relationship})` : "No Designated Successor"}
                </div>
                <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                  {successionPlan ? `Preparation Progress: ${successionPlan.preparednessScore}% • Target Year: ${successionPlan.targetYear}` : "Appoint a protege, former legend, or senior executive."}
                </div>
              </div>
              {onSetSuccessor && (
                <button
                  onClick={() =>
                    onSetSuccessor({
                      successorName: "Julian Sterling",
                      relationship: "Junior Partner",
                      preparednessScore: 75,
                      targetYear: currentYear + 10,
                      specializationBonus: "WONDERKID_FACTORY",
                    })
                  }
                  className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/30 transition-colors"
                >
                  {successionPlan ? "Update Successor" : "Appoint Junior Partner"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
