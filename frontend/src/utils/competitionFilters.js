import { getDaysLeft } from "./dateUtils";
import { extractOrganizerName } from "./normalizeBackend";

function sortCompetitions(list, sort) {
  const sorted = [...list];
  if (sort === "name") {
    sorted.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  } else if (sort === "newest") {
    sorted.sort(
      (a, b) =>
        new Date(b.submittedAt || b.createdAt || 0) -
        new Date(a.submittedAt || a.createdAt || 0),
    );
  } else {
    // Deadline: open competitions first (soonest first), closed ones last
    sorted.sort((a, b) => {
      const da = getDaysLeft(a.deadline) ?? Number.MAX_SAFE_INTEGER;
      const db = getDaysLeft(b.deadline) ?? Number.MAX_SAFE_INTEGER;
      if (da < 0 !== db < 0) return da < 0 ? 1 : -1;
      return da - db;
    });
  }
  return sorted;
}

export function filterCompetitions(list, search, filters) {
  const term = (search || "").trim().toLowerCase();

  const filtered = (Array.isArray(list) ? list : []).filter((c) => {
    const title = (c.title || "").toLowerCase();
    const organizer = extractOrganizerName(c.organizer).toLowerCase();
    if (term && !title.includes(term) && !organizer.includes(term)) {
      return false;
    }
    if (filters.category && c.category !== filters.category) return false;
    if (filters.mode && c.mode !== filters.mode) return false;
    if (filters.deadline) {
      const days = getDaysLeft(c.deadline);
      if (days === null || days < 0 || days > Number(filters.deadline)) {
        return false;
      }
    }
    return true;
  });

  return sortCompetitions(filtered, filters.sort);
}
