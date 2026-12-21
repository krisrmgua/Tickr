import { change, changePercent, signedChange, statusPrice, type Quote } from "./quote";
import {
  rotateIntervalLabel,
  scrollDirectionTitle,
  scrollSpeedLabel,
  type Prefs,
} from "./prefs";

export type Direction = "up" | "down" | "flat";

export interface BarEntry {
  symbol: string;
  priceText: string;
  direction: Direction;
}

export function directionOf(value: number): Direction {
  if (value > 0) return "up";
  if (value < 0) return "down";
  return "flat";
}

/** Symbols shown in the tray right now (all, rotating one/pair, or scroll). */
export function barSymbols(symbols: string[], prefs: Prefs, rotateIndex: number): string[] {
  if (prefs.scrollTickers || symbols.length === 0) return symbols;
  if (prefs.stackTwoTickers) {
    if (prefs.rotateOneAtATime && symbols.length >= 3) {
      const i = rotateIndex % symbols.length;
      return i + 1 < symbols.length ? [symbols[i], symbols[i + 1]] : [symbols[i]];
    }
    return symbols;
  }
  if (!prefs.rotateOneAtATime) return symbols;
  return [symbols[rotateIndex % symbols.length]];
}

/**
 * How far the rotate index moves per tick, or null when rotation is idle.
 * Stack+rotate pages one pair and needs 3+ symbols; plain rotate needs 2+.
 */
export function rotateStep(prefs: Prefs, count: number): number | null {
  if (!prefs.rotateOneAtATime || prefs.scrollTickers) return null;
  if (count < (prefs.stackTwoTickers ? 3 : 2)) return null;
  return prefs.stackTwoTickers ? 2 : 1;
}

export function entriesFor(shown: string[], quotes: ReadonlyMap<string, Quote>): BarEntry[] {
  const entries = shown.map((symbol): BarEntry => {
    const q = quotes.get(symbol);
    if (!q) return { symbol, priceText: "—", direction: "flat" };
    return { symbol: q.symbol, priceText: statusPrice(q), direction: directionOf(change(q)) };
  });
  return entries.length ? entries : [{ symbol: "TICKR", priceText: "—", direction: "flat" }];
}

/** Every symbol with price and change; Windows has no tray title, so this is the main readout. */
export function tooltipText(
  symbols: string[],
  quotes: ReadonlyMap<string, Quote>,
  prefs: Prefs,
  lastError: string | null,
): string {
  const lines = symbols.map((s) => {
    const q = quotes.get(s);
    if (!q) return `${s} —`;
    return `${q.symbol} ${statusPrice(q)}  ${signedChange(change(q), changePercent(q))}`;
  });
  if (prefs.scrollTickers) {
    lines.push(
      `Scrolling ${symbols.length} tickers · ${scrollDirectionTitle(prefs.scrollDirection)} · ${scrollSpeedLabel(prefs.scrollSpeedPointsPerSecond)}`,
    );
  } else if (rotateStep(prefs, symbols.length) != null) {
    const every = rotateIntervalLabel(prefs.rotateIntervalSeconds);
    lines.push(
      prefs.stackTwoTickers
        ? `Rotating pairs of ${symbols.length} · every ${every}`
        : `Rotating ${symbols.length} tickers · every ${every}`,
    );
  }
  if (lastError) lines.push(lastError);
  return lines.join("\n");
}
