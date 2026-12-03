import { z } from 'zod';

import type { CatalogVideo } from '@/features/browse/catalog';
import { CATALOG_FAILURE } from '@/features/browse/messages';
import { getSupabaseClient } from '@/lib/supabase';
import { catalogTagSchema, catalogVideoSchema } from '@/schemas/catalog';

const countSchema = z
  .union([z.number(), z.string(), z.null()])
  .transform((value) => {
    if (value == null || value === '') {
      return null;
    }

    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  });

const tagRowSchema = z.object({
  kind: z.string(),
  name: z.string(),
});

const videoRowSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  thumbnail_url: z.string().nullable(),
  external_id: z.string(),
  status: z.enum(['draft', 'published', 'unavailable']),
  creators: z.union([
    z.object({ name: z.string() }),
    z.array(z.object({ name: z.string() })),
  ]),
  video_metrics: z
    .union([
      z.object({
        view_count: countSchema,
        like_count: countSchema,
        fetched_at: z.string().nullable(),
      }),
      z.array(
        z.object({
          view_count: countSchema,
          like_count: countSchema,
          fetched_at: z.string().nullable(),
        }),
      ),
      z.null(),
    ])
    .nullable(),
  video_tags: z
    .array(
      z.object({
        is_display: z.boolean(),
        confirmed: z.boolean(),
        tags: z.union([tagRowSchema, z.array(tagRowSchema), z.null()]),
      }),
    )
    .nullable(),
});

const CATALOG_COLUMNS = `
  id,
  title,
  thumbnail_url,
  external_id,
  status,
  creators!inner (name),
  video_metrics (view_count, like_count, fetched_at),
  video_tags (is_display, confirmed, tags (kind, name))
`;

function one<T>(value: T | T[] | null | undefined): T | null {
  if (value == null) {
    return null;
  }

  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function toVideo(
  row: z.infer<typeof videoRowSchema>,
  saveCount: number,
): CatalogVideo | null {
  if (row.status === 'draft') {
    return null;
  }

  const creator = one(row.creators);
  const metrics = one(row.video_metrics);
  const tags = (row.video_tags ?? []).flatMap((link) => {
    if (!link.confirmed) {
      return [];
    }

    const tag = one(link.tags);
    const parsed = catalogTagSchema.safeParse({
      kind: tag?.kind,
      name: tag?.name,
      isDisplay: link.is_display,
    });

    return parsed.success ? [parsed.data] : [];
  });

  const parsed = catalogVideoSchema.safeParse({
    id: row.id,
    title: row.title,
    thumbnailUrl: row.thumbnail_url,
    youtubeId: row.external_id,
    creatorName: creator?.name ?? '',
    status: row.status,
    viewCount: metrics?.view_count ?? null,
    likeCount: metrics?.like_count ?? null,
    fetchedAt: metrics?.fetched_at ?? null,
    saveCount,
    tags,
  });

  return parsed.success ? parsed.data : null;
}

async function saveCounts(): Promise<Map<string, number>> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('video_save_counts')
    .select('video_id, save_count');

  if (error) {
    throw new Error(CATALOG_FAILURE);
  }

  const counts = new Map<string, number>();

  for (const row of data ?? []) {
    const parsed = countSchema.parse(row.save_count);
    counts.set(row.video_id, parsed ?? 0);
  }

  return counts;
}

function readRows(data: unknown, counts: Map<string, number>): CatalogVideo[] {
  const rows = z.array(videoRowSchema).safeParse(data);

  if (!rows.success) {
    throw new Error(CATALOG_FAILURE);
  }

  return rows.data.flatMap((row) => {
    const video = toVideo(row, counts.get(row.id) ?? 0);
    return video ? [video] : [];
  });
}

export async function loadCatalog(): Promise<CatalogVideo[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('videos')
    .select(CATALOG_COLUMNS)
    .eq('status', 'published');

  if (error) {
    throw new Error(CATALOG_FAILURE);
  }

  return readRows(data, await saveCounts());
}

export async function loadVideo(id: string): Promise<CatalogVideo | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('videos')
    .select(CATALOG_COLUMNS)
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(CATALOG_FAILURE);
  }

  if (!data) {
    return null;
  }

  const counts = await saveCounts();
  const videos = readRows([data], counts);
  return videos[0] ?? null;
}
