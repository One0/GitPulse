import { useRef, useState } from "react";
import { languages, periods, change, type Day } from "../lib/analytics";
import type { Profile } from "../lib/profile";
import "./analytics.css";

const colors = [
  "#ad91ff",
  "#51e4d0",
  "#ff967e",
  "#89b1ff",
  "#ffc56d",
  "#f18dc9",
];
function Languages({ data }: { data: Profile }) {
  const { groups, total } = languages(data.repos);
  const [index, select] = useState(0);
  const chosen = groups[index];
  if (!chosen)
    return (
      <article>
        <h2>Primary languages</h2>
        <p>No language data.</p>
      </article>
    );
  return (
    <article>
      <div className="row">
        <h2>Primary languages</h2>
        <em>REST</em>
      </div>
      <div id="wheel">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {groups.map(({ name, share, offset }, i) => (
            <circle
              key={name}
              cx="60"
              cy="60"
              r="52"
              pathLength="100"
              stroke={colors[i % colors.length]}
              strokeWidth={index === i ? 15 : 10}
              fill="none"
              strokeDasharray={`${share - (groups.length > 1 ? 0.9 : 0)} 100`}
              strokeDashoffset={-offset}
            />
          ))}
        </svg>
        <div>
          <b>{chosen.share.toFixed(1)}%</b>
          <small>
            {chosen.name} · {chosen.items.length} of {total}
          </small>
        </div>
      </div>
      <div id="langs">
        {groups.map(({ name, items, share }, i) => (
          <button
            key={name}
            aria-pressed={i === index}
            onClick={() => select(i)}
          >
            <i
              className="dot"
              style={{ background: colors[i % colors.length] }}
            />
            <span>{name}</span>
            <small>{items.length}</small>
            <span>{share.toFixed(1)}%</span>
          </button>
        ))}
      </div>
      <p className="note">Choose a language to explore its repositories.</p>
      <h3 aria-live="polite">
        {chosen.name} · {chosen.items.length}
      </h3>
      <div id="links">
        {chosen.items.map((r) => (
          <a key={r.name} href={`https://github.com/${data.login}/${r.name}`}>
            {r.name} ↗
          </a>
        ))}
      </div>
      <p className="note">
        {total} of {data.repos.length} sampled repositories report a language.
        Each counts once, including forks. Unclassified repositories are
        excluded from percentages.
      </p>
    </article>
  );
}

const palette = ["#242a41", "#463676", "#7251c9", "#ad93ff", "#51e4d0"];
const format = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const label = (day: Day) => format.format(new Date(day.date));
function Calendar({ days }: { days: Day[] }) {
  const [width, resize] = useState<13 | 26>(26);
  const [compare, toggle] = useState(true);
  const [selected, select] = useState(181);
  const grid = useRef<HTMLDivElement>(null);
  const { current: c, prior: p } = periods(days, width);
  const week = Math.floor(selected / 7);
  const max = Math.max(...c.weeks, ...(compare ? p.weeks : []), 1);
  const x = (i: number) => ((i + 0.5) * 1000) / width;
  const y = (n: number) => 125 - (112 * n) / max;
  const path =
    c.weeks
      .map((n, i) => {
        if (!i) return `M0 ${y(n)} L${x(i)} ${y(n)}`;
        const mid = (i * 1000) / width;
        return `C${mid} ${y(c.weeks[i - 1])} ${mid} ${y(n)} ${x(i)} ${y(n)}`;
      })
      .join(" ") + ` L1000 ${y(c.weeks[width - 1])}`;
  function focus(i: number) {
    grid.current?.querySelectorAll("button")[i]?.focus();
  }
  const chosen = c.days[selected];
  return (
    <article>
      <div className="row">
        <h2>Contribution pulse</h2>
        <div className="tabs">
          {([13, 26] as const).map((w) => (
            <button
              key={w}
              aria-pressed={width === w}
              onClick={() => {
                resize(w);
                select(w * 7 - 1);
              }}
            >
              {w} weeks
            </button>
          ))}
        </div>
      </div>
      <p>
        <em>GITHUB</em> · UTC · {c.days[0].date} – {c.days.at(-1)?.date}
      </p>
      <div className="stats">
        <div>
          <small>Contributions</small>
          <b>{c.total}</b>
          <span>
            {compare ? change(c.total, p.total, true) : "Total in range"}
          </span>
        </div>
        <div>
          <small>Active days</small>
          <b>
            {c.active} / {width * 7}
          </b>
          <span>{compare ? change(c.active, p.active) : "With activity"}</span>
        </div>
        <div>
          <small>Longest streak</small>
          <b>
            {c.streak} {c.streak === 1 ? "day" : "days"}
          </b>
          <span>{compare ? change(c.streak, p.streak) : "Within range"}</span>
        </div>
      </div>
      <div id="legend">
        <i />
        Current{" "}
        {compare && (
          <span id="week">
            vs {p.days[0].date} – {p.days.at(-1)?.date}
          </span>
        )}
        <label>
          <input
            type="checkbox"
            checked={compare}
            onChange={(e) => toggle(e.target.checked)}
          />
          Previous period
        </label>
      </div>
      <div
        id="chart"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          select(
            Math.min(
              width - 1,
              Math.max(
                0,
                Math.floor((width * (e.clientX - box.left)) / box.width),
              ),
            ) *
              7 +
              6,
          );
        }}
      >
        <svg
          viewBox="0 0 1000 130"
          preserveAspectRatio="none"
          role="img"
          aria-label="Weekly contributions. Use the calendar to inspect each week."
        >
          <defs>
            <linearGradient id="fade" x2="0" y2="1">
              <stop stopColor="#55e8da" stopOpacity=".36" />
              <stop offset="1" stopColor="#926afa" stopOpacity=".03" />
            </linearGradient>
          </defs>
          <path d={path + " V130 H0Z"} fill="url(#fade)" />
          <path
            d={path}
            stroke="#63e8db"
            vectorEffect="non-scaling-stroke"
            strokeWidth="2.5"
            fill="none"
          />
          {compare && (
            <polyline
              points={p.weeks.map((v, i) => x(i) + "," + y(v)).join(" ")}
              fill="none"
              stroke="#bea1ff"
              strokeWidth="1.8"
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        <div
          id="cursor"
          style={{ width: 100 / width + "%", left: (week * 100) / width + "%" }}
        />
      </div>
      <div id="axis" className="row">
        {[0, Math.floor(width / 2) * 7, width * 7 - 1].map((i) => (
          <span key={i}>{label(c.days[i])}</span>
        ))}
      </div>
      <div className="row">
        <h3>Daily activity</h3>
        <div className="key">
          Less{" "}
          {palette.map((color, i) => (
            <i
              key={color}
              title={["0", "1–2", "3–5", "6–9", "10+"][i]}
              style={{ background: color }}
            />
          ))}{" "}
          More
        </div>
      </div>
      <div id="grid" ref={grid}>
        {c.days.map(({ date, count: n }, i) => (
          <button
            key={date}
            style={{
              background:
                palette[n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4],
            }}
            aria-label={date + ", " + n + " contributions"}
            aria-pressed={selected === i}
            tabIndex={selected === i ? 0 : -1}
            onClick={() => select(i)}
            onFocus={() => select(i)}
            onKeyDown={(e) => {
              const step = (
                {
                  ArrowLeft: -7,
                  ArrowRight: 7,
                  ArrowDown: 1,
                  ArrowUp: -1,
                } as Record<string, number>
              )[e.key];
              if (step) {
                e.preventDefault();
                focus(i + step);
              }
            }}
          />
        ))}
      </div>
      <div id="info" aria-live="polite">
        <b>
          {label(chosen)} · {chosen.count}{" "}
          {chosen.count === 1 ? "contribution" : "contributions"}
        </b>{" "}
        / Week of {label(c.days[week * 7])} · {c.weeks[week]}
        {compare && " vs " + p.weeks[week] + " prior"}
      </div>
      {c.total > 0 ? (
        <div id="records">
          <button onClick={() => focus(c.peak)}>
            <em>↗ Peak day</em>
            <b>
              {c.days[c.peak].count}{" "}
              {c.days[c.peak].count === 1 ? "contribution" : "contributions"}
            </b>
            <small>{label(c.days[c.peak])}</small>
          </button>
          <button onClick={() => focus(c.best * 7)}>
            <em>↗ Best week</em>
            <b>
              {c.weeks[c.best]}{" "}
              {c.weeks[c.best] === 1 ? "contribution" : "contributions"}
            </b>
            <small>
              {label(c.days[c.best * 7])} – {label(c.days[c.best * 7 + 6])}
            </small>
          </button>
        </div>
      ) : (
        <p>No contributions in this period.</p>
      )}
      <p className="note">
        Columns run Monday to Sunday. Use arrow keys to explore days or choose a
        record to locate it.
      </p>
    </article>
  );
}
export function Analytics({ data }: { data: Profile }) {
  return (
    <div className="analytics">
      {data.calendar?.length === 364 ? (
        <Calendar days={data.calendar} />
      ) : (
        <article>
          <h2>Activity unavailable</h2>
          <p>
            This snapshot has no complete contribution calendar. Explore public
            repositories below.
          </p>
          <a href={"https://github.com/" + data.login}>
            View profile on GitHub ↗
          </a>
          {data.repos.length > 0 && (
            <>
              <h3>Recently updated</h3>
              {data.repos.slice(0, 5).map((repo) => (
                <div className="row recent" key={repo.name}>
                  <a
                    href={"https://github.com/" + data.login + "/" + repo.name}
                  >
                    {repo.name} ↗
                  </a>
                  <small>{repo.language ?? "—"}</small>
                </div>
              ))}
            </>
          )}
        </article>
      )}
      <Languages data={data} />
    </div>
  );
}
