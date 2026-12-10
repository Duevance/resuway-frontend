import { request } from "./client"; import { endpoints as E } from "./endpoints"; import type { GapAnalysis, RoadmapItem } from "../types";
export const careerApi = {
  gaps: (signal?: AbortSignal) => request<GapAnalysis>("GET", E.gaps, { signal }),
  roadmap: (signal?: AbortSignal) => request<RoadmapItem[]>("GET", E.roadmap, { signal }),
  addItem: (b: Pick<RoadmapItem, "title" | "skill" | "kind"> & Partial<RoadmapItem>) => request<RoadmapItem>("POST", E.roadmap, { body: b }),
  updateItem: (id: string, b: Partial<Pick<RoadmapItem, "title" | "status" | "dueAt" | "notes" | "addedToProfile">>) => request<RoadmapItem>("PATCH", E.roadmapItem(id), { body: b }),
  removeItem: (id: string) => request<void>("DELETE", E.roadmapItem(id)),
  generate: (skills?: string[]) => request<RoadmapItem[]>("POST", E.roadmapGenerate, { body: { skills } }),
};
