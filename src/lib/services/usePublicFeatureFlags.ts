import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabase';

/**
 * PublicFeatureFlags interface - defines the shape of the public feature flags service
 * @interface PublicFeatureFlags
 * @property {Function} isFeatureEnabled - Checks if a feature flag is enabled
 * @property {boolean} isLoading - Indicates if flags are being loaded
 * @property {string|null} error - Error message if loading fails, null if successful
 */
export interface PublicFeatureFlags {
  isFeatureEnabled: (flagKey: string) => boolean;
  isLoading: boolean;
  error: string | null;
  refreshFlags: () => void;
}

// Match the bundled public site on first paint and while the remote source is unavailable.
const bundledPublicFlags: Record<string, boolean> = {
  blog_section: true,
  work_section: true,
  case_studies_section: true,
  featured_projects_section: true,
  latest_articles_section: true,
  language_selector: true,
};

/**
 * Service hook for reading public feature flags from Supabase
 * Provides read-only access to feature flags for controlling content visibility
 * Includes sensible defaults for all critical flags to prevent site breakage
 * 
 * Available flags:
 * - blog_section: Controls visibility of the blog section
 * - work_section: Controls visibility of the work/projects section
 * - featured_projects_section: Controls featured projects on homepage
 * - latest_articles_section: Controls latest articles on homepage
 * - language_selector: Controls visibility of language selector
 * 
 * @example
 * const { isFeatureEnabled, isLoading, error } = usePublicFeatureFlags();
 * 
 * if (isFeatureEnabled('blog_section')) {
 *   return <BlogSection />;
 * }
 * 
 * if (isFeatureEnabled('featured_projects_section')) {
 *   return <FeaturedProjects />;
 * }
 * 
 * @returns {PublicFeatureFlags} Service object with flag lookup and loading state
 */
export function usePublicFeatureFlags(): PublicFeatureFlags {
  const [flags, setFlags] = useState<Record<string, boolean>>(bundledPublicFlags);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const refreshFlags = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setAttempt(previous => previous + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3000);

    async function loadFlags() {
      try {
        const { data, error } = await supabase.from('feature_flags')
          .select('flag_key, enabled')
          .abortSignal(controller.signal);
        if (error) throw error;
        if (active) setFlags(Object.fromEntries(data.map(row => [row.flag_key, row.enabled])));
      } catch (err) {
        if (!active) return;
        console.warn('Using bundled portfolio content. Feature flags unavailable.', err);
        setError(err instanceof Error ? err.message : 'Failed to load feature flags');
        // Only bundled public content is rendered while the service is unavailable.
        setFlags(bundledPublicFlags);
      } finally {
        window.clearTimeout(timer);
        if (active) setIsLoading(false);
      }
    }

    void loadFlags();
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [attempt]);

  // Check if a feature is enabled
  const isFeatureEnabled = useCallback((flagKey: string): boolean => {
    return flags[flagKey] ?? false;
  }, [flags]);

  return {
    isFeatureEnabled,
    isLoading,
    error,
    refreshFlags,
  };
}
