import api from "./api";
import {
  normalizeCompetition,
  normalizeRecommendation,
} from "../utils/normalizeBackend";

const enc = encodeURIComponent;

// Fetch all approved pages so Browse search/filter/counts cover every approved competition.
export async function getApprovedCompetitions(params = {}) {
  const all = [];
  let page = 1;
  let totalPages;

  do {
    const { data } = await api.get("/competitions", {
      params: { limit: 50, ...params, page },
    });
    const payload = data.data || {};
    const items = payload.competitions || [];
    all.push(...items.map(normalizeCompetition));
    totalPages = payload.pagination?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return all;
}

export async function getCompetitionById(id) {
  const { data } = await api.get(`/competitions/${enc(id)}`);
  return normalizeCompetition(data.data?.competition || data.data);
}

export async function getRecommendedCompetitions() {
  const { data } = await api.get("/recommendations", {
    params: { limit: 20 },
  });
  return (data.data?.recommendations || []).map(normalizeRecommendation);
}
