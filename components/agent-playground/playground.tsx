import type { EventId } from "./house";
import Street from "./street";
import "./playground.css";

/** The street, dressed for the day the page was rendered. The page passes the day in, so the street is in the HTML. */
export default function Playground({ event }: { event: EventId }) {
  return <Street event={event} />;
}
