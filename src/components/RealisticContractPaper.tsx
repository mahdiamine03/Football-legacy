import React, { useRef, useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ClubLogo } from "./ClubLogo";
import {
  CheckCircle2,
  PenTool,
  RotateCcw,
  Sparkles,
  Stamp,
  X,
} from "lucide-react";
import {
  formatSalaryYearly,
  formatSalaryMonthly,
  formatSalaryWeekly,
  formatBonus,
  formatReleaseClause,
  formatTransferFee,
} from "../utils/contractFormatter";

export interface RealisticContractPaperProps {
  clubName: string;
  clubLeague?: string;
  playerName: string;
  playerPosition?: string;
  contractLengthYears: number;
  roleAtClub: string;
  /** Weekly wage in thousands (e.g. 65 => €65k/wk) */
  weeklyWage: number;
  yearlyWage?: string;
  /** Signing-on fee in thousands (e.g. 195 => €195k) */
  signingOnFee: number;
  /** Release clause in millions (e.g. 85 => €85M) */
  releaseClause?: number | null;
  /** Transfer fee in millions (0 for free/extension/loan) */
  transferFee?: number;
  /** Performance bonuses in thousands */
  appearanceBonus?: number;
  goalBonus?: number;
  assistBonus?: number;
  cleanSheetBonus?: number;
  trophyBonus?: number;
  uclBonus?: number;
  ballonDorBonus?: number;
  imageRightsPct?: number;
  sellOnPct?: number;
  agentCommissionPct?: number;
  agentName?: string;
  contractType?: "TRANSFER" | "EXTENSION" | "LOAN" | "FREE_TRANSFER";
  effectiveDate?: string;
  seasonYear?: number;
  isSigned?: boolean;
  savedSignature?: string | null;
  /** Controlled signature data URL (takes precedence if defined) */
  signatureDataUrl?: string | null;
  onSignatureChange?: (signatureDataUrl: string | null) => void;
  onSign?: (signatureDataUrl: string) => void;
  interactive?: boolean;
  /** Kept for backwards compatibility; renders executive folio desk frame */
  showHandsAndDesk?: boolean;
  managerName?: string;
}

const INK_SWATCHES = [
  { id: "navy", label: "Executive Navy", color: "#0f2966" },
  { id: "black", label: "Archival Black", color: "#141418" },
  { id: "royal", label: "Fountain Blue", color: "#1d4ed8" },
] as const;

const NIB_SIZES = [
  { id: "fine", label: "Fine", width: 2.2 },
  { id: "medium", label: "Medium", width: 3.4 },
  { id: "broad", label: "Broad", width: 4.8 },
] as const;

/**
 * Generates a realistic, high-DPI calligraphic signature PNG data URL on an offscreen canvas.
 * Works reliably everywhere without needing a mounted DOM canvas element.
 */
export function generateCalligraphicSignatureDataUrl(
  signerName: string,
  inkColor: string = "#0f2966",
): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 560;
  canvas.height = 180;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cleanName = (signerName || "Player Signature").trim();
  const fontSize = cleanName.length > 20 ? 44 : cleanName.length > 14 ? 54 : 62;

  ctx.save();
  ctx.translate(280, 96);
  ctx.rotate(-0.045);

  ctx.font = `italic 500 ${fontSize}px "Brush Script MT", "Segoe Script", "Snell Roundhand", "Apple Chancery", Georgia, cursive`;
  ctx.fillStyle = inkColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(cleanName, 0, 0);

  // Subtle fountain-pen flourish underline with variable taper
  const textWidth = Math.min(430, Math.max(150, ctx.measureText(cleanName).width * 0.92));
  const half = textWidth / 2;

  ctx.beginPath();
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.moveTo(-half, 28);
  ctx.bezierCurveTo(-half * 0.35, 36, half * 0.25, 19, half, 26);
  ctx.stroke();

  // Secondary quick return stroke
  ctx.beginPath();
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.78;
  ctx.moveTo(half * 0.65, 33);
  ctx.quadraticCurveTo(0, 39, -half * 0.45, 35);
  ctx.stroke();

  ctx.restore();
  return canvas.toDataURL("image/png");
}

function buildReferenceCode(clubName: string, playerName: string, year: number): string {
  const clubCode = (clubName || "FC")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  let hash = 0;
  const seed = `${clubName}|${playerName}|${year}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9000;
  }
  return `FL-${year}-${clubCode}-${String(1000 + Math.abs(hash)).slice(0, 4)}`;
}

export const RealisticContractPaper: React.FC<RealisticContractPaperProps> = ({
  clubName,
  clubLeague,
  playerName,
  playerPosition = "ST",
  contractLengthYears,
  roleAtClub,
  weeklyWage,
  yearlyWage,
  signingOnFee,
  releaseClause,
  transferFee,
  appearanceBonus,
  goalBonus,
  assistBonus,
  cleanSheetBonus,
  trophyBonus,
  uclBonus,
  ballonDorBonus,
  imageRightsPct,
  sellOnPct,
  agentCommissionPct,
  agentName,
  contractType,
  effectiveDate,
  seasonYear,
  isSigned = false,
  savedSignature,
  signatureDataUrl,
  onSignatureChange,
  onSign,
  interactive = true,
  showHandsAndDesk = true,
  managerName = "Director of Football",
}) => {
  const isControlled = signatureDataUrl !== undefined;
  const [internalSigUrl, setInternalSigUrl] = useState<string | null>(
    savedSignature || null,
  );
  const [signedState, setSignedState] = useState<boolean>(isSigned);
  const [showSignModal, setShowSignModal] = useState<boolean>(false);
  const [inkColor, setInkColor] = useState<string>(INK_SWATCHES[0].color);
  const [nibWidth, setNibWidth] = useState<number>(NIB_SIZES[1].width);
  const [hasDrawnStrokes, setHasDrawnStrokes] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const activeSigUrl = isControlled ? signatureDataUrl : internalSigUrl;

  // Keep signedState synced with parent prop
  useEffect(() => {
    setSignedState(isSigned);
  }, [isSigned]);

  // Sync uncontrolled internal signature when savedSignature updates
  useEffect(() => {
    if (!isControlled && savedSignature && !internalSigUrl) {
      setInternalSigUrl(savedSignature);
    }
  }, [isControlled, savedSignature, internalSigUrl]);

  const commitSignatureUrl = useCallback(
    (url: string | null) => {
      if (!isControlled) {
        setInternalSigUrl(url);
      }
      if (onSignatureChange) {
        onSignatureChange(url);
      }
    },
    [isControlled, onSignatureChange],
  );

  // Normalize wage/bonus values cleanly (every caller passes €k, guard against NaN)
  const safeWeeklyWageK = Number.isFinite(weeklyWage) ? Math.max(0, weeklyWage) : 0;
  const safeSigningBonusK = Number.isFinite(signingOnFee) ? Math.max(0, signingOnFee) : 0;
  const safeYears = Math.max(1, Math.round(contractLengthYears || 1));
  const resolvedYear = seasonYear || new Date().getFullYear();
  const formattedYearly = yearlyWage || formatSalaryYearly(safeWeeklyWageK);
  const formattedMonthly = formatSalaryMonthly(safeWeeklyWageK);
  const formattedWeekly = formatSalaryWeekly(safeWeeklyWageK);
  const formattedSigningBonus = formatBonus(safeSigningBonusK);
  const formattedReleaseClause = formatReleaseClause(releaseClause);
  const totalGuaranteedK = Math.round(safeWeeklyWageK * 52 * safeYears + safeSigningBonusK);
  const refCode = buildReferenceCode(clubName, playerName, resolvedYear);

  const agreementLabel =
    contractType === "EXTENSION"
      ? "Contract Renewal & Extension Agreement"
      : contractType === "LOAN"
        ? "Temporary Loan Registration Agreement"
        : contractType === "FREE_TRANSFER"
          ? "Bosman Free-Agent Employment Agreement"
          : "Standard Professional Playing Contract";

  // Accurate coordinate mapping accounting for CSS responsive scaling
  const getCanvasCoordinates = (
    e: React.PointerEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement,
  ) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasCoordinates(e, canvas);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    ctx.strokeStyle = inkColor;
    ctx.fillStyle = inkColor;
    ctx.lineWidth = nibWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Draw an immediate ink dot so single taps/dots register cleanly
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, nibWidth * 0.45, 0, Math.PI * 2);
    ctx.fill();
    setHasDrawnStrokes(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx || !lastPointRef.current) return;

    const pt = getCanvasCoordinates(e, canvas);
    const prev = lastPointRef.current;
    const midX = (prev.x + pt.x) / 2;
    const midY = (prev.y + pt.y) / 2;

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = nibWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
    setHasDrawnStrokes(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const clearDrawingCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawnStrokes(false);
  };

  const handleAutoSignInPad = () => {
    const canvas = canvasRef.current;
    const generated = generateCalligraphicSignatureDataUrl(playerName, inkColor);
    if (!generated) return;

    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setHasDrawnStrokes(true);
        };
        img.src = generated;
      }
    }
  };

  const handleInstantCursiveSign = () => {
    const generated = generateCalligraphicSignatureDataUrl(playerName, inkColor);
    if (!generated) return;
    commitSignatureUrl(generated);
    setSignedState(true);
    if (onSign) onSign(generated);
  };

  const handleApplyDrawnSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawnStrokes) return;
    const dataUrl = canvas.toDataURL("image/png");
    commitSignatureUrl(dataUrl);
    setSignedState(true);
    setShowSignModal(false);
    if (onSign) onSign(dataUrl);
  };

  const handleUseSavedSignature = () => {
    const sig = activeSigUrl || savedSignature;
    if (!sig) return;
    commitSignatureUrl(sig);
    setSignedState(true);
    if (onSign) onSign(sig);
  };

  const handleClearAppliedSignature = () => {
    commitSignatureUrl(null);
    setSignedState(false);
  };

  // Pre-seed drawing modal with existing signature if re-opening to inspect/edit
  useEffect(() => {
    if (!showSignModal) return;
    setHasDrawnStrokes(false);
  }, [showSignModal]);

  const bonusEntries: Array<{ label: string; value: string }> = [];
  if (appearanceBonus && appearanceBonus > 0) {
    bonusEntries.push({
      label: "Appearance Fee",
      value: `${formatBonus(appearanceBonus)} / match`,
    });
  }
  if (goalBonus && goalBonus > 0) {
    bonusEntries.push({
      label: "Goal Bonus",
      value: `${formatBonus(goalBonus)} / goal`,
    });
  }
  if (assistBonus && assistBonus > 0) {
    bonusEntries.push({
      label: "Assist Bonus",
      value: `${formatBonus(assistBonus)} / assist`,
    });
  }
  if (cleanSheetBonus && cleanSheetBonus > 0) {
    bonusEntries.push({
      label: "Clean Sheet Bonus",
      value: `${formatBonus(cleanSheetBonus)} / shutout`,
    });
  }
  if (trophyBonus && trophyBonus > 0) {
    bonusEntries.push({
      label: "Domestic Trophy",
      value: formatBonus(trophyBonus),
    });
  }
  if (uclBonus && uclBonus > 0) {
    bonusEntries.push({
      label: "Continental Cup",
      value: formatBonus(uclBonus),
    });
  }
  if (ballonDorBonus && ballonDorBonus > 0) {
    bonusEntries.push({
      label: "Ballon d'Or Award",
      value: formatBonus(ballonDorBonus),
    });
  }
  if (imageRightsPct !== undefined && imageRightsPct > 0) {
    bonusEntries.push({
      label: "Player Image Rights",
      value: `${imageRightsPct}% retained`,
    });
  }
  if (sellOnPct !== undefined && sellOnPct > 0) {
    bonusEntries.push({
      label: "Future Sell-On Share",
      value: `${sellOnPct}%`,
    });
  }
  if (agentCommissionPct !== undefined && agentCommissionPct > 0) {
    bonusEntries.push({
      label: agentName ? `Representative (${agentName})` : "Agent Commission",
      value: `${agentCommissionPct}%`,
    });
  }

  return (
    <div
      className={
        showHandsAndDesk
          ? "w-full p-2 sm:p-4 bg-[var(--bg-tertiary)] border border-[var(--border-color)]"
          : "w-full"
      }
      style={{ borderRadius: "var(--card-radius, 8px)" }}
    >
      {/* Official Archival Contract Sheet (consistent high-contrast executive document) */}
      <div
        className="relative w-full bg-[#faf7f0] text-[#18181b] border border-[#cfc6b4] shadow-xl overflow-hidden"
        style={{ borderRadius: "calc(var(--card-radius, 8px) * 0.65)" }}
      >
        {/* Subtle top accent bar matching active theme */}
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: "var(--theme-accent, #1e3a8a)" }}
        />

        {/* Inner Double Legal Frame */}
        <div className="p-4 sm:p-7">
          <div className="border border-[#d8d0be] p-4 sm:p-6 relative">
            {/* Document Masthead */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-[#18181b]">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-14 h-14 bg-white border border-[#d6cebc] flex items-center justify-center p-1.5 shrink-0 shadow-xs">
                  <ClubLogo
                    clubName={clubName}
                    year={resolvedYear}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#57534e] font-bold">
                    Official Football Employment Deed
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-[#111827] leading-tight mt-0.5 truncate">
                    {clubName}
                  </h3>
                  <div className="text-xs text-[#44403c] font-medium mt-0.5">
                    {agreementLabel}
                    {clubLeague ? ` · ${clubLeague}` : ""}
                  </div>
                </div>
              </div>

              <div className="sm:text-right font-mono text-[11px] text-[#57534e] shrink-0 space-y-0.5 tabular-nums">
                <div className="font-bold text-[#18181b]">REF: {refCode}</div>
                <div>{effectiveDate || `Season ${resolvedYear}/${String((resolvedYear + 1) % 100).padStart(2, "0")}`}</div>
                <div
                  className={`font-bold uppercase tracking-wider ${
                    signedState ? "text-[#15803d]" : "text-[#92400e]"
                  }`}
                >
                  {signedState ? "STATUS: EXECUTED & FILED" : "STATUS: AWAITING SIGNATURE"}
                </div>
              </div>
            </div>

            {/* Article I: Parties & Engagement */}
            <div className="mt-5 pb-4 border-b border-[#e2dac8]">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#57534e] font-bold mb-2">
                Article I · Parties & Playing Registration
              </div>
              <p className="text-xs sm:text-[13px] font-serif leading-relaxed text-[#292524]">
                This binding professional agreement is entered into between{" "}
                <strong className="text-[#111827]">{clubName}</strong> (the &ldquo;Club&rdquo;) and{" "}
                <strong className="text-[#111827]">{playerName}</strong> (the &ldquo;Player&rdquo;,
                registered position <strong>{playerPosition}</strong>). The Player is hereby engaged
                for a fixed term of{" "}
                <strong className="text-[#111827]">
                  {safeYears} {safeYears === 1 ? "Season" : "Seasons"}
                </strong>{" "}
                with agreed squad designation as{" "}
                <strong className="text-[#111827]">{roleAtClub}</strong>, subject to league and FIFA
                registration regulations.
              </p>
            </div>

            {/* Article II: Core Financial Schedule */}
            <div className="mt-5 pb-5 border-b border-[#e2dac8]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#57534e] font-bold">
                  Article II · Guaranteed Financial Schedule
                </span>
                <span className="text-[11px] font-mono font-bold text-[#18181b] tabular-nums">
                  Total Package: {formatBonus(totalGuaranteedK)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums">
                <div className="p-3 bg-[#f3eee2] border border-[#dcd3c0]">
                  <div className="text-[10px] uppercase tracking-wider text-[#57534e]">
                    Weekly Wage
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#111827] mt-0.5">
                    {formattedWeekly}
                  </div>
                  <div className="text-[10px] text-[#57534e] mt-0.5">{formattedMonthly}</div>
                </div>

                <div className="p-3 bg-[#f3eee2] border border-[#dcd3c0]">
                  <div className="text-[10px] uppercase tracking-wider text-[#57534e]">
                    Annual Gross
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#15803d] mt-0.5">
                    {formattedYearly}
                  </div>
                  <div className="text-[10px] text-[#57534e] mt-0.5">
                    {safeYears}-Year Term
                  </div>
                </div>

                <div className="p-3 bg-[#f3eee2] border border-[#dcd3c0]">
                  <div className="text-[10px] uppercase tracking-wider text-[#57534e]">
                    Signing Bonus
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#111827] mt-0.5">
                    {formattedSigningBonus}
                  </div>
                  <div className="text-[10px] text-[#57534e] mt-0.5">Payable on Filing</div>
                </div>

                <div className="p-3 bg-[#f3eee2] border border-[#dcd3c0]">
                  <div className="text-[10px] uppercase tracking-wider text-[#57534e]">
                    Release Clause
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#111827] mt-0.5">
                    {formattedReleaseClause}
                  </div>
                  <div className="text-[10px] text-[#57534e] mt-0.5">
                    {transferFee !== undefined && transferFee > 0
                      ? `Fee: ${formatTransferFee(transferFee)}`
                      : "Buyout Protection"}
                  </div>
                </div>
              </div>
            </div>

            {/* Article III: Performance Clauses & Commercial Rights */}
            {bonusEntries.length > 0 && (
              <div className="mt-5 pb-5 border-b border-[#e2dac8]">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#57534e] font-bold mb-2.5">
                  Article III · Performance Incentives & Commercial Clauses
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2 text-xs">
                  {bonusEntries.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-2 py-1 border-b border-dotted border-[#d6cebc]"
                    >
                      <span className="text-[#44403c]">{item.label}</span>
                      <span className="font-mono font-bold text-[#111827] tabular-nums shrink-0">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Article IV: Execution & Signatures */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-end relative">
              {/* Left Column: Player Signature */}
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#57534e] font-bold mb-2">
                  Signature of the Footballer
                </div>

                <div className="h-24 bg-[#fdfbf6] border border-dashed border-[#b8ae99] flex items-center justify-center relative px-3 overflow-hidden">
                  {activeSigUrl ? (
                    <img
                      src={activeSigUrl}
                      alt={`${playerName} signature`}
                      className="max-h-20 max-w-full object-contain select-none"
                    />
                  ) : (
                    <span className="text-xs font-serif italic text-[#78716c]">
                      {interactive
                        ? "Sign below via hand-drawn ink or cursive signature"
                        : "Signature pending"}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-[#44403c]">
                  <span className="font-bold text-[#111827]">{playerName}</span>
                  <span>{playerPosition}</span>
                </div>

                {/* Interactive Signing Controls */}
                {interactive && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSignModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#18181b] text-white hover:bg-[#27272a] transition-colors cursor-pointer whitespace-nowrap"
                      style={{ borderRadius: "var(--btn-radius, 6px)" }}
                    >
                      <PenTool className="w-3.5 h-3.5" />
                      {activeSigUrl ? "Redraw Signature" : "Draw Signature"}
                    </button>

                    <button
                      type="button"
                      onClick={handleInstantCursiveSign}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#ede7d9] text-[#18181b] border border-[#c8bea8] hover:bg-[#e5ddc9] transition-colors cursor-pointer whitespace-nowrap"
                      style={{ borderRadius: "var(--btn-radius, 6px)" }}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#0f2966]" />
                      Auto-Sign Cursive
                    </button>

                    {!signedState && (activeSigUrl || savedSignature) && (
                      <button
                        type="button"
                        onClick={handleUseSavedSignature}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#15803d] text-white hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
                        style={{ borderRadius: "var(--btn-radius, 6px)" }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Confirm & Seal
                      </button>
                    )}

                    {activeSigUrl && (
                      <button
                        type="button"
                        onClick={handleClearAppliedSignature}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#57534e] hover:text-[#b91c1c] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Clear
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Club Counter-Signature & Official Registration Seal */}
              <div className="relative">
                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#57534e] font-bold mb-2">
                  Authorized for &amp; on Behalf of {clubName}
                </div>

                <div className="h-24 bg-[#fdfbf6] border border-[#e2dac8] flex items-center justify-between px-4 relative overflow-hidden">
                  <div
                    className="text-2xl sm:text-3xl text-[#1e3a8a] select-none -rotate-2 truncate pr-2"
                    style={{
                      fontFamily:
                        '"Brush Script MT", "Segoe Script", "Snell Roundhand", Georgia, cursive',
                    }}
                  >
                    {managerName}
                  </div>

                  {/* Official Embossed Seal Stamp when executed */}
                  {signedState && (
                    <div
                      className="shrink-0 w-16 h-16 rounded-full border-2 border-[#15803d] text-[#15803d] flex flex-col items-center justify-center text-center -rotate-12 bg-[#f0fdf4]/85 shadow-xs select-none"
                      aria-label="Officially Registered"
                    >
                      <Stamp className="w-3.5 h-3.5 mb-0.5" />
                      <span className="text-[7px] font-mono font-black uppercase tracking-widest leading-tight">
                        OFFICIAL
                      </span>
                      <span className="text-[6px] font-mono font-bold uppercase tracking-wider leading-tight">
                        REGISTERED
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-[#44403c]">
                  <span className="font-bold text-[#111827]">{managerName}</span>
                  <span>Club Executive</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Hand-Drawn Signature Pad Modal */}
      {showSignModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowSignModal(false)}
          >
          <div
            className="w-full max-w-xl bg-[#faf7f0] text-[#18181b] border border-[#cfc6b4] shadow-2xl overflow-hidden"
            style={{ borderRadius: "var(--card-radius, 10px)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 bg-[#f3eee2] border-b border-[#d8d0be] flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#57534e] font-bold">
                  Executive Signing Pad
                </div>
                <h4 className="text-base font-bold text-[#111827]">
                  Sign Contract for {clubName}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowSignModal(false)}
                aria-label="Close signing pad"
                className="p-2 text-[#57534e] hover:text-[#111827] border border-[#d6cebc] bg-white cursor-pointer"
                style={{ borderRadius: "var(--btn-radius, 6px)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pen Controls */}
            <div className="px-5 py-3 bg-[#f8f4ea] border-b border-[#e2dac8] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#57534e] font-bold">
                  Ink:
                </span>
                {INK_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setInkColor(swatch.color)}
                    title={swatch.label}
                    className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                      inkColor === swatch.color
                        ? "ring-2 ring-offset-2 ring-[#18181b] scale-105"
                        : "opacity-75 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: swatch.color }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#57534e] font-bold mr-1">
                  Nib:
                </span>
                {NIB_SIZES.map((nib) => (
                  <button
                    key={nib.id}
                    type="button"
                    onClick={() => setNibWidth(nib.width)}
                    className={`px-2.5 py-1 text-[11px] font-semibold border cursor-pointer transition-colors ${
                      nibWidth === nib.width
                        ? "bg-[#18181b] text-white border-[#18181b]"
                        : "bg-white text-[#44403c] border-[#d6cebc] hover:border-[#78716c]"
                    }`}
                    style={{ borderRadius: "var(--btn-radius, 5px)" }}
                  >
                    {nib.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Drawing Surface */}
            <div className="p-5">
              <div className="relative bg-white border-2 border-[#cfc6b4] overflow-hidden">
                {/* Guide baseline */}
                <div className="pointer-events-none absolute left-6 right-6 bottom-9 border-b border-dashed border-[#d6cebc]" />
                <span className="pointer-events-none absolute left-6 bottom-3 text-[10px] font-mono uppercase tracking-widest text-[#a8a29e]">
                  X · {playerName}
                </span>

                <canvas
                  ref={canvasRef}
                  width={560}
                  height={180}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-full h-[180px] touch-none cursor-crosshair block relative z-10"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearDrawingCanvas}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#cfc6b4] bg-white text-[#44403c] hover:text-[#111827] cursor-pointer"
                    style={{ borderRadius: "var(--btn-radius, 6px)" }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleAutoSignInPad}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#cfc6b4] bg-[#f3eee2] text-[#111827] hover:bg-[#e7dfd0] cursor-pointer"
                    style={{ borderRadius: "var(--btn-radius, 6px)" }}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#0f2966]" />
                    Write Cursive
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!hasDrawnStrokes}
                  onClick={handleApplyDrawnSignature}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold uppercase tracking-wider bg-[#15803d] hover:bg-[#166534] text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  style={{ borderRadius: "var(--btn-radius, 6px)" }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Apply Signature
                </button>
              </div>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </div>
  );
};
