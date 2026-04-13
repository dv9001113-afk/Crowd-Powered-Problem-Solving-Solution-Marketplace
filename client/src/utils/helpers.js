/**
 * Format a date string into a relative or absolute human-readable form.
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Format a deadline date, showing urgency color info.
 */
export function formatDeadline(dateStr) {
  if (!dateStr) return { text: 'No deadline', urgent: false, passed: false };
  const date = new Date(dateStr);
  const now = new Date();
  const diffDay = Math.ceil((date - now) / 86400000);

  if (diffDay < 0) return { text: 'Expired', urgent: false, passed: true };
  if (diffDay === 0) return { text: 'Due today', urgent: true, passed: false };
  if (diffDay <= 3) return { text: `${diffDay}d left`, urgent: true, passed: false };
  return { text: `${diffDay}d left`, urgent: false, passed: false };
}

/**
 * Truncate text to maxLen characters with ellipsis.
 */
export function truncate(str, maxLen = 120) {
  if (!str) return '';
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen).trim() + '…';
}

/**
 * Format large numbers (1200 → 1.2k).
 */
export function formatNumber(num) {
  if (num === undefined || num === null) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
}

/**
 * Get initials from a name string.
 */
export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Difficulty badge color map.
 */
export const difficultyColors = {
  beginner: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  intermediate: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  advanced: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  expert: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

/**
 * Status badge color map.
 */
export const statusColors = {
  open: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  closed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  archived: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500',
};

/**
 * Extract error message from Axios error.
 */
export function getErrorMsg(err) {
  if (!err) return 'Something went wrong';
  if (err?.message === 'Network Error' || err?.code === 'ERR_NETWORK') {
    return 'Network error: could not reach the API server. Please make sure the backend is running.';
  }
  return err?.response?.data?.message || err?.message || 'Something went wrong';
}
