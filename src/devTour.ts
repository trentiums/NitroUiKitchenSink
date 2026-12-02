/**
 * Dev-only screenshot tour: when set, the app navigates here on mount (and on fast refresh).
 * Keep it `null` for normal use. Shape: [tab, screen?, params?]
 */
export const devTour: [string, string?, object?] | null = null
