// Future endpoints (Stage 7):
//   GET    /admin/stats
//   GET    /admin/competitions
//   GET    /admin/competitions/:id
//   GET    /admin/submissions?status=pending
//   PATCH  /admin/competitions/:id/approve
//   PATCH  /admin/competitions/:id/reject     body: { reason }
//   PUT    /admin/competitions/:id
//   DELETE /admin/competitions/:id
// The backend must verify the admin role on EVERY one of these endpoints.
import {
  getAllCompetitions,
  patchCompetition,
  removeCompetition,
} from "../mock/competitionStore";
import { mockUsers } from "../mock/users";
import {
  readJSON,
  getCurrentUser,
  getPlatformActivity,
  logPlatformActivity,
  wait,
} from "../utils/storage";
import { cleanData } from "./organizerService.mock";
// import api from "./api";

function requireAdmin() {
  const user = getCurrentUser();
  if (!user || user.role !== "admin") throw new Error("Admin access required.");
  return user;
}

function findCompetition(id) {
  const competition = getAllCompetitions().find((c) => c.id === id);
  if (!competition) throw new Error("Competition not found.");
  return competition;
}

const byNewest = (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt);
const byOldest = (a, b) => new Date(a.submittedAt) - new Date(b.submittedAt);

export async function getAdminSummary() {
  await wait();
  requireAdmin();
  const users = readJSON("ch_users", mockUsers);
  const all = getAllCompetitions();
  const count = (status) => all.filter((c) => c.status === status).length;
  const roleCount = (role) => users.filter((u) => u.role === role).length;

  return {
    totalUsers: users.length,
    students: roleCount("student"),
    organizers: roleCount("organizer"),
    admins: roleCount("admin"),
    totalCompetitions: all.length,
    pending: count("pending"),
    approved: count("approved"),
    rejected: count("rejected"),
    pendingQueue: all
      .filter((c) => c.status === "pending")
      .sort(byOldest)
      .slice(0, 5),
    recentActivity: getPlatformActivity().slice(0, 8),
  };
}

export async function getAllCompetitionsAdmin() {
  await wait();
  requireAdmin();
  return [...getAllCompetitions()].sort(byNewest);
}

export async function getCompetitionByIdAdmin(id) {
  await wait(300);
  requireAdmin();
  return findCompetition(id);
}

// Oldest first, so submissions are reviewed in the order they arrived
export async function getPendingSubmissions() {
  await wait();
  requireAdmin();
  return getAllCompetitions()
    .filter((c) => c.status === "pending")
    .sort(byOldest);
}

export async function approveSubmission(id) {
  await wait(400);
  const admin = requireAdmin();
  const competition = findCompetition(id);
  if (competition.status !== "pending") {
    throw new Error("Only pending submissions can be approved.");
  }
  patchCompetition(id, {
    status: "approved",
    rejectionReason: null,
    reviewedAt: new Date().toISOString(),
    reviewedBy: admin.name,
  });
  logPlatformActivity(`${admin.name} approved "${competition.title}"`);
}

export async function rejectSubmission(id, reason = "") {
  await wait(400);
  const admin = requireAdmin();
  const competition = findCompetition(id);
  if (competition.status !== "pending") {
    throw new Error("Only pending submissions can be rejected.");
  }
  patchCompetition(id, {
    status: "rejected",
    rejectionReason: reason.trim() || null,
    reviewedAt: new Date().toISOString(),
    reviewedBy: admin.name,
  });
  logPlatformActivity(`${admin.name} rejected "${competition.title}"`);
}

export async function updateCompetitionAsAdmin(id, data) {
  await wait(500);
  const admin = requireAdmin();
  const competition = findCompetition(id);
  const patch = cleanData(data); // status and owner stay unchanged
  patchCompetition(id, patch);
  logPlatformActivity(`${admin.name} edited "${patch.title}"`);
  return { ...competition, ...patch };
}

export async function removeCompetitionAsAdmin(id) {
  await wait(300);
  const admin = requireAdmin();
  const competition = findCompetition(id);
  removeCompetition(id);
  logPlatformActivity(`${admin.name} removed "${competition.title}"`);
}
