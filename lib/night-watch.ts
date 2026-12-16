// Local side objective. No question content, rewards or account state.
export const stations = ['Reef', 'Cape', 'Inlet'];
export const capacity = 5;
export const emptyCoast = [0, 0, 0];

export function current(turn: number, station: number) {
  const gain = [2, 3, 1][(station + turn) % stations.length];
  return { gain, surge: gain === 3 };
}

// Prefer a sheltered route until the player deliberately takes a risk.
export function sheltered(power: number[], turn: number) {
  return [2, 1, 3].map(gain => power.findIndex((n, j) =>
    n < capacity && current(turn, j).gain === gain
  )).find(j => j >= 0) ?? -1;
}

export function transmit(power: number[], turn: number, station: number, correct: boolean) {
  if (station < 0 || power[station] === capacity) return power;
  const { gain, surge } = current(turn, station);
  if (!correct) {
    return surge ? power.map(n => n === capacity ? n : Math.max(0, n - 1)) : power;
  }
  return power.map((n, j) => j === station ? Math.min(capacity, n + gain) : n);
}
