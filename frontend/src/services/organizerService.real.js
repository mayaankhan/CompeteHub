import api from "./api";
import {
  normalizeCompetition,
  toCompetitionApiPayload,
} from "../utils/normalizeBackend";

const enc = encodeURIComponent;

export async function getMySubmissions() {
  const { data } = await api.get("/competitions/my-submissions");
  return (data.data?.competitions || []).map(normalizeCompetition);
}

export async function getSubmissionById(id) {
  const submissions = await getMySubmissions();
  const submission = submissions.find(
    (competition) => String(competition.id) === String(id),
  );

  if (!submission) {
    throw new Error("Competition submission not found.");
  }

  return submission;
}

export async function submitCompetition(form) {
  const { data } = await api.post("/competitions", toCompetitionApiPayload(form));
  return normalizeCompetition(data.data?.competition || data.data);
}

export async function updateSubmission(id, form) {
  const { data } = await api.put(
    `/competitions/${enc(id)}`,
    toCompetitionApiPayload(form),
  );
  return normalizeCompetition(data.data?.competition || data.data);
}

export async function deleteSubmission(id) {
  await api.delete(`/competitions/${enc(id)}`);
}

export async function getOrganizerSummary() {
  const submissions = await getMySubmissions();

  const pending = submissions.filter((c) => c.status === "pending").length;
  const approved = submissions.filter((c) => c.status === "approved").length;
  const rejected = submissions.filter((c) => c.status === "rejected").length;

  return {
    total: submissions.length,
    pending,
    approved,
    rejected,
    needsAttention: submissions.filter((c) => c.status === "rejected"),
    recent: submissions.slice(0, 5),
  };
}
