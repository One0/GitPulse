import type { Day } from "./analytics";
export const validLogin = (s: string) =>
  /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/i.test(s);
export interface Repo {
  name: string;
  stars: number;
  language: string | null;
}
export interface Profile {
  login: string;
  count: number;
  followers: number;
  following: number;
  repos: Repo[];
  top: Repo[] | null;
  calendar?: Day[] | null;
  sampledAt: string;
}
