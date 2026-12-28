/** A seeded random generator (xorshift), so every run uses the same cases. */
export const createRandom = (seed: number): (() => number) => {
  let state = seed;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x100000000;
  };
};

export type Pick = <T>(list: readonly T[]) => T;

export const createPick =
  (random: () => number): Pick =>
  (list) =>
    list[Math.floor(random() * list.length)]!;
