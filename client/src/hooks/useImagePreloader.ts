import { useState, useEffect, useCallback } from 'react';

export type ImageLoadState = 'loading' | 'loaded' | 'error';

export interface PreloadResult {
  url: string;
  status: ImageLoadState;
}

export interface UseImagePreloaderReturn {
  loadingState: ImageLoadState;
  preloadResults: Map<string, ImageLoadState>;
  isImageLoaded: (url: string) => boolean;
  hasImageError: (url: string) => boolean;
  loadProgress: number;
}

/**
 * Hook to preload images and track their loading state.
 * 
 * This hook preloads all images in parallel and tracks their loading state.
 * The browser automatically caches loaded images, so subsequent requests will
 * use the cached version for instant display.
 * 
 * Features:
 * - Parallel image preloading using Promise.all()
 * - Error handling with graceful fallback
 * - Loading progress tracking
 * - Automatic browser caching
 * 
 * @param urls - Array of image URLs to preload
 * @returns Object with loading state and helper functions
 */

export function useImagePreloader(urls: string[]): UseImagePreloaderReturn {
  const [loadingState, setLoadingState] = useState<ImageLoadState>('loading');
  const [preloadResults, setPreloadResults] = useState<Map<string, ImageLoadState>>(new Map());
  const [loadProgress, setLoadProgress] = useState(0);

  useEffect(() => {
    // Deduplicate URLs to avoid redundant requests
    const uniqueUrls = Array.from(new Set(urls));
    
    if (uniqueUrls.length === 0) {
      setLoadingState('loaded');
      return;
    }

    // Reset progress at the start of each preload cycle
    setLoadProgress(0);

    // Cleanup guard to prevent React warnings on unmount
    let isCancelled = false;

    const results = new Map<string, ImageLoadState>();
    let loadedCount = 0;
    let hasError = false;

    const preloadImage = (url: string): Promise<PreloadResult> => {
      return new Promise((resolve) => {
        const img = new Image();
        
        img.onload = () => {
          loadedCount++;
          if (!isCancelled) {
            setLoadProgress(Math.round((loadedCount / uniqueUrls.length) * 100));
          }
          resolve({ url, status: 'loaded' });
        };
        
        img.onerror = () => {
          loadedCount++;
          hasError = true;
          if (!isCancelled) {
            setLoadProgress(Math.round((loadedCount / uniqueUrls.length) * 100));
          }
          resolve({ url, status: 'error' });
        };
        
        img.src = url;
      });
    };

    const preloadAllImages = async () => {
      if (!isCancelled) {
        setLoadingState('loading');
      }
      
      const preloadPromises = uniqueUrls.map((url) => {
        results.set(url, 'loading');
        return preloadImage(url);
      });

      const completedResults = await Promise.all(preloadPromises);
      
      completedResults.forEach(({ url, status }) => {
        results.set(url, status);
      });

      if (!isCancelled) {
        setPreloadResults(new Map(results));
        setLoadingState(hasError ? 'error' : 'loaded');
      }
    };

    preloadAllImages();

    // Cleanup function to prevent state updates after unmount
    return () => {
      isCancelled = true;
    };
  }, [urls.join(',')]);

  const isImageLoaded = useCallback(
    (url: string) => preloadResults.get(url) === 'loaded',
    [preloadResults]
  );

  const hasImageError = useCallback(
    (url: string) => preloadResults.get(url) === 'error',
    [preloadResults]
  );

  return {
    loadingState,
    preloadResults,
    isImageLoaded,
    hasImageError,
    loadProgress,
  };
}
