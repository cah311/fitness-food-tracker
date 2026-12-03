import { View } from 'react-native';

import { youtubeEmbedUrl } from '@/features/browse/youtube';

type YouTubePlayerProps = {
  youtubeId: string;
};

/** The same YouTube embed, as an iframe. WebView has no web build in SDK 58. */
export function YouTubePlayer({ youtubeId }: YouTubePlayerProps) {
  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, overflow: 'hidden' }}>
      <iframe
        title="YouTube player"
        src={youtubeEmbedUrl(youtubeId)}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        style={{ border: 0, width: '100%', height: '100%' }}
      />
    </View>
  );
}
