import { randomInt } from 'node:crypto';

/** Generate an account identifier such as ACC-20261130-4821. */
export function generateAccountId(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const suffix = String(randomInt(0, 10000)).padStart(4, '0');
  return `ACC-${year}${month}${day}-${suffix}`;
}
