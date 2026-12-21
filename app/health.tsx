import { useRef, useState } from "react";
import { checks, tips, score, type Demo } from "../lib/demo";
export function Health({ data }: { data: Demo }) {
  const [index, select] = useState(0);
  const [added, toggle] = useState<number[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const gaps = data.missing[index],
    first = gaps[0],
    value = score(gaps);
  return (
    <article className="health">
      <div className="row">
        <h2>Repository health</h2>
        <small>03 REPOS / DEMO CHECKLIST</small>
      </div>
      <div className="columns">
        <div>
          {data.repos.map((r, i) => (
            <button
              className="row choice"
              key={r}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              {r}
              <span>{score(data.missing[i])}/100</span>
            </button>
          ))}
        </div>
        <div className="review" aria-live="polite">
          <div
            className="ring"
            style={{
              background:
                "conic-gradient(var(--b) " + value + "%,var(--line) 0)",
            }}
          >
            <div>
              <b>{value}</b>
              <small>/ 100</small>
            </div>
          </div>
          <div>
            <em>
              {data.repos[index]} · {checks.length - gaps.length}/10 CHECKS
              PASSED
            </em>
            <h2>
              {checks[first][0]} <small>+{checks[first][1]} pts</small>
            </h2>
            <p>{tips[first]}</p>
            <button
              onClick={() => {
                toggle([]);
                dialog.current?.showModal();
              }}
            >
              Explore checklist ↗
            </button>
          </div>
        </div>
      </div>
      <dialog ref={dialog} aria-labelledby="repo-title">
        <div className="row">
          <h2 id="repo-title">{data.repos[index]}</h2>
          <button onClick={() => dialog.current?.close()}>Close ×</button>
        </div>
        <p>
          Select missing items to simulate improvements. No repository changes
          or security audit.
        </p>
        <output>
          Projected score · {score(gaps.filter((i) => !added.includes(i)))}/100
        </output>
        {checks.map(([name, pts], i) => (
          <div key={name}>
            <label>
              <input
                type="checkbox"
                checked={!gaps.includes(i) || added.includes(i)}
                disabled={!gaps.includes(i)}
                onChange={(e) =>
                  toggle(
                    e.target.checked
                      ? [...added, i]
                      : added.filter((id) => id !== i),
                  )
                }
              />
              {name}
              <small>{pts} pts</small>
            </label>
            {gaps.includes(i) && <p>{tips[i]}</p>}
          </div>
        ))}
      </dialog>
    </article>
  );
}
