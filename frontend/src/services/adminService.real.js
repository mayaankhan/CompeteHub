import api from "./api";
import { buildCompetitionPayload } from "../utils/competitionPayload";

const enc = encodeURIComponent;

export async function getAdminSummary() {
  const { data } = await api.get("/admin/stats");
  return data;
}

export async function getAllCompetitionsAdmin() {
  const { data } = await api.get("/admin/competitions");
  return data;
}

export async function getCompetitionByIdAdmin(id) {
  const { data } = await api.get(`/admin/competitions/${enc(id)}`);
  return data;
}

export async function getPendingSubmissions() {
  const { data } = await api.get("/admin/submissions", {
    params: { status: "pending" },
  });
  return data;
}

export async function approveSubmission(id) {
  await api.patch(`/admin/competitions/${enc(id)}/approve`);
}

export async function rejectSubmission(id, reason = "") {
  await api.patch(`/admin/competitions/${enc(id)}/reject`, {
    reason: reason.trim(),
  });
}

export async function updateCompetitionAsAdmin(id, form) {
  const { data } = await api.put(
    `/admin/competitions/${enc(id)}`,
    buildCompetitionPayload(form),
  );
  return data;
}

export async function removeCompetitionAsAdmin(id) {
  await api.delete(`/admin/competitions/${enc(id)}`);
}
