// lib/base-path.ts
// Next prefixes basePath onto <Link>, router.push and redirect() by itself, but
// not onto fetch() URLs or hand-built <a href> strings. Those go through here.
// Empty everywhere except the GitHub Pages build (see .github/workflows/pages.yml),
// where the site lives under /<repo-name>.

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const withBase = (p: string): string => BASE_PATH + p;
