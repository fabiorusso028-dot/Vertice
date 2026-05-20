import type { TemplateItemSnapshot } from "@/lib/types/phase3";

export type SanitizeTemplateItemsResult = {
  items: TemplateItemSnapshot[];
  removedActivityLinks: number;
};

/**
 * Clears activity_id when the activity no longer exists in the org catalog.
 */
export function sanitizeTemplateItems(
  items: TemplateItemSnapshot[],
  validActivityIds: ReadonlySet<string>,
): SanitizeTemplateItemsResult {
  let removedActivityLinks = 0;

  const sanitized = items.map((item) => {
    if (!item.activity_id) {
      return item;
    }
    if (validActivityIds.has(item.activity_id)) {
      return item;
    }
    removedActivityLinks += 1;
    return { ...item, activity_id: null };
  });

  return { items: sanitized, removedActivityLinks };
}
