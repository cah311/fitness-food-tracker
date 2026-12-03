import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { Screen } from '@/components/Screen';
import { useRequireUser } from '@/features/auth/useRequireUser';
import {
  cardTitle,
  cuisineName,
  labelCase,
  type CatalogVideo,
} from '@/features/browse/catalog';
import {
  CATALOG_FAILURE,
  RECIPE_MISSING,
  SAVE_LATER,
  VIDEO_UNAVAILABLE,
} from '@/features/browse/messages';
import { useVideo } from '@/features/browse/useCatalog';
import { YouTubePlayer } from '@/features/browse/YouTubePlayer';
import { openOnYouTube } from '@/features/browse/youtube';

type VideoScreenProps = {
  id: string;
};

export function VideoScreen({ id }: VideoScreenProps) {
  const query = useVideo(id);
  const requireUser = useRequireUser();
  const [notice, setNotice] = useState<string | null>(null);

  if (query.isLoading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  if (query.isError) {
    return (
      <Screen>
        <ErrorState
          message={CATALOG_FAILURE}
          onRetry={() => {
            void query.refetch();
          }}
        />
      </Screen>
    );
  }

  const video = query.data ?? null;

  return (
    <Screen>
      <VideoDetailBody
        video={video}
        notice={notice}
        onBack={goBack}
        onWatch={() => {
          if (video) {
            void openOnYouTube(video.youtubeId);
          }
        }}
        onSave={() => {
          const result = requireUser();

          if (result.status === 'ready') {
            setNotice(SAVE_LATER);
          }
        }}
      />
    </Screen>
  );
}

function goBack() {
  if (router.canGoBack()) {
    router.back();
    return;
  }

  router.replace('/browse');
}

type VideoDetailBodyProps = {
  video: CatalogVideo | null;
  notice: string | null;
  onBack: () => void;
  onWatch: () => void;
  onSave: () => void;
};

export function VideoDetailBody({
  video,
  notice,
  onBack,
  onWatch,
  onSave,
}: VideoDetailBodyProps) {
  const unavailable = video == null || video.status === 'unavailable';
  const title = video ? cardTitle(video) : 'Video';
  const cuisine = video ? cuisineName(video) : null;

  return (
    <ScrollView contentContainerClassName="pb-8">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack}
        className="min-h-hit justify-center"
      >
        <Text className="text-base font-semibold text-accent dark:text-accentDark">
          Back
        </Text>
      </Pressable>
      <Text
        accessibilityRole="header"
        className="mt-2 text-3xl font-bold text-ink dark:text-inkDark"
      >
        {title}
      </Text>
      {video ? (
        <Text className="mt-2 text-base text-muted dark:text-mutedDark">
          {video.creatorName}
        </Text>
      ) : null}
      {cuisine ? (
        <Text className="mt-1 text-base text-ink dark:text-inkDark">
          {cuisine}
        </Text>
      ) : null}
      {unavailable ? (
        <Text className="mt-6 text-base text-ink dark:text-inkDark">
          {VIDEO_UNAVAILABLE}
        </Text>
      ) : video ? (
        <View className="mt-6">
          <YouTubePlayer youtubeId={video.youtubeId} />
        </View>
      ) : null}
      {video ? (
        <View className="mt-4">
          <Button
            label="Watch on YouTube"
            accessibilityLabel="Watch on YouTube"
            onPress={onWatch}
          />
        </View>
      ) : null}
      {video && video.tags.length > 0 ? (
        <View className="mt-6">
          {video.tags.map((tag) => (
            <Text
              key={`${tag.kind}-${tag.name}`}
              className="mt-1 text-base text-ink dark:text-inkDark"
            >
              {labelCase(tag.kind)} · {labelCase(tag.name)}
            </Text>
          ))}
        </View>
      ) : null}
      {video ? (
        <Text className="mt-6 text-base text-muted dark:text-mutedDark">
          {RECIPE_MISSING}
        </Text>
      ) : null}
      {video ? (
        <View className="mt-4">
          <Button
            label="Save"
            accessibilityLabel="Save"
            variant="secondary"
            onPress={onSave}
          />
          {notice ? (
            <Text className="mt-3 text-base text-muted dark:text-mutedDark">
              {notice}
            </Text>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}
