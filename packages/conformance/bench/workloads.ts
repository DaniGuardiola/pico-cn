import { createPick, createRandom } from "../random.ts";

const random = createRandom(0xc0ffee);
const pick = createPick(random);

const typical = [
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  "bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2",
  "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
  "text-muted-foreground text-sm",
  "font-semibold leading-none tracking-tight",
  "absolute right-4 top-4 rounded-sm opacity-70 transition-opacity",
  "fixed inset-0 z-50 bg-black/80",
  "grid gap-4 py-4",
  "flex flex-col space-y-1.5",
  "p-6 pt-0",
  "text-lg font-semibold",
  "mr-2 h-4 w-4",
  "h-px w-full bg-border",
  "px-2 py-1 text-xs",
  "w-full p-4 md:p-6 lg:px-8",
];

const variants = [
  "hover:",
  "focus:",
  "md:",
  "lg:",
  "dark:",
  "group-hover:",
  "data-[state=open]:",
  "aria-checked:",
];

const classes = [
  "p-1",
  "px-2",
  "m-3",
  "w-4",
  "text-lg",
  "bg-red-500",
  "flex",
  "rounded-md",
  "border-2",
  "gap-2",
  "shadow-lg",
  "opacity-50",
  "z-10",
  "top-1",
  "inset-x-2",
];

const vocabulary = [
  "flex",
  "inline-flex",
  "grid",
  "block",
  "items-center",
  "items-start",
  "justify-between",
  "justify-center",
  "gap-1",
  "gap-2",
  "gap-4",
  "p-1",
  "p-2",
  "p-4",
  "px-2",
  "px-3",
  "px-4",
  "py-1",
  "py-2",
  "rounded",
  "rounded-md",
  "rounded-lg",
  "border",
  "border-input",
  "bg-background",
  "bg-primary",
  "bg-accent",
  "text-sm",
  "text-xs",
  "text-lg",
  "font-medium",
  "font-semibold",
  "text-muted-foreground",
  "text-primary-foreground",
  "shadow-sm",
  "shadow",
  "transition-colors",
  "hover:bg-accent",
  "hover:text-white",
  "focus:ring-2",
  "md:flex-row",
  "md:p-6",
  "dark:bg-gray-900",
  "w-full",
  "h-10",
  "h-9",
  "opacity-50",
  "underline",
  "truncate",
  "overflow-hidden",
  "relative",
  "absolute",
];

const bases = [
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
  "absolute right-4 top-4 rounded-sm opacity-70 transition-opacity",
  "grid gap-4 py-4",
  "p-6 pt-0",
  "text-lg font-semibold leading-none tracking-tight",
  "fixed inset-0 z-50 bg-black/80",
  "mr-2 h-4 w-4",
];
const componentVariants = [
  "bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2",
  "border border-input bg-background hover:bg-accent",
  "text-muted-foreground text-sm",
  "px-2 py-1 text-xs",
  "w-full p-4 md:p-6",
  "bg-destructive text-destructive-foreground",
  "underline-offset-4 hover:underline",
  "h-9 rounded-md px-3",
];
const extras = [
  "opacity-50 pointer-events-none",
  "ring-2 ring-ring ring-offset-2",
  "bg-accent text-accent-foreground",
  "border-primary",
];

/** Each workload is a list of calls, made in order and then repeated. */
export type Calls = (string | false)[][];

const longStrings = Array.from({ length: 64 }, () =>
  Array.from({ length: 30 }, () => {
    const prefix = Array.from({ length: Math.floor(random() * 3) }, () =>
      pick(variants),
    ).join("");
    return prefix + pick(classes);
  }).join(" "),
);

const uniqueStrings = Array.from(
  { length: 50_000 },
  (_, i) =>
    `${Array.from({ length: 3 + Math.floor(random() * 9) }, () => pick(vocabulary)).join(" ")} z-${i}`,
);

const arbitraryValues = Array.from(
  { length: 50_000 },
  (_, i) =>
    `w-[${i}px] h-[${i * 2}px] bg-[#${(i % 4096).toString(16).padStart(3, "0")}] ` +
    `translate-x-[${i % 100}%] p-[${i % 50}rem] text-[${10 + (i % 20)}px] ` +
    `m-[calc(100%-${i}px)] rounded-[${i % 24}px]`,
);

const single = (strings: string[]): Calls => strings.map((string) => [string]);

export const workloads: Record<string, Calls> = {
  "component call, cn(base, variant, condition && extra)": Array.from(
    { length: 24 },
    (_, i) => [
      `${bases[i % bases.length]} z-${i}`,
      componentVariants[i % componentVariants.length]!,
      i % 3 !== 2 && extras[i % extras.length]!,
    ],
  ),
  "16 short strings, repeated": single(typical),
  "64 long strings, repeated": single(longStrings),
  "257 strings, repeated": single(uniqueStrings.slice(0, 257)),
  "1,500 strings, repeated": single(uniqueStrings.slice(0, 1500)),
  "8,000 strings, repeated": single(uniqueStrings.slice(0, 8000)),
  "50,000 strings, server rendering": single(uniqueStrings),
  "50,000 strings with arbitrary values": single(arbitraryValues),
};
