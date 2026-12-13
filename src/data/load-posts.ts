// Loads the changelog and lessons from the content collections and builds the blog's posts. Used by the blog, the changelog and the RSS feed.
import { getCollection, getEntry } from 'astro:content';
import { buildPosts, curated } from './blog-posts';
import { parseChangelog } from './changelog';
import { syncMeta } from './sync-meta';

export async function loadReleases() {
  const entry = await getEntry('pages', 'changelog');
  return parseChangelog(entry?.body ?? '');
}

export async function loadPosts() {
  const [releases, lessons] = await Promise.all([loadReleases(), getCollection('lessons')]);
  return buildPosts({
    releases,
    lessons: lessons.map((l) => ({ slug: l.id, title: l.data.title, description: l.data.description })),
    lessonDates: syncMeta?.lessonDates ?? {},
    curated,
  });
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
