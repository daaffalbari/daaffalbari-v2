import { Universe } from "@/components/lab/Universe";
import { getAllProjects } from "@/lib/projects";
import { mapProjects } from "@/lib/universe.mjs";

export const metadata = {
  title: "Engineering Universe — Daffa Albari",
  description: "Explore how projects connect through engineering problems, technologies and teams.",
};

export default async function UniversePage() {
  return <Universe stars={mapProjects(await getAllProjects())} />;
}
