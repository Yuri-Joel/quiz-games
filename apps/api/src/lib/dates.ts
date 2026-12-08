const luandaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Luanda",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// The daily challenge changes at midnight in Luanda, not UTC.
export function luandaDay(now: Date = new Date()): string {
  return luandaDate.format(now);
}

// Prisma maps @db.Date columns to a Date at UTC midnight.
export function dayToDate(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}
