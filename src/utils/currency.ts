import { getGameStorage } from "./storage";

export type CurrencySymbol = "€" | "$" | "£";

export function getCurrency(): CurrencySymbol {
  if (typeof window !== "undefined") {
    const saved = getGameStorage().getItem("app_currency");
    if (saved === "$" || saved === "£" || saved === "€") {
      return saved as CurrencySymbol;
    }
  }
  return "€";
}

export function setCurrency(c: CurrencySymbol) {
  if (typeof window !== "undefined") {
    getGameStorage().setItem("app_currency", c);
    window.dispatchEvent(new Event("currencyChange"));
  }
}

