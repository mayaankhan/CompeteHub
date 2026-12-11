// Future endpoints (Stage 7):
//   GET/POST/DELETE /students/me/saved
//   GET/POST/PATCH/DELETE /students/me/registrations
//   GET /students/me/reminders
//   GET /students/me/dashboard
import { getAllCompetitions } from "../mock/competitionStore";
import {
  readJSON,
  writeJSON,
  userKey,
  logActivity,
  wait,
} from "../utils/storage";
import { getDaysLeft } from "../utils/dateUtils";
// import api from "./api";

const approvedList = () =>
  getAllCompetitions().filter((c) => c.status === "approved");
const findCompetition = (id) => approvedList().find((c) => c.id === id);

const readSaved = () => readJSON(userKey("saved"), []);
const readRegistrations = () => readJSON(userKey("registrations"), []);

/* ---------- Saved ---------- */

export async function getSavedIds() {
  await wait(150);
  return readSaved();
}

export async function getSavedCompetitions() {
  await wait();
  return readSaved()
    .map((id) => findCompetition(id))
    .filter(Boolean);
}

export async function saveCompetition(id) {
  await wait(150);
  const saved = readSaved();
  if (!saved.includes(id)) {
    writeJSON(userKey("saved"), [id, ...saved]);
    logActivity(`Saved "${findCompetition(id)?.title}"`);
  }
}

export async function removeSaved(id) {
  await wait(150);
  writeJSON(
    userKey("saved"),
    readSaved().filter((s) => s !== id),
  );
}

/* ---------- Registrations ---------- */

export async function getRegistrationStatus(id) {
  await wait(150);
  return (
    readRegistrations().find((r) => r.competitionId === id)?.status || null
  );
}

export async function getRegistrations() {
  await wait();
  return readRegistrations()
    .map((r) => ({ ...r, competition: findCompetition(r.competitionId) }))
    .filter((r) => r.competition);
}

export async function registerForCompetition(id) {
  await wait(250);
  const registrations = readRegistrations();
  if (!registrations.some((r) => r.competitionId === id)) {
    const entry = {
      competitionId: id,
      status: "registered",
      registeredAt: new Date().toISOString(),
    };
    writeJSON(userKey("registrations"), [entry, ...registrations]);
    logActivity(`Registered for "${findCompetition(id)?.title}"`);
  }
  return "registered";
}

export async function markCompleted(id) {
  await wait(250);
  const updated = readRegistrations().map((r) =>
    r.competitionId === id
      ? { ...r, status: "completed", completedAt: new Date().toISOString() }
      : r,
  );
  writeJSON(userKey("registrations"), updated);
  logActivity(`Completed "${findCompetition(id)?.title}"`);
}

export async function unregister(id) {
  await wait(250);
  writeJSON(
    userKey("registrations"),
    readRegistrations().filter((r) => r.competitionId !== id),
  );
}

/* ---------- Deadline reminders ---------- */
// Competitions the student saved, has NOT registered for, and that close soon.

function buildReminders(days) {
  const registeredIds = readRegistrations().map((r) => r.competitionId);
  return readSaved()
    .map((id) => findCompetition(id))
    .filter(Boolean)
    .filter((c) => !registeredIds.includes(c.id))
    .filter((c) => {
      const left = getDaysLeft(c.deadline);
      return left >= 0 && left <= days;
    })
    .sort((a, b) => getDaysLeft(a.deadline) - getDaysLeft(b.deadline));
}

export async function getDeadlineReminders(days = 7) {
  await wait(200);
  return buildReminders(days);
}

/* ---------- Dashboard ---------- */

export async function getDashboardSummary() {
  await wait();
  const registrations = readRegistrations().filter((r) =>
    findCompetition(r.competitionId),
  );
  return {
    availableCount: approvedList().filter((c) => getDaysLeft(c.deadline) >= 0)
      .length,
    savedCount: readSaved().filter((id) => findCompetition(id)).length,
    registeredCount: registrations.filter((r) => r.status === "registered")
      .length,
    completedCount: registrations.filter((r) => r.status === "completed")
      .length,
    upcomingDeadlines: buildReminders(14),
    recentActivity: readJSON(userKey("activity"), []).slice(0, 6),
  };
}

/* ---------- Email notification subscriptions ---------- */

const readReminderStatus = () =>
  readJSON(userKey("reminder_subscription"), {
    subscribed: false,
    pendingConfirmation: false,
  });

export async function getReminderStatus() {
  await wait(150);
  return readReminderStatus();
}

export async function subscribeToReminders() {
  await wait(250);

  const status = {
    subscribed: false,
    pendingConfirmation: true,
  };

  writeJSON(userKey("reminder_subscription"), status);

  return {
    success: true,
    message:
      "Confirmation email sent. Click the link in it to start receiving reminders",
    data: status,
  };
}

export async function unsubscribeFromReminders() {
  await wait(250);

  writeJSON(userKey("reminder_subscription"), {
    subscribed: false,
    pendingConfirmation: false,
  });
}
