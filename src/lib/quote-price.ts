// Keep Payload's integer-cent contract. Zero fails the field minimum, so
// invalid edits cannot silently submit a previous price or clear a quote.
export function parseQuote(input: string): number | null {
  const text = input.trim();
  if (!text) return null;
  const match = /^\$?\s*((?:\d{1,3}(?:,\d{3})+|\d+)?)(?:\.(\d{0,2}))?$/.exec(text);
  if (!match) return 0;
  const cents = Number(match[1].replaceAll(",", "") + (match[2] ?? "").padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : 0;
}

export function formatQuote(cents?: number | null) {
  if (cents == null || cents === 0) return "";
  const dollars = Math.trunc(cents / 100).toLocaleString("en-US");
  return "$" + dollars + "." + String(cents % 100).padStart(2, "0");
}
