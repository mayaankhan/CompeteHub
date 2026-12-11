import api from "./api";
import {
  normalizeCompetition,
  toCompetitionApiPayload,
} from "../utils/normalizeBackend";

const enc = encodeURIComponent;

async function fetchAllPages(url, params = {}) {
  const all = [];
  let page = 1;
  let totalPages;

  do {
    const { data } = await api.get(url, {
      params: { limit: 50, ...params, page },
    });
    const payload = data.data || {};
    all.push(...(payload.competitions || []).map(normalizeCompetition));
    totalPages = payload.pagination?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return all;
}

export async function getAllCompetitionsAdmin() {
  return fetchAllPages("/admin/competitions");
}

export async function getCompetitionByIdAdmin(id) {
  const competitions = await getAllCompetitionsAdmin();
  const competition = competitions.find(
    (item) => String(item.id) === String(id),
  );

  if (!competition) {
    throw new Error("Competition not found.");
  }

  return competition;
}

export async function getPendingSubmissions() {
  const items = await fetchAllPages("/admin/competitions/pending");
  // Oldest first for the review queue
  return [...items].reverse();
}

export async function getAdminSummary() {
  const competitions = await getAllCompetitionsAdmin();
  const pendingList = competitions.filter((c) => c.status === "pending");
  const approved = competitions.filter((c) => c.status === "approved").length;
  const rejected = competitions.filter((c) => c.status === "rejected").length;

  return {
    totalCompetitions: competitions.length,
    pending: pendingList.length,
    approved,
    rejected,
    pendingQueue: [...pendingList].reverse().slice(0, 5),
    totalUsers: null,
    students: null,
    organizers: null,
    admins: null,
    recentActivity: [],
    statsPartial: true,
  };
}

export async function approveSubmission(id) {
  await api.patch(`/admin/competitions/${enc(id)}/approve`);
}

export async function rejectSubmission(id, reason = "") {
  const trimmedReason = reason.trim();

  if (!trimmedReason) {
    throw new Error("Please provide a rejection reason.");
  }

  await api.patch(`/admin/competitions/${enc(id)}/reject`, {
    reason: trimmedReason,
  });
}

export async function updateCompetitionAsAdmin(id, form) {
  const { data } = await api.put(
    `/competitions/${enc(id)}`,
    toCompetitionApiPayload(form),
  );
  return normalizeCompetition(data.data?.competition || data.data);
}

export async function removeCompetitionAsAdmin(id) {
  await api.delete(`/competitions/${enc(id)}`);
}
