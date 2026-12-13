/**
 * URL Slug generation and normalization for Anime Finder SEO
 */

export function toAnimeSlug(title: string): string {
  if (!title) return '';
  return title
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export const SLUG_ALIASES: Record<string, string> = {
  'demon-slayer': 'demon-slayer-kimetsu-no-yaiba',
  '100-girlfriends': 'the-100-girlfriends-who-really-really-really-really-really-love-you',
  'aot': 'attack-on-titan',
  'snk': 'attack-on-titan',
  'jjk': 'jujutsu-kaisen',
  'frieren': 'frieren-beyond-journeys-end',
  'kaguya-sama': 'kaguya-sama-love-is-war',
  'op': 'one-piece',
  'csm': 'chainsaw-man',
  'spy-family': 'spy-x-family',
  'fmab': 'fullmetal-alchemist-brotherhood',
  'fullmetal-alchemist': 'fullmetal-alchemist-brotherhood',
  'mha': 'my-hero-academia',
  'hxh': 'hunter-x-hunter-2011',
  'hunter-x-hunter': 'hunter-x-hunter-2011',
  'sao': 'sword-art-online',
  'code-geass': 'code-geass-lelouch-of-the-rebellion',
  'mob-psycho': 'mob-psycho-100',
  'one-punch-man': 'one-punch-man-season-3',
  'oshi-no-ko': 'oshi-no-ko-season-2',
  'tower-of-god': 'tower-of-god-season-2',
  'wistoria': 'wistoria-wand-and-sword',
  'naruto-shippuden': 'naruto',
  'sololeveling': 'solo-leveling',
  'solo-leveling-season-2': 'solo-leveling',
  'kimetsu-no-yaiba': 'demon-slayer-kimetsu-no-yaiba',
  'shingeki-no-kyojin': 'attack-on-titan',
  'boku-no-hero-academia': 'my-hero-academia',
  'alya': 'alya-sometimes-hides-her-feelings-in-russian',
  'makeine': 'makeine-too-many-losing-heroines',
  'dragon-ball-z': 'dragon-ball',
  'dbz': 'dragon-ball',
  'dragonball': 'dragon-ball',
  'dragonball-z': 'dragon-ball',
};

export function normalizeAnimeSlug(slug: string): string {
  if (!slug) return '';
  const clean = slug.toLowerCase().trim().replace(/^\/anime\//, '').replace(/\/$/, '');
  return SLUG_ALIASES[clean] || clean;
}
