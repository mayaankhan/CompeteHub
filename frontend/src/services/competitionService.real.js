
import api from "./api";

// The server decides what a student may see: only approved competitions.
export async function getApprovedCompetitions() {
  const { data } = await api.get("/competitions");
  return data.data;
}

export async function getCompetitionById(id) {
  const { data } = await api.get(`/competitions/${encodeURIComponent(id)}`);
  return data.data;
}

export async function getRecommendedCompetitions() {
  const { data } = await api.get("/recommendations");
  return data.data;
}
