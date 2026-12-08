// The shared package uses kebab-case ("mais-velho", "find-bug") and Prisma
// enums use SCREAMING_SNAKE_CASE. These two helpers are the only place where
// the formats meet.
export function toDbEnum<T extends string>(value: string): T {
  return value.replaceAll("-", "_").toUpperCase() as T;
}

export function fromDbEnum<T extends string>(value: string): T {
  return value.toLowerCase().replaceAll("_", "-") as T;
}
