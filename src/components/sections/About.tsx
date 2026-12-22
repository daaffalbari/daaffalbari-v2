import { skills } from "@/lib/data";
import { Profile } from "../JournalPages";

export function About() {
  return <Profile tools={skills} />;
}
