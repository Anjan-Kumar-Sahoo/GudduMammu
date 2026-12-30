import { useEffect, useRef, useState } from 'react';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

interface UseGalleryRealtimeOptions {
  channelName: string;
  onSync: () => void;
  enabled?: boolean;
  pollIntervalMs?: number;
}

/**
 * Subscribes to Supabase Realtime on `guest_photos` and `photo_categories`,
 * plus a 30-second polling fallback (paused when tab is hidden), window focus,
 * visibilitychange, and network reconnect refreshes.
 *
 * Always triggers a full authorized refetch via `onSync` rather than appending
 * raw Realtime payloads.
 */
export function useGalleryRealtime({
  channelName,
  onSync,
  enabled = true,
  pollIntervalMs = 30_000,
}: UseGalleryRealtimeOptions): { isLiveConnected: boolean } {
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const onSyncRef = useRef(onSync);
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onSyncRef.current = onSync;
  }, [onSync]);

  useEffect(() => {
    if (!enabled || !isSupabaseConfigured) {
      setIsLiveConnected(false);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const scheduleSync = () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        if (!document.hidden) {
          onSyncRef.current();
        }
      }, 350);
    };

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'guest_photos' },
        scheduleSync
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'photo_categories' },
        scheduleSync
      )
      .subscribe((status) => {
        setIsLiveConnected(status === 'SUBSCRIBED');
      });

    // Polling fallback (pauses when tab is hidden)
    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        onSyncRef.current();
      }
    }, pollIntervalMs);

    const handleVisibilityOrFocus = () => {
      if (!document.hidden) {
        scheduleSync();
      }
    };

    const handleOnline = () => {
      scheduleSync();
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('online', handleOnline);

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('online', handleOnline);
      setIsLiveConnected(false);
      void supabase.removeChannel(channel);
    };
  }, [channelName, enabled, pollIntervalMs]);

  return { isLiveConnected };
}
