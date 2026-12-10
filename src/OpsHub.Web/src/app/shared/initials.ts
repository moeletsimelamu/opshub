/** "Sipho Ndlovu" → "SN": the first letters of the first two words, for initials avatars. */
export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
