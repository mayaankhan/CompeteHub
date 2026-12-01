// TEMPORARY mock "database" for competitions, shared by student, organizer and admin.
// It stores only the CHANGES made on top of mock/competitions.js:
//   added   = competitions created by organizers
//   patches = edits / status changes (by competition id)
//   removed = ids of deleted competitions
import { mockCompetitions } from "./competitions";
import { readJSON, writeJSON } from "../utils/storage";

const KEY = "ch_competition_changes";
const emptyChanges = { added: [], patches: {}, removed: [] };

const readChanges = () => ({ ...emptyChanges, ...readJSON(KEY, emptyChanges) });

export function getAllCompetitions() {
  const { added, patches, removed } = readChanges();
  return [...added, ...mockCompetitions]
    .filter((c) => !removed.includes(c.id))
    .map((c) => (patches[c.id] ? { ...c, ...patches[c.id] } : c));
}

export function addCompetition(competition) {
  const changes = readChanges();
  writeJSON(KEY, { ...changes, added: [competition, ...changes.added] });
}

export function patchCompetition(id, patch) {
  const changes = readChanges();
  writeJSON(KEY, {
    ...changes,
    patches: { ...changes.patches, [id]: { ...changes.patches[id], ...patch } },
  });
}

export function removeCompetition(id) {
  const changes = readChanges();
  writeJSON(KEY, {
    ...changes,
    added: changes.added.filter((c) => c.id !== id),
    removed: [...changes.removed, id],
  });
}
