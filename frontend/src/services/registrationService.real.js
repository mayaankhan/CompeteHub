import api from "./api";

const enc = encodeURIComponent;

/* ---------- Saved ---------- */
export async function getSavedIds() {
  const { data } = await api.get("/students/me/saved");
  return data.map((c) => c.id);
}

export async function getSavedCompetitions() {
  const { data } = await api.get("/students/me/saved");
  return data;
}

export async function saveCompetition(id) {
  await api.post("/students/me/saved", { competitionId: id });
}

export async function removeSaved(id) {
  await api.delete(`/students/me/saved/${enc(id)}`);
}

/* ---------- Registrations ---------- */
export async function getRegistrations() {
  const { data } = await api.get("/students/me/registrations");
  return data;
}

export async function getRegistrationStatus(id) {
  const { data } = await api.get("/students/me/registrations");
  return data.find((r) => r.competitionId === id)?.status || null;
}

export async function registerForCompetition(id) {
  await api.post("/students/me/registrations", { competitionId: id });
  return "registered";
}

export async function markCompleted(id) {
  await api.patch(`/students/me/registrations/${enc(id)}`, {
    status: "completed",
  });
}

export async function unregister(id) {
  await api.delete(`/students/me/registrations/${enc(id)}`);
}

/* ---------- Reminders and dashboard ---------- */
export async function getDeadlineReminders(days = 7) {
  const { data } = await api.get("/students/me/reminders", {
    params: { days },
  });
  return data;
}

export async function getDashboardSummary() {
  const { data } = await api.get("/students/me/dashboard");
  return data;
}

/* ---------- Email notification subscriptions ---------- */

export async function getReminderStatus() {
  const { data } = await api.get("/reminders/status");
  return data.data;
}

export async function subscribeToReminders() {
  const { data } = await api.post("/reminders/subscribe");
  return data;
}

export async function unsubscribeFromReminders() {
  await api.delete("/reminders/subscribe");
}
