import { useState, useRef } from "react";
import type { Demo } from "../lib/demo";
import {
  badges,
  checks,
  rules,
  score,
  level,
  badgeFile,
  type Evidence,
} from "../lib/practices";
import "./practices.css";

function ExportBadge({
  repo,
  index,
  commit,
}: {
  repo: string;
  index: number;
  commit?: string;
}) {
  const [light, setLight] = useState(false);
  const [message, setMessage] = useState("");
  const { file, svg, markdown } = badgeFile(repo, index, commit);
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setMessage("Markdown copied.");
    } catch {
      setMessage("Select and copy the Markdown below.");
    }
  }
  return (
    <div className="badge-export">
      <div className="row">
        <h3>README preview</h3>
        <button onClick={() => setLight(!light)}>
          {light ? "Dark" : "Light"} background
        </button>
      </div>
      <div className={light ? "paper light" : "paper"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={badges[index][0] + " badge"}
          width={370}
          height={112}
        />
      </div>
      <p>
        Save the SVG beside README.md. This snapshot does not refresh
        automatically.
      </p>
      <div className="row">
        <a download={file} href={url}>
          Download {commit ? "" : "demo "}SVG ↓
        </a>
        <button onClick={copy}>Copy README Markdown</button>
      </div>
      <small role="status">{message}</small>
      <code>{markdown}</code>
    </div>
  );
}

function Practices({
  repo,
  missing,
  evidence,
}: {
  repo: string;
  missing: number[];
  evidence?: Evidence;
}) {
  const [gaps, setGaps] = useState(missing);
  const [filter, setFilter] = useState("All");
  const [selected, select] = useState(1);
  const detail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const value = score(gaps);
  const done = badges.map(([, ids]) => ids.every((i) => !gaps.includes(i)));
  const visible = badges
    .map((_, i) => i)
    .filter((i) => filter === "All" || done[i] === (filter === "Complete"));
  const active = visible.includes(selected) ? selected : visible[0];
  const ids = badges[active]?.[1] ?? [];
  const next =
    ids.find((i) => gaps.includes(i)) ??
    [...gaps].sort((a, b) => checks[b][1] - checks[a][1])[0];
  function toggle(i: number) {
    setGaps(gaps.includes(i) ? gaps.filter((n) => n !== i) : [...gaps, i]);
    setFilter("All");
  }
  return (
    <div className="practice">
      <div className="row">
        <div>
          <small>
            {repo} ·{" "}
            {evidence
              ? "Snapshot " + evidence.commit.slice(0, 7)
              : "Demo simulation"}
          </small>
          <h3 aria-live="polite">
            {value}/100 · {level(value)} · {done.filter(Boolean).length} / 6
            complete
          </h3>
        </div>
        <div
          className="ring"
          style={{
            background: `conic-gradient(var(--b) ${value}%,var(--line) 0)`,
          }}
        >
          <div>
            <b>{score(missing)}</b>
            <small>{evidence ? "Score" : "Baseline"}</small>
          </div>
        </div>
      </div>
      <p>
        {evidence
          ? "Checks detect file names only. Contents, test results and security are not evaluated."
          : "Simulated examples only. Changes affect this preview alone."}
      </p>
      <div className="practice-layout">
        <div>
          <div className="row">
            {["All", "Complete", "Pending"].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          {!visible.length && (
            <p>No matching practices. Choose All to review every check.</p>
          )}
          {visible.map((i) => {
            const [title, items, color, path] = badges[i],
              n = items.filter((k) => !gaps.includes(k)).length;
            return (
              <button
                className="practice-item"
                key={title}
                aria-pressed={active === i}
                onClick={() => {
                  select(i);
                  if (window.matchMedia("(max-width: 850px)").matches)
                    requestAnimationFrame(() => detail.current?.focus());
                }}
              >
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <rect
                    width="80"
                    height="80"
                    rx="20"
                    fill={color}
                    opacity=".1"
                  />
                  <path
                    d={path}
                    fill="none"
                    stroke={color}
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>
                  {title}
                  <small>
                    {items.length === 10
                      ? "All ten project checks"
                      : items.map((k) => checks[k][0]).join(" · ")}
                  </small>
                </span>
                <span>
                  {done[i] ? "✓ Complete" : n + " / " + items.length + " met"}
                  <progress
                    value={n}
                    max={items.length}
                    style={{ color }}
                    aria-label={title + " progress"}
                  />
                </span>
              </button>
            );
          })}
          <p>
            Each check adds its weight once. The full checklist adds no bonus.
          </p>
          {!evidence && (
            <div className="row">
              <button onClick={() => dialog.current?.showModal()}>
                Explore checklist ↗
              </button>
              <button
                onClick={() => {
                  setGaps(missing);
                  setFilter("All");
                  select(1);
                }}
              >
                Reset demo
              </button>
            </div>
          )}
        </div>
        <div>
          {ids.length > 0 && (
            <div className="proof" ref={detail} tabIndex={-1}>
              <small>Evidence checklist</small>
              <h3>{badges[active][0]}</h3>
              {ids.map((k) => {
                const file = evidence?.paths[k];
                return (
                  <div className="proof-row" key={k}>
                    <div className="row">
                      <b>{checks[k][0]}</b>
                      <small>
                        {gaps.includes(k) ? "Not found" : "Met"} ·{" "}
                        {checks[k][1]} pts
                      </small>
                    </div>
                    {file && evidence ? (
                      <a
                        href={
                          "https://github.com/" +
                          repo +
                          "/blob/" +
                          evidence.commit +
                          "/" +
                          file.split("/").map(encodeURIComponent).join("/")
                        }
                      >
                        {file} ↗
                      </a>
                    ) : (
                      <code>
                        {evidence ? "Example" : "Demo"} · {rules[k][1]}
                      </code>
                    )}
                    <p>{rules[k][2]}</p>
                  </div>
                );
              })}
              {done[active] && (
                <ExportBadge
                  key={active}
                  repo={repo}
                  index={active}
                  commit={evidence?.commit}
                />
              )}
            </div>
          )}
          {next !== undefined && (
            <div className="proof">
              <small>Suggested check · +{checks[next][1]} pts</small>
              <h3>{checks[next][0]}</h3>
              <p>{rules[next][2]}</p>
              {!evidence && (
                <button className="primary" onClick={() => toggle(next)}>
                  Simulate {value} → {value + checks[next][1]}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <p>
        Checklist levels · Initial 0–49 · Developing 50–74 · Advanced 75–99 ·
        Complete 100
      </p>
      {!evidence && (
        <dialog ref={dialog} aria-label="Score breakdown">
          <div className="row">
            <h2>Score breakdown</h2>
            <button onClick={() => dialog.current?.close()}>Done</button>
          </div>
          <output>Projected score · {value}/100</output>
          {checks.map(([name, pts], i) => (
            <label key={name}>
              <input
                type="checkbox"
                checked={!gaps.includes(i)}
                onChange={() => toggle(i)}
              />
              {i === 5 ? "Automated tests · file" : name}
              <small>{pts} pts</small>
            </label>
          ))}
        </dialog>
      )}
    </div>
  );
}
export function Health({ data }: { data: Demo }) {
  const [index, select] = useState(0);
  return (
    <article className="health">
      <div className="row">
        <h2>Repository health</h2>
        <small>DEMO · Repository practices</small>
      </div>
      <div className="repo-options">
        {data.repos.map((r, i) => (
          <button key={r} aria-pressed={index === i} onClick={() => select(i)}>
            {r} · {score(data.missing[i])}/100
          </button>
        ))}
      </div>
      <Practices
        key={index}
        repo={data.repos[index]}
        missing={data.missing[index]}
      />
    </article>
  );
}
export function PublicPractices({
  owner,
  repos,
}: {
  owner: string;
  repos: string[];
}) {
  const [name, choose] = useState(repos[0]);
  const [result, setResult] = useState<Evidence>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function review() {
    setBusy(true);
    setError("");
    setResult(undefined);
    try {
      const response = await fetch(
        "/api/practices?" + new URLSearchParams({ owner, repo: name }),
      );
      const data = await response.json();
      if (response.ok) setResult(data);
      else setError(data.error);
    } catch {
      setError("Review unavailable. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  if (!repos.length) return null;
  return (
    <article className="health">
      <h2>Repository practices</h2>
      <p>
        Review the default branch of a public repository. Only file paths are
        checked.
      </p>
      <div className="repo-options">
        <select
          aria-label="Repository to review"
          value={name}
          disabled={busy}
          onChange={(e) => {
            choose(e.target.value);
            setResult(undefined);
            setError("");
          }}
        >
          {repos.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <button onClick={review} disabled={busy}>
          {busy ? "Checking…" : "Review repository"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {result && (
        <Practices
          repo={owner + "/" + name}
          evidence={result}
          missing={result.paths.flatMap((p, i) => (p ? [] : [i]))}
        />
      )}
    </article>
  );
}
