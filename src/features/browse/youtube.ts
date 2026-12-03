import * as Linking from 'expo-linking';

/** YouTube's own embed player. The app does not download the video file. */
export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube.com/embed/${youtubeId}?playsinline=1`;
}

export function youtubeWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export function openOnYouTube(youtubeId: string): Promise<true> {
  return Linking.openURL(youtubeWatchUrl(youtubeId));
}
