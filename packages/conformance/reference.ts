import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** What pico-cn is compared with. */
export const reference = (...inputs: ClassValue[]): string =>
  twMerge(clsx(inputs));
