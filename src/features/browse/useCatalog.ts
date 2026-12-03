import { useQuery } from '@tanstack/react-query';

import { loadCatalog, loadVideo } from '@/features/browse/api';

export function useCatalog() {
  return useQuery({
    queryKey: ['catalog'],
    queryFn: loadCatalog,
  });
}

export function useVideo(id: string) {
  return useQuery({
    queryKey: ['video', id],
    queryFn: () => loadVideo(id),
    enabled: id.length > 0,
  });
}
