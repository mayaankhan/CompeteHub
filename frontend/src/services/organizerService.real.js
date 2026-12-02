import api from "./api";
import { buildCompetitionPayload } from "../utils/competitionPayload";

const enc = encodeURIComponent;

export async function getMySubmissions() {
  const { data } = await api.get("/organizer/competitions");
  return data;
}

export async function getSubmissionById(id) {
  const { data } = await api.get(`/organizer/competitions/${enc(id)}`);
  return data;
}

// The backend forces status = "pending" on creation
export async function submitCompetition(form) {
  const { data } = await api.post(
    "/organizer/competitions",
    buildCompetitionPayload(form),
  );
  return data;
}

export async function updateSubmission(id, form) {
  const { data } = await api.put(
    `/organizer/competitions/${enc(id)}`,
    buildCompetitionPayload(form),
  );
  return data;
}

export async function deleteSubmission(id) {
  await api.delete(`/organizer/competitions/${enc(id)}`);
}

export async function getOrganizerSummary() {
  const { data } = await api.get("/organizer/stats");
  return data;
}
