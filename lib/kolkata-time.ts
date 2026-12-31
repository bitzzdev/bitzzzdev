const timeZone = "Asia/Kolkata";

const yearFormatter = new Intl.DateTimeFormat("en-IN", { timeZone, year: "numeric" });
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone,
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatKolkataYear(time: number): string {
  return yearFormatter.format(time);
}

export function formatKolkataDate(time: number): string {
  return dateFormatter.format(time);
}

export function millisecondsUntilKolkataMidnight(time: number): number {
  // Kolkata uses UTC+05:30 year-round.
  const day = 24 * 60 * 60 * 1000;
  const offset = (5 * 60 + 30) * 60 * 1000;
  return day - ((time + offset) % day);
}
