import { getDaysLeft } from "./dateUtils";

function sortCompetitions(list, sort) {
  const sorted = [...list];
  if (sort === "name") {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === "newest") {
    sorted.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  } else {
    // Deadline: open competitions first (soonest first), closed ones last
    sorted.sort((a, b) => {
      const da = getDaysLeft(a.deadline);
      const db = getDaysLeft(b.deadline);
      if (da < 0 !== db < 0) return da < 0 ? 1 : -1;
      return da - db;
    });
  }
  return sorted;
}

export function filterCompetitions(list, search, filters) {
  const term = search.trim().toLowerCase();

  const filtered = list.filter((c) => {
    if (
      term &&
      !c.title.toLowerCase().includes(term) &&
      !c.organizer.toLowerCase().includes(term)
    ) {
      return false;
    }
    if (filters.category && c.category !== filters.category) return false;
    if (filters.mode && c.mode !== filters.mode) return false;
    if (filters.deadline) {
      const days = getDaysLeft(c.deadline);
      if (days < 0 || days > Number(filters.deadline)) return false;
    }
    return true;
  });

  return sortCompetitions(filtered, filters.sort);
}
