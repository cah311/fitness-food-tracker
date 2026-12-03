import { useLocalSearchParams } from 'expo-router';

import { VideoScreen } from '@/features/browse/VideoScreen';

export default function VideoRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const videoId = Array.isArray(id) ? id[0] : (id ?? '');

  return <VideoScreen id={videoId} />;
}
