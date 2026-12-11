/** Joins class names, skipping empty ones. */
export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
