export const SESSION = 120;
export function clockAt(start: number, purchases: number[], now: number) {
  const end = start + SESSION * 1000;
  const seconds = Math.max(0, Math.min(SESSION, Math.ceil((end - now) / 1000)));
  const earned = purchases.reduce((sum, bought) =>
    sum + Math.max(0, Math.floor((Math.min(now,end) - bought) / 1000)), 0);
  return { seconds, earned };
}
