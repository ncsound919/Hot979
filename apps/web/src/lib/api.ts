import { Capacitor } from '@capacitor/core';

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').trim();

/**
 * Base URL for the Express API. Empty on the web (same origin) and overridable
 * for the Android build, where the WebView origin is https://localhost.
 */
export const API_BASE = RAW_BASE.replace(/\/+$/, '');

/**
 * The Wire only makes sense when /api is reachable. In a native build an empty
 * base points at the WebView itself, so the tab is hidden instead of failing.
 */
export const NEWS_ENABLED = API_BASE.length > 0 || !Capacitor.isNativePlatform();

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}
