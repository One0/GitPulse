"use client";
import { useState } from "react";
import Image from "next/image";
import { defaults, generate, fields, keys, type Options } from "../lib/card";
export default function Studio() {
  const [options, set] = useState(defaults);
  const [api, mode] = useState(false);
  const [status, notify] = useState("");
  const change = (patch: Partial<Options>) => {
    set({ ...options, ...patch });
    notify("");
  };
  const card = generate(options);
  const src =
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(card.svg);
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify("Copied ✓");
    } catch {
      notify("Select and copy the text manually.");
    }
  }
  return (
    <main>
      <header>
        <strong>
          <span className="text-teal-300">∿ </span>GitPulse
        </strong>
        <small>● DEMO</small>
        <select
          aria-label="Demo profile"
          value={options.profile}
          onChange={(e) =>
            change({ profile: e.target.value === "One0" ? "One0" : "nova-dev" })
          }
        >
          <option value="One0">@One0</option>
          <option value="nova-dev">@nova-dev</option>
        </select>
      </header>
      <div id="studio">
        <div className="row heading">
          <div>
            <em>GITPULSE / PROFILE TOOLS</em>
            <h1>
              Card Studio<span className="text-teal-300">.</span>
            </h1>
          </div>
          <a href="/prototype.html" target="_blank" rel="noopener">
            V5 prototype ↗
          </a>
        </div>
        <div className="work">
          <article id="options">
            <div className="row">
              <h2>Customize</h2>
              <button
                className="quiet"
                onClick={() => {
                  change({ ...defaults, profile: options.profile });
                  mode(false);
                }}
              >
                Reset ↺
              </button>
            </div>
            <h3>Theme</h3>
            <div className="themes">
              {(["aurora", "console"] as const).map((theme) => (
                <button
                  key={theme}
                  aria-pressed={options.theme === theme}
                  onClick={() => change({ theme })}
                >
                  <span />
                  {theme === "aurora" ? "Aurora" : "Console"}
                </button>
              ))}
            </div>
            <h3>Card language</h3>
            <select
              aria-label="Card language"
              id="language"
              value={options.language}
              onChange={(e) =>
                change({ language: e.target.value === "pl" ? "pl" : "en" })
              }
            >
              <option value="en">English</option>
              <option value="pl">Polski</option>
            </select>
            <h3>Show on card</h3>
            <div id="fields">
              {keys.map((k) => (
                <label key={k}>
                  {fields[k]}
                  <input
                    type="checkbox"
                    checked={options.visible.includes(k)}
                    onChange={(e) =>
                      change({
                        visible: e.target.checked
                          ? [...options.visible, k]
                          : options.visible.filter((f) => f !== k),
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <small>Health averages three demo repositories.</small>
          </article>
          <div className="right">
            <article className="preview">
              <div className="row">
                <h2>Live preview</h2>
                <small>STANDARD · 900 × 420</small>
              </div>
              <div className="stage">
                <Image
                  unoptimized
                  src={src}
                  width={900}
                  height={420}
                  alt="Profile card preview"
                />
              </div>
              <div className="row">
                <small>
                  @{options.profile} / {options.theme.toUpperCase()}
                </small>
                <a
                  id="save"
                  className="primary"
                  href={src}
                  download={card.file}
                >
                  ↓ Download SVG
                </a>
              </div>
            </article>
            <article className="embed">
              <div className="row">
                <h2>Embed in README</h2>
                <select
                  aria-label="Embed type"
                  value={api ? "api" : "file"}
                  onChange={(e) => {
                    mode(e.target.value === "api");
                    notify("");
                  }}
                >
                  <option value="file">Local SVG</option>
                  <option value="api">Dynamic URL · demo</option>
                </select>
              </div>
              <p>
                {api
                  ? "Example only. The API is not deployed."
                  : "Save the SVG beside README.md and paste this Markdown."}
              </p>
              <textarea
                aria-label="Markdown"
                readOnly
                rows={api ? 5 : 2}
                value={card.markdown(api)}
                onFocus={(e) => e.target.select()}
              />
              <div className="row">
                <div>
                  <button onClick={() => copy(card.markdown(api))}>
                    Copy Markdown
                  </button>{" "}
                  {api && (
                    <button onClick={() => copy(card.url)}>Copy URL</button>
                  )}
                </div>
                <small role="status">{status}</small>
              </div>
            </article>
          </div>
        </div>
      </div>
      <footer>
        GitPulse · Mission 001 <span>Simulated data</span>
      </footer>
    </main>
  );
}
