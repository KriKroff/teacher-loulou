import type { Resource, SchoolLevel, Subject } from "@/types";

// Import all resource registries
import { resources as francais4e } from "./4e/francais";
import { resources as svt4e } from "./4e/svt";
import { resources as physiqueChimie4e } from "./4e/physique-chimie";
import { resources as histoireGeo4e } from "./4e/histoire-geo";
import { resources as espagnol4e } from "./4e/espagnol";
import { resources as mathematiques4e } from "./4e/mathematiques";
import { resources as anglais4e } from "./4e/anglais";
import { resources as francais3e } from "./3e/francais";
import { resources as physiqueChimie3e } from "./3e/physique-chimie";
import { resources as svt3e } from "./3e/svt";
import { resources as anglais3e } from "./3e/anglais";
import { resources as technologie3e } from "./3e/technologie";
import { resources as histoireGeo3e } from "./3e/histoire-geo";
import { resources as mathematiques3e } from "./3e/mathematiques";

// Master resource list
const allResources: Resource[] = [
  ...francais4e,
  ...svt4e,
  ...physiqueChimie4e,
  ...histoireGeo4e,
  ...espagnol4e,
  ...mathematiques4e,
  ...anglais4e,
  ...francais3e,
  ...physiqueChimie3e,
  ...svt3e,
  ...anglais3e,
  ...technologie3e,
  ...histoireGeo3e,
  ...mathematiques3e,
];

export function getAllResources(): Resource[] {
  return allResources.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getResourcesByLevel(level: SchoolLevel): Resource[] {
  return allResources.filter((r) => r.level === level);
}

export function getResourcesByLevelAndSubject(
  level: SchoolLevel,
  subject: Subject
): Resource[] {
  return allResources.filter(
    (r) => r.level === level && r.subject === subject
  );
}

export function getResourceBySlug(
  level: SchoolLevel,
  subject: Subject,
  slug: string
): Resource | undefined {
  return allResources.find(
    (r) => r.level === level && r.subject === subject && r.slug === slug
  );
}

export function getRelatedResource(resource: Resource): Resource | undefined {
  if (!resource.relatedResourceSlug) return undefined;

  return allResources.find(
    (candidate) =>
      candidate.level === resource.level &&
      candidate.subject === resource.subject &&
      candidate.slug === resource.relatedResourceSlug
  );
}

export function getAvailableLevels(): SchoolLevel[] {
  const levels = new Set(allResources.map((r) => r.level));
  return Array.from(levels);
}

export function getAvailableSubjects(level: SchoolLevel): Subject[] {
  const subjects = new Set(
    allResources.filter((r) => r.level === level).map((r) => r.subject)
  );
  return Array.from(subjects);
}

export function getRecentlyAdded(count: number = 5): Resource[] {
  return getAllResources().slice(0, count);
}

/** "Spécial Brevet" resources: by level, then fiche before quiz, newest first. */
export function getBrevetResources(level?: SchoolLevel): Resource[] {
  return allResources
    .filter((r) => r.brevet && (!level || r.level === level))
    .sort(
      (a, b) =>
        a.level.localeCompare(b.level) ||
        Number(a.type === "quiz") - Number(b.type === "quiz") ||
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}
