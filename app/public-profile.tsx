import { useState } from "react";
import { validLogin, type Profile } from "../lib/profile";
import { Wave } from "./dashboard";
export function PublicProfile({
  data,
  open,
}: {
  data: Profile;
  open: () => void;
}) {
  const [sort, set] = useState(false);
  const url = "https://github.com/" + data.login;
  const list = sort
    ? [...data.repos].sort((a, b) => b.stars - a.stars)
    : data.repos;
  const languages = new Map<string, number>();
  for (const r of list)
    if (r.language)
      languages.set(r.language, (languages.get(r.language) ?? 0) + 1);
  return (
    <div className="aurora remote">
      <section className="hero">
        <Wave />
        <em>PUBLIC PROFILE · GITHUB</em>
        <h1 tabIndex={-1}>{data.login}</h1>
        <p>Snapshot · {data.sampledAt.slice(0, 16).replace("T", " ")} UTC</p>
        <button className="primary" onClick={open}>
          Customize card ↗
        </button>{" "}
        <a href={url}>GitHub ↗</a>
      </section>
      <div className="metrics">
        {[
          ["Public repositories", data.count],
          ["Followers", data.followers],
          ["Following", data.following],
          ["Stars in sample", data.repos.reduce((n, r) => n + r.stars, 0)],
        ].map(([label, n]) => (
          <article key={label}>
            <small>{label}</small>
            <b>{n}</b>
          </article>
        ))}
      </div>
      <div className="breakdown">
        <article>
          <div className="row">
            <h2>Public repositories</h2>
            <select
              aria-label="Sort sample"
              onChange={(e) => set(e.target.value === "stars")}
            >
              <option value="recent">Recently updated</option>
              <option value="stars">Most stars</option>
            </select>
          </div>
          <p>
            Sample of {list.length} recently updated repositories, including
            forks.
          </p>
          {list.map((r) => (
            <a className="repoLink" key={r.name} href={url + "/" + r.name}>
              <span>{r.name}</span>
              <small>{r.language ?? "—"}</small>
              <span>★ {r.stars}</span>
            </a>
          ))}
          {!list.length && <p>No public repositories to display.</p>}
        </article>
        <div>
          <article>
            <h2>Primary languages</h2>
            <p>Repositories in this sample</p>
            {!languages.size && <small>No language data.</small>}
            {[...languages]
              .sort((a, b) => b[1] - a[1])
              .map(([lang, n]) => (
                <p className="row" key={lang}>
                  {lang}
                  <span>{n}</span>
                </p>
              ))}
          </article>
          <article>
            <h2>Top stars</h2>
            <p>
              {data.top
                ? "Across public repositories"
                : "GraphQL ranking unavailable. REST data shown."}
            </p>
            {data.top?.map((r) => (
              <a className="repoLink" key={r.name} href={url + "/" + r.name}>
                <span>{r.name}</span>
                <span>★ {r.stars}</span>
              </a>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
export function Search({ apply }: { apply: (p: Profile | null) => void }) {
  const [loading, busy] = useState(false),
    [error, report] = useState("");
  return (
    <form
      className="lookup"
      onSubmit={async (e) => {
        e.preventDefault();
        if (loading) return;
        const login = String(new FormData(e.currentTarget).get("login"))
          .trim()
          .replace(/^@/, "");
        if (!validLogin(login)) {
          report("Enter a valid GitHub username.");
          return;
        }
        busy(true);
        report("");
        try {
          const response = await fetch(
            "/api/profile?login=" + encodeURIComponent(login),
          );
          const result = await response.json();
          if (!response.ok) {
            report(
              result.error +
                (response.status === 429
                  ? " Retry in " + response.headers.get("retry-after") + "s."
                  : ""),
            );
            return;
          }
          apply(result);
        } catch {
          report("Connection failed. Please retry.");
        } finally {
          busy(false);
        }
      }}
    >
      <input
        name="login"
        aria-label="GitHub username"
        placeholder="GitHub username · e.g. One0"
        autoComplete="off"
        disabled={loading}
      />
      <button disabled={loading}>
        {loading ? "Loading…" : "Search GitHub"}
      </button>
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          report("");
          apply(null);
        }}
      >
        Demo
      </button>
      {error && <span role="alert">{error}</span>}
    </form>
  );
}
