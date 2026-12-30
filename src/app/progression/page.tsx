import { getAllResources } from "@/data/resources";
import { ProgressionClient } from "./ProgressionClient";

export default function ProgressionPage() {
  // Only what the list shows: the full resources hold every quiz of the site
  const resources = getAllResources().map(({ slug, title, type, level, subject }) => ({ slug, title, type, level, subject }));
  return <ProgressionClient resources={resources} />;
}
