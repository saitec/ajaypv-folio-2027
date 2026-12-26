import toys from "./toys.json";

/** The baked pictures and where their parts go. tools/oven writes toys.json. */
export type Layer = { w: number; h: number; glow?: number };
export type MachineName = Exclude<keyof typeof toys, "scroll">; // that one is Marble.tsx
export const layers = (name: MachineName) => Object.fromEntries(Object.entries(toys[name]).filter(([k]) => k !== "info")) as Record<string, Layer>;
export { toys };
/** The room a machine takes, shadow and light included, in its own units. */
export const frame = (name: MachineName) => Object.values(layers(name)).reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a));
