// Which origin the build treats as "the site": canonical links, the sitemap, the agent prompt's URLs.
// SITE_URL wins (a chosen domain). Otherwise Vercel's own production URL, so a first deploy is already correct.
// Otherwise a placeholder keeps every URL well formed (docs/DEPLOYMENT.md).
const PLACEHOLDER = 'https://wsrv.example';
const withScheme = (v) => (/^https?:\/\//.test(v) ? v : `https://${v}`);

/** @param {Record<string, string | undefined>} env */
export function resolveSite(env) {
  const explicit = env.SITE_URL?.trim();
  if (explicit) return withScheme(explicit);
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return withScheme(vercel);
  return PLACEHOLDER;
}
