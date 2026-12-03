export type TagKind = 'ingredient' | 'cuisine' | 'dish';

export type SortChoice = 'views' | 'saves' | 'match';

export type CatalogTag = {
  kind: TagKind;
  name: string;
  isDisplay: boolean;
};

export type CatalogVideo = {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  youtubeId: string;
  creatorName: string;
  status: 'published' | 'unavailable';
  viewCount: number | null;
  likeCount: number | null;
  fetchedAt: string | null;
  saveCount: number;
  tags: CatalogTag[];
};

export type CatalogFilters = {
  ingredient: string[];
  cuisine: string[];
  dish: string[];
  search: string;
  pantry: string[];
};

const STALE_AFTER_MS = 30 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function emptyFilters(): CatalogFilters {
  return { ingredient: [], cuisine: [], dish: [], search: '', pantry: [] };
}

export function labelCase(value: string): string {
  if (!value) {
    return value;
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function cardTitle(video: CatalogVideo): string {
  const dish = video.tags.find((tag) => tag.kind === 'dish' && tag.isDisplay);
  return dish ? labelCase(dish.name) : video.title;
}

export function cuisineName(video: CatalogVideo): string | null {
  const cuisine = video.tags.find((tag) => tag.kind === 'cuisine');
  return cuisine ? labelCase(cuisine.name) : null;
}

/** Caption when the YouTube counts are more than a day old. */
export function countsCaption(fetchedAt: string, now: Date): string | null {
  const fetched = new Date(fetchedAt);

  if (Number.isNaN(fetched.getTime())) {
    return null;
  }

  if (now.getTime() - fetched.getTime() <= DAY_MS) {
    return null;
  }

  return `Counts from ${fetched.getUTCDate()} ${MONTHS[fetched.getUTCMonth()]}`;
}

/** Published videos whose YouTube counts are 30 days old or newer. */
export function isFresh(video: CatalogVideo, now: Date): boolean {
  if (video.status !== 'published' || video.fetchedAt == null) {
    return false;
  }

  const fetched = new Date(video.fetchedAt).getTime();

  if (Number.isNaN(fetched)) {
    return false;
  }

  return now.getTime() - fetched <= STALE_AFTER_MS;
}

export function matchesSearch(video: CatalogVideo, search: string): boolean {
  const needle = search.trim().toLowerCase();

  if (!needle) {
    return true;
  }

  if (video.title.toLowerCase().includes(needle)) {
    return true;
  }

  if (video.creatorName.toLowerCase().includes(needle)) {
    return true;
  }

  return video.tags.some((tag) => tag.name.toLowerCase().includes(needle));
}

function hasSelectedTag(
  video: CatalogVideo,
  kind: TagKind,
  names: string[],
): boolean {
  if (names.length === 0) {
    return true;
  }

  const wanted = new Set(names.map((name) => name.toLowerCase()));

  return video.tags.some(
    (tag) => tag.kind === kind && wanted.has(tag.name.toLowerCase()),
  );
}

export function matchesFilters(
  video: CatalogVideo,
  filters: CatalogFilters,
): boolean {
  return (
    hasSelectedTag(video, 'ingredient', filters.ingredient) &&
    hasSelectedTag(video, 'cuisine', filters.cuisine) &&
    hasSelectedTag(video, 'dish', filters.dish) &&
    matchesSearch(video, filters.search)
  );
}

export function matchCount(video: CatalogVideo, pantry: string[]): number {
  const chips = pantry
    .map((chip) => chip.trim().toLowerCase())
    .filter((chip) => chip.length > 0);
  let matched = 0;

  for (const chip of new Set(chips)) {
    const hit = video.tags.some(
      (tag) => tag.kind === 'ingredient' && tag.name.toLowerCase() === chip,
    );

    if (hit) {
      matched += 1;
    }
  }

  return matched;
}

export function tagOptions(videos: CatalogVideo[], kind: TagKind): string[] {
  const names = new Set<string>();

  for (const video of videos) {
    for (const tag of video.tags) {
      if (tag.kind === kind) {
        names.add(tag.name);
      }
    }
  }

  return [...names].sort((left, right) => left.localeCompare(right));
}

function compareTitle(left: CatalogVideo, right: CatalogVideo): number {
  return left.title.localeCompare(right.title);
}

export function sortVideos(
  videos: CatalogVideo[],
  sort: SortChoice,
  pantry: string[],
): CatalogVideo[] {
  return [...videos].sort((left, right) => {
    if (sort === 'views') {
      const byViews = (right.viewCount ?? -1) - (left.viewCount ?? -1);

      if (byViews !== 0) {
        return byViews;
      }

      const byLikes = (right.likeCount ?? -1) - (left.likeCount ?? -1);

      if (byLikes !== 0) {
        return byLikes;
      }
    } else if (sort === 'saves') {
      const bySaves = right.saveCount - left.saveCount;

      if (bySaves !== 0) {
        return bySaves;
      }
    } else {
      const byMatch = matchCount(right, pantry) - matchCount(left, pantry);

      if (byMatch !== 0) {
        return byMatch;
      }
    }

    return compareTitle(left, right);
  });
}

/**
 * Search and sort read this list only. They do not call YouTube.
 * Stale counts are removed before sorting.
 */
export function browseCatalog(
  videos: CatalogVideo[],
  filters: CatalogFilters,
  sort: SortChoice,
  now: Date,
): CatalogVideo[] {
  const visible = videos.filter(
    (video) => isFresh(video, now) && matchesFilters(video, filters),
  );

  return sortVideos(visible, sort, filters.pantry);
}
