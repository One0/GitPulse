import { validLogin, type Profile } from "./profile";
import { profiles, average } from "./demo";
export const fields = {
  rank: "Level & XP",
  stars: "Stars",
  repos: "Repositories",
  streak: "Current streak",
  health: "Repo health",
  languages: "Top languages",
};
type Field = keyof typeof fields;
export const keys = Object.keys(fields) as Field[];
export type Options = {
  profile: "One0" | "nova-dev";
  theme: "aurora" | "console";
  language: "en" | "pl";
  visible: Field[];
};
export const defaults: Options = {
  profile: "One0",
  theme: "aurora",
  language: "en",
  visible: keys,
};
export function generate(
  { profile, theme, language: lang, visible }: Options,
  live: Profile | null = null,
) {
  if (live && !validLogin(live.login)) throw new Error("Invalid login");
  const pick = <T>(a: T, b: T) => (profile === "One0" ? a : b);
  const nameOf = () => live?.login ?? profile;
  const data = profiles[profile];
  const skin = theme === "console",
    pl = lang === "pl",
    on = (k: Field) =>
      (!live || k === "stars" || k === "repos") && visible.includes(k);
  const fg = skin ? "#bbfb80" : "#52efdc",
    accent = skin ? "#4de9b5" : "#bfa3ff",
    dim = skin ? "#9ebbad" : "#b3bed9",
    face = skin ? "monospace" : "Arial, sans-serif";
  const txt = (
    x: number,
    y: number,
    size: number,
    color: string,
    str: string | number,
    weight = 500,
  ) =>
    `<text x="${x}" y="${y}" font-family="${face}" font-weight="${weight}" font-size="${size}" fill="${color}">${str}</text>`;
  let art = "";
  for (let i = 0; i < 42; i++) {
    const h = 12 + Math.abs(Math.sin(i * 0.18) * Math.cos(i * 0.47)) * 153;
    art += skin
      ? `<rect x="${509 + i * 9}" y="${142 - h / 2}" width="5" height="${h.toFixed(1)}" fill="url(#ink)" opacity=".8"/>`
      : `<path d="M398 ${188 + i} C555 ${175 - i * 5} 584 ${-94 + i * 8} 705 ${112 + i * 2} S840 ${224 - i * 6} 960 44" fill="none" stroke="url(#ink)" opacity=".76"/>`;
  }
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="420" viewBox="0 0 900 420" xml:lang="${lang}"><title>GitPulse · ${nameOf()} · ${live ? "GitHub" : "Demo"}</title><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${skin ? "#10241c" : "#24204c"}"/><stop offset="1" stop-color="${skin ? "#070e0d" : "#0a1020"}"/></linearGradient><linearGradient id="ink" x2="${skin ? 0 : 1}" y2="${skin ? 1 : 0}"><stop stop-color="${accent}" stop-opacity="${skin ? 1 : 0}"/><stop offset=".5" stop-color="${skin ? fg : "#a882ff"}"/><stop offset="1" stop-color="${fg}"/></linearGradient><clipPath id="frame"><rect width="900" height="420" rx="26"/></clipPath></defs><g clip-path="url(#frame)"><rect width="900" height="420" fill="url(#bg)"/>${art}<path d="M42 47h10l6-14 10 27 7-13h10" stroke="${fg}" stroke-width="4" fill="none"/>${txt(96, 54, 23, "white", "GitPulse", 700)}${txt(206, 53, 16, dim, live ? "/ GITHUB" : "/ DEMO")}${txt(42, 151, Math.min(70, Math.floor(800 / nameOf().length)), "white", nameOf(), 700)}${txt(44, 194, 26, fg, live ? (pl ? "Profil publiczny" : "Public profile") : pl ? pick("Architekt bezpieczeństwa", "Artysta frontendu") : data.role)}`;
  if (on("rank"))
    svg += txt(
      44,
      235,
      19,
      accent,
      (pl ? "POZIOM " : "LEVEL ") + data.level,
      700,
    );
  const metrics = [
    [
      live
        ? pl
          ? "Gwiazdki w próbce"
          : "Stars in sample"
        : pl
          ? "Gwiazdki"
          : "Stars",
      live ? live.repos.reduce((n, r) => n + r.stars, 0) : data.stars,
    ],
    [pl ? "Repozytoria" : "Repositories", live?.count ?? data.count],
    [pl ? "Seria" : "Streak", data.streak + (pl ? " dni" : " days")],
    [pl ? "Ocena repo" : "Repo health", average(data) + "/100"],
  ].filter((_, i) => on(keys[i + 1]));
  if (metrics.length)
    svg += '<path d="M44 261H856" stroke="#ffffff" opacity=".18"/>';
  metrics.forEach(([label, val], i) => {
    const x = 44 + (i * 812) / metrics.length;
    svg += txt(x, 309, 32, "white", val, 700) + txt(x, 339, 19, dim, label);
  });
  if (live && on("stars"))
    svg += txt(
      44,
      391,
      18,
      dim,
      (pl ? "Próbka repozytoriów: " : "Repositories sampled: ") +
        live.repos.length,
    );
  if (on("languages"))
    svg += txt(44, 391, 20, accent, data.languages.join("   ·   "), 600);
  svg += "</g></svg>";

  const file = "GitPulse-" + nameOf() + "-" + theme + "-" + lang + ".svg";
  const params = new URLSearchParams({ theme, language: lang });
  keys.forEach((k) => params.set("show_" + k, String(on(k))));
  const url = "https://example.com/api/card/" + nameOf() + "?" + params;
  return {
    svg,
    file,
    url,
    markdown: (api: boolean) =>
      "![GitPulse · " + nameOf() + "](" + (api ? url : "./" + file) + ")",
  };
}
