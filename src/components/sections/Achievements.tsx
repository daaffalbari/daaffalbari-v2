import { achievements, education } from "@/lib/data";
import { Recognition } from "../JournalPages";

export function Achievements() {
  return <Recognition awards={achievements} degree={education} />;
}
