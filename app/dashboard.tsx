import { useEffect, useState } from "react";
import { calendar, profiles } from "../lib/demo";
import { Health } from "./health";
export function Wave() {
  return (
    <svg aria-hidden="true" viewBox="0 0 760 280" preserveAspectRatio="none">
      <defs>
        <linearGradient id="wave">
          <stop stopColor="#956aff" stopOpacity="0" />
          <stop offset=".35" stopColor="#996aff" />
          <stop offset=".65" stopColor="#8aabff" />
          <stop offset="1" stopColor="#35ffcc" />
        </linearGradient>
      </defs>
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${165 + i} C170 ${280 - i * 4} 245 ${-160 + i * 6} 436 ${125 + i * 2} S650 ${-88 + i * 6} 810 ${72 + i * 2}`}
          stroke="url(#wave)"
          fill="none"
          opacity={i % 10 ? 0.56 : 1}
        />
      ))}
    </svg>
  );
}
function Counter({ n }: { n: number }) {
  const ref = useCounter(n);
  return <b ref={ref}>{n}</b>;
}
import { useRef } from "react";
function useCounter(n: number) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = 0;
    function step(t: number) {
      const progress = Math.min(1, Math.max(0, (t - start) / 550));
      if (ref.current)
        ref.current.textContent = String(
          Math.round(n * (1 - (1 - progress) ** 3)),
        );
      if (progress < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [n]);
  return ref;
}
function Activity({ streak }: { streak: number }) {
  const [weeks, set] = useState(26);
  const days = calendar(streak, weeks);
  const [index, pick] = useState(days.length - 1);
  return (
    <article>
      <div className="row">
        <h2>Activity</h2>
        <select
          aria-label="Period"
          value={weeks}
          onChange={(e) => {
            set(+e.target.value);
            pick(+e.target.value * 7 - 1);
          }}
        >
          <option value="26">26 weeks</option>
          <option value="12">12 weeks</option>
        </select>
      </div>
      <p>
        {days.reduce((a, b) => a + b.value, 0)} contributions · ending Dec 20
      </p>
      <div
        className="heat"
        style={{ gridTemplateColumns: "repeat(" + weeks + ",1fr)" }}
      >
        {days.map(({ date, value }, i) => (
          <button
            key={date}
            title={date + " · " + value}
            aria-label={date + " · " + value + " contributions"}
            aria-pressed={index === i}
            tabIndex={index === i ? 0 : -1}
            onClick={() => pick(i)}
            onFocus={() => pick(i)}
            onKeyDown={(e) => {
              const moves: Record<string, number> = {
                ArrowLeft: -7,
                ArrowRight: 7,
                ArrowDown: 1,
                ArrowUp: -1,
                Home: -i,
                End: days.length - i - 1,
              };
              if (Object.hasOwn(moves, e.key)) {
                e.preventDefault();
                const next = i + moves[e.key];
                const el = e.currentTarget.parentElement?.children[next] as
                  HTMLElement | undefined;
                el?.focus();
              }
            }}
            style={{
              background:
                "color-mix(in srgb,var(--b) " +
                (value ? 18 + value * 9 : 0) +
                "%,var(--line))",
            }}
          />
        ))}
      </div>
      <small aria-live="polite">
        {days[index].date} · {days[index].value} contributions
      </small>
    </article>
  );
}
export function Dashboard({
  profile,
  open,
}: {
  profile: keyof typeof profiles;
  open: () => void;
}) {
  const d = profiles[profile],
    colors = ["var(--a)", "var(--b)", "#e99c52", "#85879b"];
  return (
    <div className="aurora">
      <section className="hero">
        <Wave />
        <em>LEVEL {d.level}</em>
        <h1 tabIndex={-1}>{profile}</h1>
        <h2>{d.role}</h2>
        <p>{d.languages.join(" · ")}</p>
        <button className="primary" onClick={open}>
          Customize card ↗
        </button>
      </section>
      <div className="metrics">
        {[
          "Repositories",
          "Stars received",
          "Pull requests",
          "Current streak",
        ].map((name, i) => (
          <article key={name}>
            <small>{name}</small>
            <div>
              <Counter n={[d.count, d.stars, d.prs, d.streak][i]} />
              {i === 3 ? " days" : ""}
            </div>
            <svg aria-hidden="true" viewBox="0 0 96 40">
              {Array.from({ length: 19 }, (_, j) => {
                const h = 5 + ((j * 37 + i * 51 + j * j) % 33);
                return (
                  <rect
                    key={j}
                    x={j * 5}
                    y={40 - h}
                    width="3"
                    height={h}
                    fill={colors[i % 2]}
                    opacity={0.28 + j * 0.037}
                  />
                );
              })}
            </svg>
          </article>
        ))}
      </div>
      <Health data={d} />
      <div className="breakdown">
        <Activity streak={d.streak} />
        <article>
          <h2>Language DNA</h2>
          <div className="strip">
            {d.shares.map((n, i) => (
              <span key={i} style={{ width: n + "%", background: colors[i] }} />
            ))}
          </div>
          {[...d.languages, "Other"].map((l, i) => (
            <p key={l} className="row">
              <span>
                <span style={{ color: colors[i] }}>● </span>
                {l}
              </span>
              {d.shares[i]}%
            </p>
          ))}
        </article>
      </div>
      <article className="badges">
        <h2>Achievements</h2>
        {[
          ["✦ Polyglot", "Use five languages across public repositories."],
          ["✧ Star Collector", "Collect 50 stars."],
          ["ϟ On Fire", "Contribute for seven days in a row."],
        ].map(([name, tip]) => (
          <details key={name}>
            <summary>{name}</summary>
            <p>{tip}</p>
          </details>
        ))}
      </article>
    </div>
  );
}
