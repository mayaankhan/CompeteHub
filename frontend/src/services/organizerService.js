
// Future endpoints (Stage 7):
//   GET    /organizer/stats
//   GET    /organizer/competitions
//   GET    /organizer/competitions/:id
//   POST   /organizer/competitions        (backend must force status = "pending")
//   PUT    /organizer/competitions/:id
//   DELETE /organizer/competitions/:id
import {
  getAllCompetitions,
  addCompetition,
  patchCompetition,
  removeCompetition,
} from "../mock/competitionStore";
import { getCurrentUser, wait, logPlatformActivity } from "../utils/storage";
// import api from "./api";

function requireUser() {
  const user = getCurrentUser();
  if (!user) throw new Error("You must be logged in.");
  return user;
}

const mine = (user) => getAllCompetitions().filter((c) => c.organizerId === user.id);

function findMine(id, user) {
  const item = mine(user).find((c) => c.id === id);
  if (!item) throw new Error("Submission not found.");
  return item;
}

const sortNewest = (list) =>
  [...list].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

export function cleanData(data) {
  const online = data.mode === "Online";
  return {
    title: data.title.trim(),
    organizer: data.organizer.trim(),
    category: data.category,
    mode: data.mode,
    location: online ? "Online" : data.location.trim(),
    prize: data.prize.trim(),
    deadline: data.deadline,
    startDate: data.startDate,
    endDate: data.endDate,
    topics: data.topics,
    requiredSkills: data.requiredSkills,
    eligibility: data.eligibility.trim(),
    description: data.description.trim(),
    registrationUrl: data.registrationUrl.trim(),
  };
}

export async function getMySubmissions() {
  await wait();
  return sortNewest(mine(requireUser()));
}

export async function getSubmissionById(id) {
  await wait(300);
  return findMine(id, requireUser());
}

export async function submitCompetition(data) {
  await wait(500);
  const user = requireUser();
  const competition = {
    id: `c${Date.now()}`,
    organizerId: user.id,
    organizerEmail: user.email,
    ...cleanData(data),
    status: "pending", // always Pending when first submitted
    rejectionReason: null,
    submittedAt: new Date().toISOString(),
  };
  addCompetition(competition);
  logPlatformActivity(`${user.name} submitted "${competition.title}"`);
  return competition;
}

export async function updateSubmission(id, data) {
  await wait(500);
  const user = requireUser();
  const existing = findMine(id, user);
  if (existing.status === "approved") {
    throw new Error("Approved competitions can't be edited here. Please contact an admin.");
  }
  const patch = {
    ...cleanData(data),
    status: "pending", // an edited or resubmitted competition is reviewed again
    rejectionReason: null,
  };
  if (existing.status === "rejected") patch.submittedAt = new Date().toISOString();
  patchCompetition(id, patch);
  logPlatformActivity(
    `${user.name} ${existing.status === "rejected" ? "resubmitted" : "updated"} "${patch.title}"`
  );
  return { ...existing, ...patch };
}

export async function deleteSubmission(id) {
  await wait(300);
  const user = requireUser();
  const existing = findMine(id, user);
  if (existing.status === "approved") {
    throw new Error("Approved competitions can't be withdrawn here. Please contact an admin.");
  }
  removeCompetition(id);
  logPlatformActivity(`${user.name} withdrew "${existing.title}"`);
}

export async function getOrganizerSummary() {
  await wait();
  const list = sortNewest(mine(requireUser()));
  const count = (status) => list.filter((c) => c.status === status).length;
  return {
    total: list.length,
    pending: count("pending"),
    approved: count("approved"),
    rejected: count("rejected"),
    recent: list.slice(0, 5),
    needsAttention: list.filter((c) => c.status === "rejected"),
  };
}
