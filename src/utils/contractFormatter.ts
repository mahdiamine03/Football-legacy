import { getCurrency } from "./currency";

/**
 * Formats a monetary value given in thousands (e.g. 1000k -> 1.0M, 1200k -> 1.2M, 750k -> 750k).
 */
export function formatMoneyK(valInK: number, suffix: string = ""): string {
  const curr = getCurrency();
  const val = valInK || 0;
  if (val === 0) return `${curr}0${suffix}`;

  if (Math.abs(val) >= 1000) {
    const millions = val / 1000;
    const formatted = millions % 1 === 0 ? millions.toFixed(1) : millions.toFixed(2);
    return `${curr}${formatted}M${suffix}`;
  }

  const rounded = Number(val.toFixed(1));
  const text = rounded % 1 === 0 ? Math.round(val).toLocaleString() : val.toFixed(1);
  return `${curr}${text}k${suffix}`;
}

/**
 * Formats a raw monetary value (e.g. 1,000,000 -> 1.0M, 750,000 -> 750k, 500 -> 500).
 */
export function formatMoneyRaw(amount: number, suffix: string = ""): string {
  const curr = getCurrency();
  const val = amount || 0;
  if (val === 0) return `${curr}0${suffix}`;

  if (Math.abs(val) >= 1000000) {
    const millions = val / 1000000;
    const formatted = millions % 1 === 0 ? millions.toFixed(1) : millions.toFixed(2);
    return `${curr}${formatted}M${suffix}`;
  }

  if (Math.abs(val) >= 1000) {
    const thousands = val / 1000;
    const formatted = thousands % 1 === 0 ? Math.round(thousands).toLocaleString() : thousands.toFixed(1);
    return `${curr}${formatted}k${suffix}`;
  }

  return `${curr}${Math.round(val).toLocaleString()}${suffix}`;
}

/**
 * Formats weekly wage with clean era and million scaling (e.g. 1000k/wk -> €1.0M/wk, 65k/wk -> €65k/wk).
 */
export function formatSalaryWeekly(wageInK: number): string {
  const curr = getCurrency();
  const val = wageInK || 0;
  if (val >= 1000) {
    const millions = val / 1000;
    const formatted = millions % 1 === 0 ? millions.toFixed(1) : millions.toFixed(2);
    return `${curr}${formatted}M/wk`;
  }
  return `${curr}${Math.round(val).toLocaleString()}k/wk`;
}

/**
 * Formats monthly wage with clean era and million scaling.
 */
export function formatSalaryMonthly(wageInK: number): string {
  const monthly = Math.round(((wageInK || 0) * 52 / 12) * 1000);
  const curr = getCurrency();
  if (monthly >= 1000000) {
    const millions = monthly / 1000000;
    const formatted = millions % 1 === 0 ? millions.toFixed(1) : millions.toFixed(2);
    return `${curr}${formatted}M/mo`;
  }
  const inK = monthly / 1000;
  const formattedK = inK >= 100 ? Math.round(inK).toLocaleString() : inK.toFixed(1);
  return `${curr}${formattedK}k/mo`;
}

/**
 * Formats yearly wage with clean era and million scaling.
 */
export function formatSalaryYearly(wageInK: number): string {
  const yearly = (wageInK || 0) * 52 * 1000;
  const curr = getCurrency();
  if (yearly >= 1000000) {
    const millions = yearly / 1000000;
    const formatted = millions % 1 === 0 ? millions.toFixed(1) : millions.toFixed(2);
    return `${curr}${formatted}M/yr`;
  }
  if (yearly >= 1000) {
    return `${curr}${Math.round(yearly / 1000).toLocaleString()}k/yr`;
  }
  return `${curr}${yearly.toLocaleString()}/yr`;
}

/**
 * Formats performance/signing bonus given in thousands (e.g. 5k -> €5k, 1000k -> €1.0M).
 */
export function formatBonus(valInK: number, suffix: string = ""): string {
  return formatMoneyK(valInK, suffix);
}

/**
 * Formats release buyout clause in Millions.
 */
export function formatReleaseClause(releaseClauseM: number | null | undefined): string {
  const curr = getCurrency();
  if (releaseClauseM === null || releaseClauseM === undefined || releaseClauseM <= 0) {
    return "None (Uncapped)";
  }
  if (releaseClauseM < 1) {
    const inThousands = Math.max(5, Math.round((releaseClauseM * 1000) / 5) * 5);
    return inThousands >= 1000 ? `${curr}1M` : `${curr}${inThousands.toLocaleString()}K`;
  }
  if (releaseClauseM < 15) {
    const rounded = Number(releaseClauseM.toFixed(1));
    return rounded % 1 === 0 ? `${curr}${rounded.toFixed(0)}M` : `${curr}${rounded.toFixed(1)}M`;
  }
  return `${curr}${Math.round(releaseClauseM).toLocaleString()}M`;
}

export function formatContractBreakdown(wageInK: number) {
  const yearly = formatSalaryYearly(wageInK);
  const monthly = formatSalaryMonthly(wageInK);
  const weekly = formatSalaryWeekly(wageInK);
  return {
    yearly,
    monthly,
    weekly,
    fullString: `${yearly} (${monthly} • ${weekly})`,
  };
}

/**
 * Formats a transfer fee stored in millions (e.g. 0.035 -> €35K, 0.15 -> €150K, 1.25 -> €1.25M, 85 -> €85M).
 */
export function formatTransferFee(
  feeInMillions: number | null | undefined,
  freeLabel: string = "Free Transfer"
): string {
  const curr = getCurrency();
  const val = Number(feeInMillions || 0);
  if (val <= 0) return freeLabel;

  if (val < 1) {
    const inThousands = Math.max(5, Math.round((val * 1000) / 5) * 5);
    if (inThousands >= 1000) return `${curr}1.0M`;
    return `${curr}${inThousands.toLocaleString()}K`;
  }

  if (val < 15) {
    const rounded = Number(val.toFixed(2));
    if (rounded % 1 === 0) return `${curr}${rounded.toFixed(0)}M`;
    if ((rounded * 10) % 1 === 0) return `${curr}${rounded.toFixed(1)}M`;
    return `${curr}${rounded.toFixed(2)}M`;
  }

  return `${curr}${Math.round(val).toLocaleString()}M`;
}


