import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Linking from 'expo-linking';
import type { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BrowseCatalogView } from '@/features/browse/BrowseCatalog';
import type { CatalogVideo } from '@/features/browse/catalog';
import { VideoDetailBody } from '@/features/browse/VideoScreen';
import { openOnYouTube } from '@/features/browse/youtube';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
    canGoBack: () => false,
  },
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
    canGoBack: () => false,
  }),
}));

jest.mock('react-native-webview', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } =
    jest.requireActual<typeof import('react-native')>('react-native');

  return {
    WebView: () =>
      React.createElement(View, { accessibilityLabel: 'YouTube player' }),
  };
});

jest.mock('expo-linking', () => ({
  openURL: jest.fn(() => Promise.resolve(true)),
}));

const now = new Date('2026-12-03T00:00:00.000Z');

const initialMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function renderBrowse(ui: ReactNode) {
  return render(
    <SafeAreaProvider initialMetrics={initialMetrics}>{ui}</SafeAreaProvider>,
  );
}

const video: CatalogVideo = {
  id: '33333333-3333-4333-8333-333333333333',
  title: 'Chicken biryani',
  thumbnailUrl: null,
  youtubeId: 'abcdefghijk',
  creatorName: 'Fixture kitchen',
  status: 'published',
  viewCount: 2_000_000,
  likeCount: 70_000,
  fetchedAt: '2026-12-02T00:00:00.000Z',
  saveCount: 0,
  tags: [
    { kind: 'ingredient', name: 'chicken', isDisplay: false },
    { kind: 'cuisine', name: 'indian', isDisplay: false },
    { kind: 'dish', name: 'biryani', isDisplay: true },
  ],
};

describe('browse directory', () => {
  test('an empty catalog says nothing is published', async () => {
    await renderBrowse(
      <BrowseCatalogView
        videos={[]}
        loading={false}
        error={false}
        onRetry={() => undefined}
        onOpen={() => undefined}
        now={now}
      />,
    );

    expect(screen.getByText('No videos are published yet.')).toBeTruthy();
    expect(screen.getByLabelText('Views on YouTube')).toBeTruthy();
    expect(screen.getByLabelText('Most saved')).toBeTruthy();
    expect(screen.getByLabelText('Best match for what you have')).toBeTruthy();
  });

  test('a card opens the video', async () => {
    const onOpen = jest.fn();
    await renderBrowse(
      <BrowseCatalogView
        videos={[video]}
        loading={false}
        error={false}
        onRetry={() => undefined}
        onOpen={onOpen}
        now={now}
      />,
    );

    expect(screen.getByText('2,000,000 Views on YouTube')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Biryani by Fixture kitchen'));
    expect(onOpen).toHaveBeenCalledWith(video.id);
  });
});

describe('video playback', () => {
  test('shows the player and Watch on YouTube', async () => {
    const onWatch = jest.fn();
    await render(
      <VideoDetailBody
        video={video}
        notice={null}
        onBack={() => undefined}
        onWatch={onWatch}
        onSave={() => undefined}
      />,
    );

    expect(screen.getByLabelText('YouTube player')).toBeTruthy();
    expect(screen.getByText('The written recipe is not up yet.')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Watch on YouTube'));
    expect(onWatch).toHaveBeenCalled();
  });

  test('hides the player when the video is unavailable', async () => {
    await render(
      <VideoDetailBody
        video={{ ...video, status: 'unavailable' }}
        notice={null}
        onBack={() => undefined}
        onWatch={() => undefined}
        onSave={() => undefined}
      />,
    );

    expect(screen.queryByLabelText('YouTube player')).toBeNull();
    expect(
      screen.getByText('This video is no longer available on YouTube.'),
    ).toBeTruthy();
  });

  test('Watch on YouTube opens the https watch url', async () => {
    await openOnYouTube('abcdefghijk');
    expect(Linking.openURL).toHaveBeenCalledWith(
      'https://www.youtube.com/watch?v=abcdefghijk',
    );
  });
});
