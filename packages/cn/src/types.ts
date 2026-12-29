/** tailwind-merge `twJoin`/`twMerge` argument shape (strings + nested arrays) */
export type ClassNameValue =
  ClassNameArray | string | null | undefined | 0 | 0n | false;
export type ClassNameArray = readonly ClassNameValue[];

/** clsx argument shape (adds numbers and object syntax) */
export type ClassValue =
  | ClassArray
  | ClassDictionary
  | string
  | number
  | bigint
  | null
  | boolean
  | undefined;
export type ClassArray = ClassValue[];
export interface ClassDictionary {
  // matches clsx's Record<string, any> for drop-in type parity
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [id: string]: any;
}
