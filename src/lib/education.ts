import type { HubEducation } from "@/lib/hub/types";

type Course = HubEducation["educations"][number];

/** "Pós-graduação …, Software Architecture" + "FIAP - Faculdade X" → "Software Architecture (FIAP)". */
export const courseLabel = (c: Course) =>
  `${c.degree.split(", ").pop()} (${c.institution.split(" - ")[0]}${c.inProgress ? ", em andamento" : ""})`;
