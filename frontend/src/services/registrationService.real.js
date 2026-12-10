
import api from "./api";

const enc = encodeURIComponent;

/* ---------- Saved competitions ---------- */
export async function getSavedIds() {
  const { data } = await api.get("/saved-competitions");
  return (data.data || []).map((c) => c.id);
}

export async function getSavedCompetitions() {
  const { data } = await api.get("/saved-competitions");
  return data.data;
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
  return data.data;
}

export async function getRegistrationStatus(id) {
  const { data } = await api.get("/registrations");
  return (data.data || []).find((r) => r.competitionId === id)?.status || null;
}

export async function registerForCompetition(id) {
  const { data } = await api.post("/registrations", { competitionId: id });
  return data.data;
}

export async function markCompleted() {
  throw new Error(
    "Marking a registration as completed is currently unavailable through the backend.",
  );
}

export async function unregister() {
  throw new Error(
    "Unregistering from a competition is currently unavailable because the backend does not provide this operation.",
  );
}

/* ---------- Deadline reminders and dashboard ---------- */
export async function getDeadlineReminders(days = 7) {
  const { data } = await api.get("/deadlines/upcoming", {
    params: { days },
  });
  return data.data;
}

export async function getDashboardSummary() {
  throw new Error(
    "The student dashboard summary endpoint is unavailable. Dashboard data must be assembled from supported endpoints.",
  );
}

/* ---------- Email notification subscriptions ---------- */
export async function getReminderStatus() {
  const { data } = await api.get("/reminders/status");
  return data.data;
}

export async function subscribeToReminders() {
  const { data } = await api.post("/reminders/subscribe");
  return data.data;
}

export async function unsubscribeFromReminders() {
  await api.delete("/reminders/subscribe");
}
