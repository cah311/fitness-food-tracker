import { Image, Pressable, Text } from 'react-native';

import {
  cardTitle,
  countsCaption,
  cuisineName,
  formatCount,
  type CatalogVideo,
} from '@/features/browse/catalog';

type VideoCardProps = {
  video: CatalogVideo;
  now: Date;
  onOpen: () => void;
};

export function VideoCard({ video, now, onOpen }: VideoCardProps) {
  const title = cardTitle(video);
  const cuisine = cuisineName(video);
  const caption = video.fetchedAt ? countsCaption(video.fetchedAt, now) : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} by ${video.creatorName}`}
      onPress={onOpen}
      className="mb-4 rounded-card border border-line bg-surface p-4 dark:border-lineDark dark:bg-surfaceDark"
    >
      {video.thumbnailUrl ? (
        <Image
          accessible={false}
          source={{ uri: video.thumbnailUrl }}
          resizeMode="cover"
          className="mb-3 h-40 w-full rounded-card"
        />
      ) : null}
      <Text className="text-lg font-semibold text-ink dark:text-inkDark">
        {title}
      </Text>
      <Text className="mt-1 text-base text-muted dark:text-mutedDark">
        {video.creatorName}
      </Text>
      {cuisine ? (
        <Text className="mt-1 text-base text-ink dark:text-inkDark">
          {cuisine}
        </Text>
      ) : null}
      {video.viewCount != null ? (
        <Text className="mt-2 text-base text-ink dark:text-inkDark">
          {formatCount(video.viewCount)} Views on YouTube
        </Text>
      ) : null}
      {video.likeCount != null ? (
        <Text className="mt-1 text-base text-ink dark:text-inkDark">
          {formatCount(video.likeCount)} Likes on YouTube
        </Text>
      ) : null}
      {caption ? (
        <Text className="mt-1 text-base text-muted dark:text-mutedDark">
          {caption}
        </Text>
      ) : null}
    </Pressable>
  );
}
