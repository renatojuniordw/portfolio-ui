/**
 * IDs determinísticos de uma seção extra do case: a âncora pública fica na
 * `<section>` e o heading recebe um ID próprio para `aria-labelledby`.
 */
export function extraSectionIds(projectId: string, sectionId: string | null | undefined, index: number) {
  const anchor = sectionId ?? `${projectId}-secao-${index + 1}`;
  return { anchor, heading: `${anchor}-heading` };
}
