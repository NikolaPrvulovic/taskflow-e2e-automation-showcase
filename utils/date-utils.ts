/** Returns today's date as YYYY-MM-DD */
export const today = (): string => new Date().toISOString().slice(0, 10);

/** Returns a date N days from now as YYYY-MM-DD */
export const daysFromNow = (n: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Formats an ISO date string to a human-readable date */
export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
