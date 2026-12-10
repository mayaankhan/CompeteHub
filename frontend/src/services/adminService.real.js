
import api from "./api";
import { buildCompetitionPayload } from "../utils/competitionPayload";

const enc = encodeURIComponent;

// Keep only fields supported by the backend.
function toApiPayload(form) {
  const payload = buildCompetitionPayload(form);

  const {
    organizer,
    prize,
    topics,
    deadline,
    ...supportedFields
  } = payload;

  return {
    ...supportedFields,
    registrationDeadline: deadline,
  };
}

export async function getAdminSummary() {
  throw new Error(
    "Admin statistics are currently unavailable because the backend does not provide this feature.",
  );
}

export async function getAllCompetitionsAdmin() {
  const { data } = await api.get("/admin/competitions");
  return data.data;
}

export async function getCompetitionByIdAdmin(id) {
  const competitions = await getAllCompetitionsAdmin();
  const list = Array.isArray(competitions)
    ? competitions
    : competitions.competitions || [];

  const competition = list.find(
    (item) => String(item.id) === String(id),
  );

  if (!competition) {
    throw new Error("Competition not found.");
  }

  return competition;
}

export async function getPendingSubmissions() {
  const { data } = await api.get("/admin/competitions/pending");
  return data.data;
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
    toApiPayload(form),
  );
  return data.data;
}

export async function removeCompetitionAsAdmin(id) {
  await api.delete(`/competitions/${enc(id)}`);
}
