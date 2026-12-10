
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

export async function getMySubmissions() {
  const { data } = await api.get("/competitions/my-submissions");
  return data.data;
}

export async function getSubmissionById(id) {
  const { data } = await api.get("/competitions/my-submissions");

  const competitions = data.data.competitions || [];
  const submission = competitions.find(
    (competition) => String(competition.id) === String(id),
  );

  if (!submission) {
    throw new Error("Competition submission not found.");
  }

  return submission;
}

export async function submitCompetition(form) {
  const { data } = await api.post("/competitions", toApiPayload(form));
  return data.data;
}

export async function updateSubmission(id, form) {
  const { data } = await api.put(
    `/competitions/${enc(id)}`,
    toApiPayload(form),
  );
  return data.data;
}

export async function deleteSubmission(id) {
  await api.delete(`/competitions/${enc(id)}`);
}

export async function getOrganizerSummary() {
  throw new Error(
    "Organizer statistics are currently unavailable because the backend does not provide this feature.",
  );
}
