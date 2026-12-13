// Blog posts: one per dated release (from the changelog) plus a few engineering lessons chosen by hand.
// Lesson dates are the date the file was first committed, recorded at sync time (sync-meta.lessonDates).
import type { ChangelogRelease } from './changelog';

/** Lessons shown on the blog, as lesson slugs. Lessons 49 and 55 lead. */
export const curated = ['49-a-wake-up-per-message-and-how-to-find-it', '55-a-quickstart-you-can-verify-and-claims-you-can-check'];

export interface Post {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  kind: 'release' | 'engineering';
  summary: string;
  href: string;
}

export const releaseSlug = (version: string): string => `wsrv-${version.replace(/\./g, '-')}`;

const stripTags = (html: string) => html.replace(/<[^>]+>/g, '');

interface Input {
  releases: ChangelogRelease[];
  lessons: { slug: string; title: string; description: string }[];
  lessonDates: Record<string, string>;
  curated: string[];
}

export function buildPosts({ releases, lessons, lessonDates, curated: slugs }: Input): Post[] {
  const fromReleases: Post[] = releases
    .filter((r): r is ChangelogRelease & { date: string } => r.date !== null)
    .map((r) => ({
      slug: releaseSlug(r.version),
      title: `wsrv ${r.version}`,
      date: r.date,
      kind: 'release',
      summary: r.intro ? stripTags(r.intro) : `${r.sections.map((s) => `${s.heading} ${s.items.length}`).join(', ')}.`,
      href: `/blog/${releaseSlug(r.version)}`,
    }));
  const fromLessons: Post[] = slugs.map((slug) => {
    const lesson = lessons.find((l) => l.slug === slug);
    const date = lessonDates[slug];
    if (!lesson || !date) throw new Error(`curated lesson ${slug} is missing or has no first-commit date in sync-meta`);
    return { slug, title: lesson.title, date, kind: 'engineering', summary: lesson.description, href: `/learn/${slug}` };
  });
  return [...fromReleases, ...fromLessons].sort((a, b) => b.date.localeCompare(a.date));
}
