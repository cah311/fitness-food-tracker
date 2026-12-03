import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { youtubeEmbedUrl } from '@/features/browse/youtube';

type YouTubePlayerProps = {
  youtubeId: string;
};

/**
 * Expo SDK 58 documents `react-native-webview` as the view for web content.
 * This loads YouTube's embed player. The app does not fetch a media file.
 */
export function YouTubePlayer({ youtubeId }: YouTubePlayerProps) {
  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9 }}>
      <WebView
        accessibilityLabel="YouTube player"
        source={{ uri: youtubeEmbedUrl(youtubeId) }}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        style={{ flex: 1 }}
      />
    </View>
  );
}
