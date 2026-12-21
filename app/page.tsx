"use client";
import { useState, useRef } from "react";
import { defaults } from "../lib/card";
import { Dashboard } from "./dashboard";
import { Studio } from "./studio";
export default function Home() {
  const [options, set] = useState(defaults);
  const [studio, switchView] = useState(false);
  const target = useRef<HTMLDivElement>(null);
  function go(next: boolean) {
    switchView(next);
    requestAnimationFrame(() => {
      target.current?.querySelector("h1")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  return (
    <main>
      <header>
        <strong>
          <span className="text-teal-300">∿ </span>GitPulse
        </strong>
        <nav aria-label="Workspace">
          {["Dashboard", "Card Studio"].map((label, i) => (
            <button
              key={label}
              aria-pressed={studio === Boolean(i)}
              onClick={() => go(Boolean(i))}
            >
              {label}
            </button>
          ))}
        </nav>
        <small>● DEMO</small>
        <select
          aria-label="Demo profile"
          value={options.profile}
          onChange={(e) =>
            set({
              ...options,
              profile: e.target.value === "One0" ? "One0" : "nova-dev",
            })
          }
        >
          <option value="One0">@One0</option>
          <option value="nova-dev">@nova-dev</option>
        </select>
      </header>
      <div ref={target}>
        {studio ? (
          <Studio key={options.profile} options={options} set={set} />
        ) : (
          <Dashboard
            key={options.profile}
            profile={options.profile}
            open={() => go(true)}
          />
        )}
      </div>
      <footer>
        GitPulse · Aurora Console<span>Simulated data · 20 Dec 2026</span>
      </footer>
    </main>
  );
}
