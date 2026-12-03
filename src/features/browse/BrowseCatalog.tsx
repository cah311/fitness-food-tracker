import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';

import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { Screen } from '@/components/Screen';
import {
  browseCatalog,
  emptyFilters,
  isFresh,
  tagOptions,
  type CatalogFilters,
  type CatalogVideo,
  type SortChoice,
  type TagKind,
} from '@/features/browse/catalog';
import { VideoCard } from '@/features/browse/VideoCard';
import {
  CATALOG_FAILURE,
  EMPTY_CATALOG,
  EMPTY_FILTER,
} from '@/features/browse/messages';
import { useCatalog } from '@/features/browse/useCatalog';

const sorts: { value: SortChoice; label: string }[] = [
  { value: 'views', label: 'Views on YouTube' },
  { value: 'saves', label: 'Most saved' },
  { value: 'match', label: 'Best match for what you have' },
];

const filterKinds: { kind: TagKind; label: string }[] = [
  { kind: 'ingredient', label: 'Ingredient' },
  { kind: 'cuisine', label: 'Cuisine' },
  { kind: 'dish', label: 'Dish' },
];

type BrowseCatalogViewProps = {
  videos: CatalogVideo[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  onOpen: (id: string) => void;
  now?: Date;
};

export function BrowseCatalog() {
  const query = useCatalog();

  return (
    <BrowseCatalogView
      videos={query.data ?? []}
      loading={query.isLoading}
      error={query.isError}
      onRetry={() => {
        void query.refetch();
      }}
      onOpen={(id) => {
        router.push(`/videos/${id}`);
      }}
    />
  );
}

export function BrowseCatalogView({
  videos,
  loading,
  error,
  onRetry,
  onOpen,
  now = new Date(),
}: BrowseCatalogViewProps) {
  const [filters, setFilters] = useState<CatalogFilters>(emptyFilters);
  const [sort, setSort] = useState<SortChoice>('views');
  const fresh = useMemo(
    () => videos.filter((video) => isFresh(video, now)),
    [videos, now],
  );
  const visible = useMemo(
    () => browseCatalog(videos, filters, sort, now),
    [videos, filters, sort, now],
  );
  const filtering =
    filters.search.trim().length > 0 ||
    filters.ingredient.length > 0 ||
    filters.cuisine.length > 0 ||
    filters.dish.length > 0;

  if (loading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <ErrorState message={CATALOG_FAILURE} onRetry={onRetry} />
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={visible}
        keyExtractor={(video) => video.id}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="pb-8"
        ListHeaderComponent={
          <View className="pb-4">
            <Text
              accessibilityRole="header"
              className="text-3xl font-bold text-ink dark:text-inkDark"
            >
              Browse
            </Text>
            <TextInput
              accessibilityLabel="Search this catalog"
              placeholder="Search this catalog"
              value={filters.search}
              onChangeText={(search) =>
                setFilters((current) => ({ ...current, search }))
              }
              autoCapitalize="none"
              autoCorrect={false}
              className="mt-4 min-h-hit rounded-card border border-line bg-surface px-4 text-base text-ink dark:border-lineDark dark:bg-surfaceDark dark:text-inkDark"
            />
            <Text className="mb-2 mt-6 text-base font-semibold text-ink dark:text-inkDark">
              Sort
            </Text>
            <View accessibilityRole="radiogroup">
              {sorts.map((option) => {
                const selected = sort === option.value;

                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityLabel={option.label}
                    accessibilityState={{ checked: selected }}
                    aria-checked={selected}
                    onPress={() => setSort(option.value)}
                    className={`mb-2 min-h-hit justify-center rounded-card px-4 ${
                      selected
                        ? 'bg-accent dark:bg-accentDark'
                        : 'border border-line dark:border-lineDark'
                    }`}
                  >
                    <Text
                      className={`text-base font-semibold ${
                        selected
                          ? 'text-accentLabel dark:text-accentLabelDark'
                          : 'text-ink dark:text-inkDark'
                      }`}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {filterKinds.map(({ kind, label }) => {
              const options = tagOptions(fresh, kind);

              if (options.length === 0) {
                return null;
              }

              return (
                <View key={kind} className="mt-4">
                  <Text className="mb-2 text-base font-semibold text-ink dark:text-inkDark">
                    {label}
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {options.map((name) => {
                      const selected = filters[kind].includes(name);

                      return (
                        <Pressable
                          key={name}
                          accessibilityRole="button"
                          accessibilityLabel={`${label} ${name}`}
                          accessibilityState={{ selected }}
                          onPress={() =>
                            setFilters((current) => ({
                              ...current,
                              [kind]: selected
                                ? current[kind].filter((item) => item !== name)
                                : [...current[kind], name],
                            }))
                          }
                          className={`min-h-hit justify-center rounded-card px-4 ${
                            selected
                              ? 'bg-accent dark:bg-accentDark'
                              : 'border border-line dark:border-lineDark'
                          }`}
                        >
                          <Text
                            className={`text-base font-semibold ${
                              selected
                                ? 'text-accentLabel dark:text-accentLabelDark'
                                : 'text-ink dark:text-inkDark'
                            }`}
                          >
                            {name.charAt(0).toUpperCase() + name.slice(1)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
            {filtering ? (
              <View className="mt-4">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear filters"
                  onPress={() => setFilters(emptyFilters())}
                  className="min-h-hit justify-center"
                >
                  <Text className="text-base font-semibold text-accent dark:text-accentDark">
                    Clear filters
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <Text className="text-base text-muted dark:text-mutedDark">
            {filtering || fresh.length > 0 ? EMPTY_FILTER : EMPTY_CATALOG}
          </Text>
        }
        renderItem={({ item }) => (
          <VideoCard video={item} now={now} onOpen={() => onOpen(item.id)} />
        )}
      />
    </Screen>
  );
}
