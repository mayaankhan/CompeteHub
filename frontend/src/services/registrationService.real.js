import api from "./api";
import {
  normalizeCompetition,
  normalizeDeadline,
  normalizeRegistration,
} from "../utils/normalizeBackend";

const enc = encodeURIComponent;

/* ---------- Saved competitions ---------- */
export async function getSavedIds() {
  const { data } = await api.get("/saved-competitions");
  return (data.data?.savedCompetitions || []).map((entry) => entry.competitionId);
}

export async function getSavedCompetitions() {
  const { data } = await api.get("/saved-competitions");
  return (data.data?.savedCompetitions || [])
    .map((entry) => normalizeCompetition(entry.competition))
    .filter(Boolean);
}

export async function saveCompetition(id) {
  await api.post("/saved-competitions", { competitionId: id });
}

export async function removeSaved(id) {
  await api.delete(`/saved-competitions/${enc(id)}`);
}

/* ---------- Registrations ---------- */
export async function getRegistrations() {
  const { data } = await api.get("/registrations");
  return (data.data?.registrations || []).map(normalizeRegistration);
}

export async function getRegistrationStatus(id) {
  const list = await getRegistrations();
  return list.find((r) => r.competitionId === id)?.status || null;
}

export async function registerForCompetition(id) {
  const { data } = await api.post("/registrations", { competitionId: id });
  return normalizeRegistration(data.data?.registration)?.status || "registered";
}

export async function markCompleted(id) {
  const { data } = await api.patch(`/registrations/${enc(id)}`, {
    status: "Completed",
  });
  return normalizeRegistration(data.data?.registration);
}

// Backend cancels registrations via PATCH status = "Cancelled" (no DELETE endpoint).
export async function unregister(id) {
  const { data } = await api.patch(`/registrations/${enc(id)}`, {
    status: "Cancelled",
  });
  return normalizeRegistration(data.data?.registration);
}

/* ---------- Deadline reminders and dashboard ---------- */
export async function getDeadlineReminders(days = 7) {
  const { data } = await api.get("/deadlines/upcoming", {
    params: { days },
  });
  return (data.data?.deadlines || []).map(normalizeDeadline);
}

export async function getDashboardSummary() {
  const [compRes, savedList, registrations, upcomingDeadlines] = await Promise.all([
    api.get("/competitions", { params: { limit: 1, upcoming: true } }),
    getSavedCompetitions(),
    getRegistrations(),
    getDeadlineReminders(14),
  ]);

  const availableCount = compRes.data?.data?.pagination?.total ?? 0;
  const registeredCount = registrations.filter((r) => r.status === "registered").length;
  const completedCount = registrations.filter((r) => r.status === "completed").length;

  return {
    availableCount,
    savedCount: savedList.length,
    registeredCount,
    completedCount,
    upcomingDeadlines,
    recentActivity: [],
  };
}

/* ---------- Email notification subscriptions ---------- */
export async function getReminderStatus() {
  const { data } = await api.get("/reminders/status");
  return data.data;
}

export async function subscribeToReminders() {
  const { data } = await api.post("/reminders/subscribe");
  return {
    data: data.data,
    message: data.message,
  };
}

export async function unsubscribeFromReminders() {
  await api.delete("/reminders/subscribe");
}
