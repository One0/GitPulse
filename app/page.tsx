"use client";
import { useState, useRef } from "react";
import { defaults } from "../lib/card";
import { Dashboard } from "./dashboard";
import { Search, PublicProfile } from "./public-profile";
import type { Profile } from "../lib/profile";
import { Studio } from "./studio";
export default function Home() {
  const [options, set] = useState(defaults);
  const [studio, switchView] = useState(false);
  const [live, setLive] = useState<Profile | null>(null);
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
        {live ? (
          <small>● GITHUB</small>
        ) : (
          <>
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
          </>
        )}
      </header>
      <Search
        apply={(p) => {
          setLive(p);
          go(false);
        }}
      />
      <div ref={target}>
        {studio ? (
          <Studio
            live={live}
            key={live ? "live-" + live.login : options.profile}
            options={options}
            set={set}
          />
        ) : live ? (
          <PublicProfile data={live} open={() => go(true)} />
        ) : (
          <Dashboard
            key={options.profile}
            profile={options.profile}
            open={() => go(true)}
          />
        )}
      </div>
      <footer>
        GitPulse · Aurora Console
        <span>
          {live ? "GitHub public data" : "Simulated data · 20 Dec 2026"}
        </span>
      </footer>
    </main>
  );
}
