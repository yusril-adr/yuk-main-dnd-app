// Formats an ISO date in the cron job's own time zone and locale
export function formatCronDate(
  value: string,
  timeZone: string,
  locale: string,
): string {
  const options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
  };

  try {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(
      new Date(value),
    );
  } catch {
    return new Intl.DateTimeFormat(locale, options).format(new Date(value));
  }
}
