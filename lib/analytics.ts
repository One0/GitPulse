import type { Repo } from "./profile";
export interface Day {
  date: string;
  count: number;
}
const day = 86400000;
export function windowUTC(now: Date) {
  const end =
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) -
    ((now.getUTCDay() + 6) % 7) * day;
  return {
    from: new Date(end - 364 * day).toISOString(),
    to: new Date(end - 1000).toISOString(),
  };
}
// GitHub groups weeks from Sunday. Only accept the exact Monday–Sunday window.
export function calendar(input: unknown, from: string): Day[] | null {
  if (!Array.isArray(input) || input.length > 54) return null;
  const counts = new Map<string, number>();
  for (const week of input) {
    if (
      !Array.isArray(week?.contributionDays) ||
      week.contributionDays.length > 7
    )
      return null;
    for (const d of week.contributionDays) {
      if (
        typeof d?.date !== "string" ||
        counts.has(d.date) ||
        !Number.isInteger(d.contributionCount) ||
        d.contributionCount < 0 ||
        d.contributionCount > 2147483647
      )
        return null;
      counts.set(d.date, d.contributionCount);
    }
  }
  const days: Day[] = [];
  for (let i = 0; i < 364; i++) {
    const date = new Date(Date.parse(from) + i * day)
      .toISOString()
      .slice(0, 10);
    const count = counts.get(date);
    if (count === undefined) return null;
    days.push({ date, count });
  }
  return days;
}
export function summarize(days: Day[]) {
  let total = 0,
    active = 0,
    run = 0,
    streak = 0,
    peak = 0;
  const weeks: number[] = [];
  days.forEach(({ count }, i) => {
    total += count;
    if (count) {
      active++;
      run++;
    } else run = 0;
    streak = Math.max(streak, run);
    if (count > days[peak].count) peak = i;
    if (i % 7 === 0) weeks.push(0);
    weeks[weeks.length - 1] += count;
  });
  return {
    days,
    weeks,
    total,
    active,
    streak,
    peak,
    best: weeks.indexOf(Math.max(...weeks)),
  };
}
export function periods(days: Day[], width: 13 | 26) {
  const n = width * 7;
  return {
    current: summarize(days.slice(-n)),
    prior: summarize(days.slice(-2 * n, -n)),
  };
}
export function change(value: number, previous: number, percent = false) {
  if (percent && !previous) return value ? "No baseline" : "0%";
  const delta = percent
    ? Math.round(((value - previous) * 100) / previous)
    : value - previous;
  return (
    (delta > 0 ? "+" : "") +
    delta +
    (percent ? "%" : Math.abs(delta) === 1 ? " day" : " days")
  );
}
export function languages(repos: Repo[]) {
  const map = new Map<string, Repo[]>();
  let total = 0;
  for (const repo of repos) {
    const name = repo.language?.trim();
    if (!name) continue;
    total++;
    const group = map.get(name) ?? [];
    group.push(repo);
    map.set(name, group);
  }
  let offset = 0;
  const groups = [...map]
    .sort(([a, x], [b, y]) => y.length - x.length || a.localeCompare(b, "en"))
    .map(([name, items]) => {
      const share = (items.length * 100) / total;
      const group = { name, items, share, offset };
      offset += share;
      return group;
    });
  return { total, groups };
}
