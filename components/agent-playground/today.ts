import type { EventId } from "./house";

/** What the house dresses for on a given day. Its own file so the server page can call it: house.ts is client-only. */
export const eventToday = (d = new Date()): EventId => (d.getMonth() === 11 && d.getDate() <= 26 ? "christmas" : "everyday");
