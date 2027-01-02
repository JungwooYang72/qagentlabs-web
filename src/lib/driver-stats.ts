import "server-only";

const fields = ["total","today","days7","days28","active","pending","suspended","expired","consent","asOf"] as const;
type Totals = Record<typeof fields[number], number>;
type Stats = { status: 200; totals: Totals } | { status: 401 | 403 | 503 };

export function readStats(value: unknown): Stats {
  const unavailable = { status: 503 } as const;
  if (!value || typeof value !== "object") return unavailable;
  const row = value as Record<string, unknown>;
  if (row.status === 401 || row.status === 403) return { status: row.status };
  if (row.status !== 200) return unavailable;
  const totals = {} as Totals;
  for (const name of fields) {
    const n = row[name];
    if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 0) return unavailable;
    totals[name] = n;
  }
  const { total, today, days7, days28, active, pending, suspended, expired, consent, asOf } = totals;
  if (active < 1 || active + pending + suspended + expired + consent !== total ||
      today > days7 || days7 > days28 || days28 > total || !Number.isFinite(new Date(asOf).getTime()) || !asOf) return unavailable;
  return { status: 200, totals };
}
