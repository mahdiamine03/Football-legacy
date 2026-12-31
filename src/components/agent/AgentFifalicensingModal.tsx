import React, { useState } from "react";
import { AgentClient, AgentProfileState } from "../../types/agentCareer";
import {
  LICENSE_TIER_SPECS,
  checkNextLicenseEligibility,
} from "../../engine/AgentCareerEngine";
import {
  Award,
  X,
  CheckCircle2,
  Shield,
  FileCheck,
  AlertTriangle,
  Trophy,
  GraduationCap,
  BookOpen,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

interface Props {
  agent: AgentProfileState;
  clients?: AgentClient[];
  onClose: () => void;
  onUpgradeTierSuccess: (newTier: AgentProfileState["agencyTier"], bonusRep: number) => void;
}

interface RawExamOption {
  text: string;
  isCorrect: boolean;
  feedback: string;
}

interface RawExamQuestion {
  id: number;
  topic: string;
  question: string;
  context: string;
  plainEnglishExplanation: string;
  realLifeExample: string;
  hint: string;
  options: RawExamOption[];
}

interface ShuffledExamQuestion extends Omit<RawExamQuestion, "options"> {
  options: { id: "A" | "B" | "C" | "D"; text: string; isCorrect: boolean; feedback: string }[];
}

const OPTION_LETTERS: ("A" | "B" | "C" | "D")[] = ["A", "B", "C", "D"];
const QUESTIONS_PER_EXAM = 5;
const PASSING_SCORE = 4;

const EXAM_QUESTION_BANK: RawExamQuestion[] = [
  {
    id: 1,
    topic: "Protection of Minors (Article 19)",
    question: "International Transfer of a 16-Year-Old Prodigy",
    context: "A 16-year-old South American prodigy wants to sign with your agency and move immediately to a European giant.",
    plainEnglishExplanation:
      "FIFA Article 19 strictly prohibits international transfers of players under 18 (with narrow EU/EEA and parental-relocation exceptions). European clubs can agree a pre-contract, but the player remains at home until turning 18.",
    realLifeExample: "Real Madrid agreed terms for Vinícius Jr and Endrick at age 16, and both stayed in Brazil until their 18th birthdays.",
    hint: "Players under 18 cannot transfer internationally to a foreign club until turning 18 — only a future pre-contract is legal.",
    options: [
      {
        text: "Structure a pre-contract agreement with the family so the international transfer takes effect on the player's 18th birthday.",
        isCorrect: true,
        feedback: "Correct! Standard FIFA-compliant pathway for elite non-EU teenage prodigies.",
      },
      {
        text: "Execute an immediate international transfer funded through a private club sponsor.",
        isCorrect: false,
        feedback: "Incorrect. Article 19 forbids international transfers of minors regardless of funding structure.",
      },
      {
        text: "Acquire 40% of the player's economic rights via Third-Party Ownership (TPO) and place him on loan.",
        isCorrect: false,
        feedback: "Incorrect. Third-Party Ownership (TPO) has been banned worldwide since 2015 under Article 18ter.",
      },
      {
        text: "Register the player as an amateur student without declaring his football registration to FIFA TMS.",
        isCorrect: false,
        feedback: "Incorrect. Circumventing FIFA TMS triggers transfer bans and severe disciplinary sanctions.",
      },
    ],
  },
  {
    id: 2,
    topic: "Fiduciary Duty & Conflicts of Interest",
    question: "Secret Side-Consultancy Payment from Buying Club",
    context: "During a €70M transfer negotiation, the buying club offers you a €5M undisclosed consultancy fee to convince your client to accept lower weekly wages.",
    plainEnglishExplanation:
      "An agent owes strict fiduciary loyalty to their client. Accepting an undisclosed payoff from the opposing side to suppress your player's wages is illegal conflict of interest and grounds for license revocation.",
    realLifeExample: "FIFA Agent Regulations require explicit prior written consent from both parties even for permitted dual representation, and ban secret kickbacks.",
    hint: "Your duty of loyalty belongs exclusively to the client who hired you — secret payments from the buying club are forbidden.",
    options: [
      {
        text: "Refuse the side-payment immediately; your fiduciary duty is to protect and maximize your client's sporting and financial welfare.",
        isCorrect: true,
        feedback: "Correct! Clean fiduciary compliance protects player trust and preserves your FIFA license.",
      },
      {
        text: "Accept the fee as long as it is invoiced through an offshore marketing subsidiary.",
        isCorrect: false,
        feedback: "Incorrect. Disguising conflicted fees through shell companies violates FFAR and criminal ethics laws.",
      },
      {
        text: "Split the €5M with the player's head coach to guarantee starting appearances.",
        isCorrect: false,
        feedback: "Incorrect. Bribing club staff leads to permanent bans from football and criminal prosecution.",
      },
      {
        text: "Accept the fee and disclose it verbally only after the transfer window closes.",
        isCorrect: false,
        feedback: "Incorrect. Post-deal verbal disclosure does not cure an unlawful conflict of interest.",
      },
    ],
  },
  {
    id: 3,
    topic: "Release Clauses & Buyout Triggers",
    question: "Certified Trigger of a €50M Buyout Clause",
    context: "Your client has a legally binding €50M release clause. A Premier League club meets the clause in full with a certified €50M guarantee.",
    plainEnglishExplanation:
      "Once a valid release clause is triggered in full under the contract's terms, the selling club loses veto power and must permit personal terms talks.",
    realLifeExample: "When PSG met Neymar's €222M clause or Manchester City activated Erling Haaland's €60M clause, the selling clubs could not block negotiations.",
    hint: "A met release clause removes the selling club's ability to veto personal terms negotiations.",
    options: [
      {
        text: "The selling club must permit the player and agent to negotiate personal terms freely with the purchasing club.",
        isCorrect: true,
        feedback: "Correct! Meeting a valid release clause obligates the selling club to allow personal terms discussions.",
      },
      {
        text: "The selling club can unilaterally block the transfer if the buyer is a domestic rival.",
        isCorrect: false,
        feedback: "Incorrect. Unless the clause itself specifies territorial exclusions, the club cannot invent a veto afterward.",
      },
      {
        text: "The player's existing contract automatically extends by two years as compensation.",
        isCorrect: false,
        feedback: "Incorrect. Release clauses grant exit rights; they never auto-extend contracts.",
      },
      {
        text: "The agent is barred from charging any service fee whenever a release clause is activated.",
        isCorrect: false,
        feedback: "Incorrect. Agents may still earn regulated representation fees under a valid Representation Agreement.",
      },
    ],
  },
  {
    id: 4,
    topic: "Representation Agreements (FFAR Article 12)",
    question: "Maximum Duration of a Player Representation Contract",
    context: "A 20-year-old breakout midfielder wants to sign an exclusive 6-year representation agreement with your agency.",
    plainEnglishExplanation:
      "Under FIFA Football Agent Regulations (FFAR), a representation agreement with an individual player cannot exceed 2 years, and cannot contain automatic renewal clauses.",
    realLifeExample: "Top agencies renew their client mandates every two years through performance and trust rather than locking players into 6-year contracts.",
    hint: "FIFA caps individual player representation mandates at a short fixed maximum to prevent locking players in.",
    options: [
      {
        text: "Limit the representation agreement to a maximum of 2 years with no automatic renewal clause.",
        isCorrect: true,
        feedback: "Correct! FFAR Article 12 caps individual representation agreements at 2 years and bans auto-renewals.",
      },
      {
        text: "Sign the 6-year agreement and include an automatic 3-year rollover clause.",
        isCorrect: false,
        feedback: "Incorrect. Agreements exceeding 2 years or containing auto-renewal clauses are unenforceable under FFAR.",
      },
      {
        text: "Sign a 5-year agreement only if the player's parents co-sign as witnesses.",
        isCorrect: false,
        feedback: "Incorrect. Parental co-signatures do not override the 2-year FFAR cap for adult players.",
      },
      {
        text: "Avoid a written contract altogether and operate on a handshake agreement.",
        isCorrect: false,
        feedback: "Incorrect. FFAR strictly requires a written Representation Agreement before rendering football agent services.",
      },
    ],
  },
  {
    id: 5,
    topic: "Permitted Dual Representation",
    question: "Representing Both the Player and the Buying Club",
    context: "Both your client and the engaging (buying) club ask if you can act for both sides in the same transfer.",
    plainEnglishExplanation:
      "FFAR permits dual representation ONLY between an individual (player/coach) and the engaging (buying) club — and ONLY with explicit prior written consent from both parties. You may never simultaneously represent the selling club and the player or buying club.",
    realLifeExample: "A licensed agent may facilitate a deal for both the player and the signing club only after both sign written dual-representation consent forms.",
    hint: "Dual representation is only allowed with the BUYING club and requires explicit written consent from both sides beforehand.",
    options: [
      {
        text: "Allowed only with explicit prior written consent from both the player and the engaging (buying) club.",
        isCorrect: true,
        feedback: "Correct! Dual representation is strictly limited to Individual + Engaging Entity with prior written consent.",
      },
      {
        text: "Allowed with the selling club, buying club, and player all at once without written consent.",
        isCorrect: false,
        feedback: "Incorrect. Tripartite representation (representing selling club + buying club/player) is strictly prohibited.",
      },
      {
        text: "Completely banned under every circumstance, even with written consent.",
        isCorrect: false,
        feedback: "Incorrect. Individual + Engaging Entity dual representation is the one narrow permitted exception under FFAR.",
      },
      {
        text: "Allowed only if the transfer fee is below €5 million.",
        isCorrect: false,
        feedback: "Incorrect. Dual representation rules apply regardless of the transfer fee size.",
      },
    ],
  },
  {
    id: 6,
    topic: "Approaching Represented Players",
    question: "Poaching a Rival Agency's Client",
    context: "A 22-year-old winger has 9 months left on an exclusive representation agreement with a rival agency. You want to recruit him.",
    plainEnglishExplanation:
      "FFAR prohibits approaching or signing a player who is under an exclusive representation agreement with another agent, EXCEPT during the final 2 months of that agreement.",
    realLifeExample: "Agencies monitor expiry dates carefully and legally open pitches only inside the final 60 days of a rival's exclusive mandate.",
    hint: "You must wait until the final 2 months of a rival agency's exclusive mandate before approaching the player.",
    options: [
      {
        text: "Wait until the final 2 months of his current exclusive representation agreement before approaching him.",
        isCorrect: true,
        feedback: "Correct! Approaching a player bound by an exclusive mandate is only permitted in its final 2 months.",
      },
      {
        text: "Contact the player's family immediately and offer cash to terminate his current agent contract early.",
        isCorrect: false,
        feedback: "Incorrect. Inducing a breach of an existing exclusive representation agreement is a major FFAR violation.",
      },
      {
        text: "Approach the player anytime as long as you do it through social media DMs.",
        isCorrect: false,
        feedback: "Incorrect. Direct or indirect approaches via social media or family still violate the exclusivity rule.",
      },
      {
        text: "Sign a backdated mandate effective next season and hide it from FIFA.",
        isCorrect: false,
        feedback: "Incorrect. Backdating contracts is fraud and leads to immediate license suspension.",
      },
    ],
  },
  {
    id: 7,
    topic: "Bosman Ruling & Pre-Contracts",
    question: "Negotiating a Free Transfer Pre-Contract",
    context: "Your 26-year-old client plays in La Liga and his contract expires on June 30. It is now January 5, and an Italian club wants to sign him on a free transfer.",
    plainEnglishExplanation:
      "Under FIFA RSTP Article 18(3), a player in the final 6 months of their contract is free to negotiate and sign a pre-contract with a foreign club, provided the new club notifies the player's current club in writing first.",
    realLifeExample: "Kylian Mbappé and Trent Alexander-Arnold became eligible to sign foreign pre-contracts once they entered the final 6 months of their deals.",
    hint: "In the final 6 months of a contract, a player may negotiate with foreign clubs once written notice is given to the current club.",
    options: [
      {
        text: "Proceed once the Italian club informs the current club in writing, as the player is inside the final 6 months of his contract.",
        isCorrect: true,
        feedback: "Correct! Within 6 months of expiry, foreign clubs may negotiate and sign a pre-contract after written notice.",
      },
      {
        text: "Wait until July 1 because talking to any club before expiry is always illegal tapping-up.",
        isCorrect: false,
        feedback: "Incorrect. The 6-month Bosman window specifically allows pre-contract talks with foreign clubs.",
      },
      {
        text: "Demand the Italian club pay a mandatory transfer fee equal to one year of salary.",
        isCorrect: false,
        feedback: "Incorrect. Free agents over 23 moving upon contract expiry require no transfer fee (only standard solidarity/training rules where applicable).",
      },
      {
        text: "Sign secretly without notifying the current club so they cannot offer a renewal.",
        isCorrect: false,
        feedback: "Incorrect. FIFA RSTP Article 18(3) requires the approaching club to inform the current club in writing first.",
      },
    ],
  },
  {
    id: 8,
    topic: "Solidarity Mechanism (RSTP Annex 5)",
    question: "Solidarity Contribution on International Transfers",
    context: "Your 24-year-old client transfers internationally from Portugal to England for €40M. His childhood academy asks for a solidarity share.",
    plainEnglishExplanation:
      "When a professional transfers internationally before contract expiry, 5% of the transfer fee is deducted and distributed proportionally to all clubs that trained the player between ages 12 and 23.",
    realLifeExample: "Small grassroots clubs across South America and Europe receive life-changing solidarity payouts through the FIFA Clearing House whenever their alumni move for big fees.",
    hint: "FIFA's solidarity mechanism allocates a fixed 5% slice of international transfer fees to clubs that trained the player from age 12 to 23.",
    options: [
      {
        text: "5% of the transfer compensation is distributed via the FIFA Clearing House to clubs that trained him from ages 12 to 23.",
        isCorrect: true,
        feedback: "Correct! Solidarity payments reward grassroots academies with 5% of international transfer fees.",
      },
      {
        text: "25% of the transfer fee goes exclusively to the player's agency as a development bonus.",
        isCorrect: false,
        feedback: "Incorrect. Solidarity payments belong strictly to training clubs, never agents.",
      },
      {
        text: "Childhood clubs receive nothing once a player turns 21.",
        isCorrect: false,
        feedback: "Incorrect. Solidarity applies to every international transfer for a fee throughout the player's entire career.",
      },
      {
        text: "Solidarity payments only apply if the player personally inserts a clause in his contract.",
        isCorrect: false,
        feedback: "Incorrect. The 5% solidarity mechanism is mandatory under FIFA regulations and automatic via FIFA Clearing House.",
      },
    ],
  },
  {
    id: 9,
    topic: "Representing Minors (FFAR Article 13)",
    question: "Charging Service Fees on a Minor's Contract",
    context: "You help a 17-year-old academy graduate negotiate a youth scholarship deal (not yet a professional contract).",
    plainEnglishExplanation:
      "Under FFAR Article 13, an agent may not charge a service fee when representing a minor unless the minor is signing their first or subsequent professional contract, and only after completing FIFA's minors CPD course and obtaining guardian co-signature.",
    realLifeExample: "Reputable youth agents invest in mentoring U17 talents without charging fees until the player signs a genuine professional contract.",
    hint: "You cannot charge commissions on a minor unless they are signing a professional contract and guardian consent is obtained.",
    options: [
      {
        text: "Charge €0 service fee until the player signs a genuine professional contract with legal guardian co-signature.",
        isCorrect: true,
        feedback: "Correct! FFAR Article 13 bars agent fees on minors except when signing professional contracts.",
      },
      {
        text: "Charge the parents a 15% upfront retainer out of pocket to cover scouting expenses.",
        isCorrect: false,
        feedback: "Incorrect. Charging families upfront service fees for amateur/scholarship minors violates FFAR.",
      },
      {
        text: "Take 10% of the player's future transfer fee as a personal loan repayment.",
        isCorrect: false,
        feedback: "Incorrect. Disguised fee agreements or future-fee stakes violate both Article 13 and Article 18ter.",
      },
      {
        text: "Sign the 17-year-old alone without telling his parents or legal guardians.",
        isCorrect: false,
        feedback: "Incorrect. Any representation agreement with a minor requires the signature of both the minor and their legal guardian.",
      },
    ],
  },
  {
    id: 10,
    topic: "Service Fee Payment Mechanics",
    question: "How Agent Commissions Are Paid",
    context: "Your client signs a 4-year deal earning €4M gross per year, and you agree a regulated service fee percentage.",
    plainEnglishExplanation:
      "Under FFAR, service fees based on player remuneration are paid in installments (typically quarterly/every 3 months) over the life of the contract — and strictly by the client (unless the player's annual remuneration is below USD $200,000, where the club may pay on the player's behalf).",
    realLifeExample: "Installment-based commission payouts tie an agent's long-term earnings to a stable, well-structured career rather than reckless short-term flips.",
    hint: "FIFA rules tie agent fee payments to periodic installments rather than unregulated cash lump sums.",
    options: [
      {
        text: "Service fees are paid in regulated periodic installments over the duration of the negotiated employment contract.",
        isCorrect: true,
        feedback: "Correct! FFAR structures service fee payouts in installments aligned with actual remuneration earned.",
      },
      {
        text: "The agent collects 100% of all 4 years' commissions in cash on signing day before registration clears.",
        isCorrect: false,
        feedback: "Incorrect. Full upfront cash extraction violates FFAR installment and Clearing House transparency rules.",
      },
      {
        text: "The agent may deduct 25% of the player's match appearance bonuses without written disclosure.",
        isCorrect: false,
        feedback: "Incorrect. All fees must be transparently specified in the Representation Agreement within statutory caps.",
      },
      {
        text: "Commissions are paid directly by the match referee association.",
        isCorrect: false,
        feedback: "Incorrect. Referee associations have no involvement in commercial contract payments.",
      },
    ],
  },
  {
    id: 11,
    topic: "FIFA Clearing House & Transparency",
    question: "Mandatory Reporting & Payment Channels",
    context: "A club suggests paying your €1.2M transfer commission directly into a personal crypto wallet to avoid paperwork.",
    plainEnglishExplanation:
      "All regulated football agent transactions, representation agreements, and fee flows must be uploaded to the FIFA Agent Platform and routed transparently through regulated financial channels / FIFA Clearing House.",
    realLifeExample: "The FIFA Clearing House was created specifically to centralize training rewards and enforce anti-money-laundering transparency across international transfers.",
    hint: "Off-the-books or crypto side payments are strictly illegal; every agreement and fee must be transparently logged via FIFA's official platform.",
    options: [
      {
        text: "Reject the off-books request; upload all agreements to the FIFA Agent Platform and route payments via regulated bank/Clearing House channels.",
        isCorrect: true,
        feedback: "Correct! Full financial transparency via regulated channels is mandatory to maintain FIFA accreditation.",
      },
      {
        text: "Accept the crypto transfer as long as the club deletes the email chain afterward.",
        isCorrect: false,
        feedback: "Incorrect. Concealing agent fees triggers anti-money-laundering investigations and permanent bans.",
      },
      {
        text: "Split the payment into 50 small cash envelopes to bypass reporting thresholds.",
        isCorrect: false,
        feedback: "Incorrect. Structuring cash payments to evade compliance is a serious criminal offense.",
      },
      {
        text: "Have the player receive the €1.2M as a fake image-rights bonus and wire it privately.",
        isCorrect: false,
        feedback: "Incorrect. Mischaracterizing commissions as image rights causes tax fraud liability for both player and agent.",
      },
    ],
  },
  {
    id: 12,
    topic: "Loan Agreements & Recall Protections",
    question: "Protecting a Young Client on a Season-Long Loan",
    context: "A top-flight club wants to loan your 19-year-old wonderkid to a second-tier club for game time, with no playing-time guarantee.",
    plainEnglishExplanation:
      "Smart FIFA-compliant loan agreements include clear minutes/appearance targets, a January break/recall clause if the player is benched, and explicit wage-split terms approved by all three parties (parent club, loan club, player).",
    realLifeExample: "Top agencies routinely negotiate January recall clauses so young loanees aren't stuck on the bench for an entire season.",
    hint: "A player's loan always requires the player's written consent — and smart agents insert a January recall/minutes protection clause.",
    options: [
      {
        text: "Negotiate written minutes expectations plus a January recall clause so the player can return if benched.",
        isCorrect: true,
        feedback: "Correct! Protecting playing time and a January break clause safeguards a young client's development.",
      },
      {
        text: "Allow the parent club to send the player on loan without the player's signature.",
        isCorrect: false,
        feedback: "Incorrect. Under FIFA RSTP, a player cannot be loaned without their explicit written consent.",
      },
      {
        text: "Agree to a 5-year uninterrupted loan with zero termination rights.",
        isCorrect: false,
        feedback: "Incorrect. FIFA caps standard loans at 1 year maximum duration.",
      },
      {
        text: "Waive the player's injury insurance during the loan to speed up paperwork.",
        isCorrect: false,
        feedback: "Incorrect. Failing to secure medical/salary continuity leaves the client financially exposed.",
      },
    ],
  },
];

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRandomizedExam(): ShuffledExamQuestion[] {
  const chosenQuestions = fisherYatesShuffle(EXAM_QUESTION_BANK).slice(0, QUESTIONS_PER_EXAM);
  return chosenQuestions.map((q) => {
    const shuffledRawOptions = fisherYatesShuffle(q.options);
    return {
      ...q,
      options: shuffledRawOptions.map((opt, idx) => ({
        id: OPTION_LETTERS[idx],
        text: opt.text,
        isCorrect: opt.isCorrect,
        feedback: opt.feedback,
      })),
    };
  });
}

export const AgentFifalicensingModal: React.FC<Props> = ({
  agent,
  clients = [],
  onClose,
  onUpgradeTierSuccess,
}) => {
  const [examStarted, setExamStarted] = useState(false);
  const [activeExamQuestions, setActiveExamQuestions] = useState<ShuffledExamQuestion[]>(() => buildRandomizedExam());
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [examCompleted, setExamCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [showStudyGuide, setShowStudyGuide] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const currentSpec = LICENSE_TIER_SPECS[agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;
  const eligibility = checkNextLicenseEligibility(agent, clients);
  const nextSpec = eligibility.nextSpec;
  const canUpgrade = Boolean(nextSpec && eligibility.eligible);

  const startFreshExam = () => {
    setActiveExamQuestions(buildRandomizedExam());
    setExamStarted(true);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setExamCompleted(false);
    setScore(0);
    setShowHint(false);
  };

  const handleSelectOption = (optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIdx]: optionId,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIdx < activeExamQuestions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      let correctCount = 0;
      activeExamQuestions.forEach((q, idx) => {
        const chosen = selectedAnswers[idx];
        const correctOpt = q.options.find((o) => o.isCorrect);
        if (correctOpt && chosen === correctOpt.id) {
          correctCount++;
        }
      });
      setScore(correctCount);
      setExamCompleted(true);

      if (correctCount >= PASSING_SCORE && nextSpec) {
        onUpgradeTierSuccess(nextSpec.tier, correctCount === activeExamQuestions.length ? 5 : 4);
      }
    }
  };

  const currentQ = activeExamQuestions[currentQuestionIdx];
  const passed = score >= PASSING_SCORE;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-6 animate-fade-in overflow-y-auto custom-scrollbar">
      <div className="paper-darker rounded-t-2xl sm:rounded-2xl border-2 border-indigo-500/40 shadow-2xl max-w-3xl w-full p-4 sm:p-7 space-y-5 sm:space-y-6 my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/30">
              <Award className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  FIFA Agent Regulations (FFAR)
                </span>
                <span aria-hidden="true">·</span>
                <span>Official Accreditation</span>
              </div>
              <h2 className="text-base sm:text-xl font-black text-[var(--text-primary)] truncate mt-0.5">
                FIFA Licensing & Accreditation Board
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] p-2 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!examStarted ? (
          <div className="space-y-5">
            {/* Current Certificate Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-secondary)] border border-indigo-500/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-bold block">
                    Current Valid Accreditation
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Shield className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                    {currentSpec.name}
                  </h3>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/40 text-indigo-700 dark:text-indigo-300 font-mono font-bold text-xs shrink-0 text-center">
                  Agent ID: FIFA-AG-{agent.name.toUpperCase().replace(/\s+/g, "")}-2026
                </div>
              </div>

              {/* Privileges Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 font-mono tabular-nums">
                <div className="p-2.5 paper-bg rounded-xl border border-[var(--border-color)]">
                  <span className="text-[11px] font-sans text-[var(--text-muted)] block">Client Capacity</span>
                  <span className="text-sm font-black text-[var(--text-primary)]">
                    {currentSpec.maxClients === 999 ? "Unlimited" : `${currentSpec.maxClients} Players`}
                  </span>
                </div>
                <div className="p-2.5 paper-bg rounded-xl border border-[var(--border-color)]">
                  <span className="text-[11px] font-sans text-[var(--text-muted)] block">FFAR Cap</span>
                  <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{currentSpec.commissionCap}%</span>
                </div>
                <div className="p-2.5 paper-bg rounded-xl border border-[var(--border-color)]">
                  <span className="text-[11px] font-sans text-[var(--text-muted)] block">Annual Renewal</span>
                  <span className="text-sm font-black text-amber-600 dark:text-amber-400">
                    €{(currentSpec.annualRenewalFee / 1000).toFixed(0)}k/yr
                  </span>
                </div>
                <div className="p-2.5 paper-bg rounded-xl border border-[var(--border-color)]">
                  <span className="text-[11px] font-sans text-[var(--text-muted)] block">Deals Logged</span>
                  <span className="text-sm font-black text-indigo-600 dark:text-indigo-300">
                    {eligibility.currentDeals} Deals
                  </span>
                </div>
              </div>
              <div className="px-3 py-2 paper-bg rounded-xl border border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Boardroom Scope:</strong> {currentSpec.boardroomAccess}
              </div>
            </div>

            {/* Study Guide Toggle Button */}
            <div className="paper-bg rounded-2xl border border-[var(--border-color)] overflow-hidden">
              <button
                onClick={() => setShowStudyGuide((prev) => !prev)}
                className="w-full p-4 flex items-center justify-between hover:bg-[var(--bg-tertiary)] transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-emerald-500" />
                  <div>
                    <h4 className="text-xs font-black text-[var(--text-primary)]">
                      Plain-English FFAR Study Guide ({EXAM_QUESTION_BANK.length} Case Topics)
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Review minors protection, 2-year mandates, dual representation, Bosman rules, solidarity, and Clearing House compliance.
                    </p>
                  </div>
                </div>
                <div className="p-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-muted)]">
                  {showStudyGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {showStudyGuide && (
                <div className="p-4 pt-3 space-y-2.5 text-xs border-t border-[var(--border-color)] max-h-72 overflow-y-auto custom-scrollbar">
                  {EXAM_QUESTION_BANK.map((item, idx) => (
                    <div key={item.id} className="p-3 paper-darker rounded-xl border border-[var(--border-color)] space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {String(idx + 1).padStart(2, "0")}.
                        </span>
                        <strong className="text-[var(--text-primary)]">{item.topic}</strong>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        {item.plainEnglishExplanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Next Tier Upgrade Requirements */}
            {nextSpec ? (
              <div className="paper-bg p-5 rounded-2xl border border-[var(--border-color)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-amber-500" />
                    Next License Tier: {nextSpec.name}
                  </h4>
                  <span
                    className={`text-xs font-bold ${
                      canUpgrade
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {canUpgrade ? "All Milestones Met" : "Milestones In Progress"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
                  <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)] flex items-center justify-between gap-2">
                    <span className="font-sans text-[var(--text-muted)]">Minimum Reputation:</span>
                    <span className={`font-bold ${eligibility.checks.repMet ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {agent.reputation} / {nextSpec.minRep} Rep
                    </span>
                  </div>
                  <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)] flex items-center justify-between gap-2">
                    <span className="font-sans text-[var(--text-muted)]">Working Capital:</span>
                    <span className={`font-bold ${eligibility.checks.fundsMet ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      €{(agent.funds / 1000000).toFixed(2)}M / €{(nextSpec.minFunds / 1000000).toFixed(2)}M
                    </span>
                  </div>
                  <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)] flex items-center justify-between gap-2">
                    <span className="font-sans text-[var(--text-muted)]">Completed Deals:</span>
                    <span className={`font-bold ${eligibility.checks.dealsMet ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {eligibility.currentDeals} / {nextSpec.minDeals} Deals
                    </span>
                  </div>
                  {nextSpec.minClientOvr > 0 && (
                    <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)] flex items-center justify-between gap-2">
                      <span className="font-sans text-[var(--text-muted)]">Headline Client OVR:</span>
                      <span className={`font-bold ${eligibility.checks.clientOvrMet ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                        {eligibility.highestClientOvr} / {nextSpec.minClientOvr} OVR
                      </span>
                    </div>
                  )}
                  {nextSpec.requiresMajorTrophy && (
                    <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)] flex items-center justify-between gap-2 sm:col-span-2">
                      <span className="font-sans text-[var(--text-muted)]">Global Benchmark (Major Trophy or 88+ Client):</span>
                      <span className={`font-bold ${eligibility.checks.trophyMet ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                        {eligibility.trophiesWon} Trophies · Peak {eligibility.highestClientOvr} OVR
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Unlocks:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {nextSpec.commissionCap}% FFAR Cap · {nextSpec.maxClients === 999 ? "Unlimited" : `${nextSpec.maxClients}`} Clients
                    </strong>
                  </span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">
                    Annual Fee: €{(nextSpec.annualRenewalFee / 1000).toFixed(0)}k/yr
                  </span>
                </div>

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Each exam draws <strong>{QUESTIONS_PER_EXAM} randomized case scenarios</strong> from our {EXAM_QUESTION_BANK.length}-question FIFA FFAR bank with shuffled answer options. Score at least <strong>{PASSING_SCORE}/{QUESTIONS_PER_EXAM}</strong> to earn your upgrade.
                </p>

                <button
                  disabled={!canUpgrade}
                  onClick={() => {
                    if (!canUpgrade) return;
                    startFreshExam();
                  }}
                  className={`w-full py-3 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 ${
                    canUpgrade
                      ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md"
                      : "paper-darker text-[var(--text-muted)] border border-[var(--border-color)] opacity-60 cursor-not-allowed"
                  }`}
                >
                  <FileCheck className="w-4 h-4" />
                  {canUpgrade
                    ? "Take FIFA Agent Case Law Examination (5 Questions)"
                    : "Complete All Accreditation Milestones Above to Unlock Exam"}
                </button>
              </div>
            ) : (
              <div className="p-5 paper-bg rounded-2xl border border-yellow-500/30 text-center space-y-2">
                <Trophy className="w-8 h-8 text-yellow-400 mx-auto" />
                <h4 className="text-base font-black text-[var(--text-primary)]">Maximum License Tier Reached!</h4>
                <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                  You hold the highest credential in world football: <strong>FIFA Global Super Agency License</strong>. You have unlimited roster capacity and full access to every club boardroom worldwide.
                </p>
              </div>
            )}
          </div>
        ) : !examCompleted ? (
          /* Active Exam View */
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 text-xs">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">
                Question {currentQuestionIdx + 1} of {activeExamQuestions.length} · {currentQ.topic}
              </span>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                Pass Mark: {PASSING_SCORE} / {activeExamQuestions.length}
              </span>
            </div>

            <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-black text-[var(--text-primary)]">{currentQ.question}</h3>
                <button
                  onClick={() => setShowHint((prev) => !prev)}
                  className="flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-500/15 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg transition-colors shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {showHint ? "Hide Hint" : "Hint"}
                </button>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{currentQ.context}</p>

              {showHint && (
                <div className="p-3 mt-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs space-y-1 animate-fade-in">
                  <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-bold text-[11px]">
                    <Lightbulb className="w-3.5 h-3.5" /> Plain-English Guidance
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">{currentQ.hint}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Precedent: {currentQ.realLifeExample}</p>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {currentQ.options.map((opt) => {
                const isSelected = selectedAnswers[currentQuestionIdx] === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full p-3.5 rounded-xl text-left border text-xs transition-all flex items-start gap-3 ${
                      isSelected
                        ? "bg-indigo-600/15 border-indigo-500 text-[var(--text-primary)] font-bold shadow-sm"
                        : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-indigo-500/50"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-[11px] font-mono font-bold ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)]"
                      }`}
                    >
                      {opt.id}
                    </span>
                    <span className="leading-relaxed">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setExamStarted(false)}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Cancel Exam
              </button>
              <button
                disabled={!selectedAnswers[currentQuestionIdx]}
                onClick={() => {
                  setShowHint(false);
                  handleNextQuestion();
                }}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-black text-xs transition-all shadow-md flex items-center gap-1.5"
              >
                <span>
                  {currentQuestionIdx < activeExamQuestions.length - 1 ? "Next Question" : "Submit Examination"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* Exam Result View */
          <div className="p-6 paper-bg rounded-2xl border border-[var(--border-color)] space-y-5 animate-fade-in">
            {passed ? (
              <div className="text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/40">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-[var(--text-primary)]">
                  Examination Passed ({score}/{activeExamQuestions.length})
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                  You demonstrated solid mastery of FIFA Football Agent Regulations. Your accreditation has been approved and your agency tier upgraded.
                </p>
                <div className="p-3 paper-darker rounded-xl border border-emerald-500/30 inline-block text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  +{score === activeExamQuestions.length ? 5 : 4} Agency Reputation · License Upgraded
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center mx-auto border border-rose-500/40">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-[var(--text-primary)]">
                  Examination Not Passed ({score}/{activeExamQuestions.length} Correct)
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                  FIFA requires at least {PASSING_SCORE}/{activeExamQuestions.length} to pass. Review the case breakdown below before sitting a fresh randomized exam.
                </p>
              </div>
            )}

            {/* Question-by-Question Review */}
            <div className="space-y-2.5 text-xs text-left max-h-60 overflow-y-auto custom-scrollbar p-1">
              {activeExamQuestions.map((q, idx) => {
                const chosenId = selectedAnswers[idx];
                const chosenOpt = q.options.find((o) => o.id === chosenId);
                const correctOpt = q.options.find((o) => o.isCorrect);
                const isRight = Boolean(chosenOpt?.isCorrect);

                return (
                  <div
                    key={q.id}
                    className={`p-3 rounded-xl border ${
                      isRight
                        ? "bg-emerald-500/10 border-emerald-500/30"
                        : "bg-rose-500/10 border-rose-500/30"
                    } space-y-1.5`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--text-primary)]">
                        Q{idx + 1}: {q.question}
                      </span>
                      <span
                        className={`text-[11px] font-bold shrink-0 ${
                          isRight
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {isRight ? "Correct" : `Missed (You picked ${chosenId})`}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      <strong className="text-[var(--text-primary)]">Regulation:</strong>{" "}
                      {q.plainEnglishExplanation}
                    </p>
                    {!isRight && correctOpt && (
                      <div className="p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                        Correct Answer ({correctOpt.id}): {correctOpt.text}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              {!passed && (
                <button
                  onClick={startFreshExam}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Sit Fresh Randomized Exam
                </button>
              )}
              <button
                onClick={() => {
                  setExamStarted(false);
                  setExamCompleted(false);
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs transition-all shadow-md"
              >
                Return to Accreditation Overview
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentFifalicensingModal;
