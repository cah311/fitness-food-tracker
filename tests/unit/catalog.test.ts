import {
  browseCatalog,
  emptyFilters,
  type CatalogVideo,
} from '@/features/browse/catalog';

// Fixture counts, replaced by refresh. These rows are not a production seed.

const now = new Date('2026-12-03T00:00:00.000Z');
const fresh = '2026-12-02T00:00:00.000Z';

function video(
  title: string,
  views: number,
  likes: number,
  tags: CatalogVideo['tags'],
  extras: Partial<CatalogVideo> = {},
): CatalogVideo {
  return {
    id: extras.id ?? '11111111-1111-4111-8111-111111111111',
    title,
    thumbnailUrl: null,
    youtubeId: 'abcdefghijk',
    creatorName: extras.creatorName ?? 'Fixture kitchen',
    status: 'published',
    viewCount: views,
    likeCount: likes,
    fetchedAt: fresh,
    saveCount: extras.saveCount ?? 0,
    tags,
    ...extras,
  };
}

const butter = video(
  'Butter chicken',
  2_000_000,
  50_000,
  [
    { kind: 'ingredient', name: 'chicken', isDisplay: false },
    { kind: 'ingredient', name: 'rice', isDisplay: false },
    { kind: 'cuisine', name: 'indian', isDisplay: false },
    { kind: 'dish', name: 'butter chicken', isDisplay: true },
  ],
  { id: '11111111-1111-4111-8111-111111111111' },
);

const chana = video(
  'Chana masala',
  3_000_000,
  90_000,
  [
    { kind: 'ingredient', name: 'chickpeas', isDisplay: false },
    { kind: 'cuisine', name: 'indian', isDisplay: false },
    { kind: 'dish', name: 'chana masala', isDisplay: true },
  ],
  { id: '22222222-2222-4222-8222-222222222222' },
);

const biryani = video(
  'Chicken biryani',
  2_000_000,
  70_000,
  [
    { kind: 'ingredient', name: 'chicken', isDisplay: false },
    { kind: 'ingredient', name: 'rice', isDisplay: false },
    { kind: 'cuisine', name: 'indian', isDisplay: false },
    { kind: 'dish', name: 'biryani', isDisplay: true },
  ],
  { id: '33333333-3333-4333-8333-333333333333' },
);

const catalog = [butter, chana, biryani];

describe('catalog sort', () => {
  test('views then likes puts biryani ahead of butter chicken', () => {
    const titles = browseCatalog(catalog, emptyFilters(), 'views', now).map(
      (item) => item.title,
    );

    expect(titles).toEqual([
      'Chana masala',
      'Chicken biryani',
      'Butter chicken',
    ]);
  });

  test('the same view count uses likes, and ignores save counts', () => {
    const savedButter = { ...butter, saveCount: 40 };
    const titles = browseCatalog(
      [savedButter, biryani],
      emptyFilters(),
      'views',
      now,
    ).map((item) => item.title);

    expect(titles).toEqual(['Chicken biryani', 'Butter chicken']);
  });

  test('most saved ignores view counts', () => {
    const titles = browseCatalog(
      [
        { ...chana, saveCount: 1 },
        { ...biryani, saveCount: 3 },
      ],
      emptyFilters(),
      'saves',
      now,
    ).map((item) => item.title);

    expect(titles).toEqual(['Chicken biryani', 'Chana masala']);
  });

  test('best match counts pantry chips, then title', () => {
    const filters = { ...emptyFilters(), pantry: ['chicken', 'rice'] };
    const titles = browseCatalog(catalog, filters, 'match', now).map(
      (item) => item.title,
    );

    expect(titles.slice(0, 2)).toEqual(['Butter chicken', 'Chicken biryani']);
  });

  test('a metric older than 30 days is excluded', () => {
    const stale = {
      ...chana,
      viewCount: 9_000_000,
      fetchedAt: '2026-11-02T23:59:59.000Z',
    };
    const titles = browseCatalog(
      [stale, butter],
      emptyFilters(),
      'views',
      now,
    ).map((item) => item.title);

    expect(titles).toEqual(['Butter chicken']);
  });

  test('a metric from exactly 30 days ago stays', () => {
    const edge = { ...chana, fetchedAt: '2026-11-03T00:00:00.000Z' };
    const titles = browseCatalog([edge], emptyFilters(), 'views', now).map(
      (item) => item.title,
    );

    expect(titles).toEqual(['Chana masala']);
  });

  test('search reads the in-memory catalog', () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const filters = {
      ...emptyFilters(),
      ingredient: ['chicken'],
      cuisine: ['indian'],
      search: 'biryani',
    };
    const titles = browseCatalog(catalog, filters, 'views', now).map(
      (item) => item.title,
    );

    expect(titles).toEqual(['Chicken biryani']);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
