import { z } from 'zod';

export const tagKindSchema = z.enum(['ingredient', 'cuisine', 'dish']);

export const catalogTagSchema = z.object({
  kind: tagKindSchema,
  name: z.string().min(1),
  isDisplay: z.boolean(),
});

export const catalogVideoSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1),
  thumbnailUrl: z.string().nullable(),
  youtubeId: z.string().length(11),
  creatorName: z.string().min(1),
  status: z.enum(['published', 'unavailable']),
  viewCount: z.number().nullable(),
  likeCount: z.number().nullable(),
  fetchedAt: z.string().nullable(),
  saveCount: z.number(),
  tags: z.array(catalogTagSchema),
});
