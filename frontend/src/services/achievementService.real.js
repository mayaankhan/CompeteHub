import api from "./api";
import {
  normalizeAchievement,
  toBackendIsoDate,
} from "../utils/normalizeBackend";

const enc = encodeURIComponent;

function buildPayload(form) {
  const payload = {
    competitionName: (form.competitionName || "").trim(),
    competitionDate: toBackendIsoDate(form.date || form.competitionDate, "00:00:00.000Z"),
    result: (form.result || "").trim(),
  };
  const description = (form.description || "").trim();
  if (description) {
    payload.description = description;
  }
  return payload;
}

async function uploadCertificate(id, certificate) {
  if (!certificate?.dataUrl) return null;

  const blob = await (await fetch(certificate.dataUrl)).blob();
  const file = new File(
    [blob],
    certificate.name || "certificate",
    { type: certificate.type || blob.type },
  );

  const formData = new FormData();
  formData.append("certificate", file);

  const { data } = await api.post(`/achievements/${enc(id)}/certificate`, formData, {
    headers: {
      "Content-Type": undefined,
    },
  });

  return data.data?.achievement || null;
}

export async function getAchievements() {
  const { data } = await api.get("/achievements");
  return (data.data?.achievements || []).map(normalizeAchievement);
}

export async function addAchievement(form) {
  const { data } = await api.post("/achievements", buildPayload(form));
  let achievement = data.data?.achievement || data.data;

  if (form.certificate?.dataUrl) {
    const updated = await uploadCertificate(achievement.achievementId || achievement.id, form.certificate);
    if (updated) achievement = updated;
  }

  return normalizeAchievement(achievement);
}

export async function updateAchievement(id, form) {
  const { data } = await api.put(`/achievements/${enc(id)}`, buildPayload(form));
  let achievement = data.data?.achievement || data.data;

  if (form.certificate?.dataUrl && !form.certificate?.isExisting) {
    const updated = await uploadCertificate(id, form.certificate);
    if (updated) achievement = updated;
  }

  return normalizeAchievement(achievement);
}

export async function deleteAchievement(id) {
  await api.delete(`/achievements/${enc(id)}`);
}

export async function getCertificateBlob(id, download = false) {
  const response = await api.get(`/achievements/${enc(id)}/certificate`, {
    params: download ? { download: "true" } : undefined,
    responseType: "blob",
  });

  const disposition = response.headers?.["content-disposition"] || "";
  const match = /filename="?([^"]+)"?/i.exec(disposition);

  return {
    blob: response.data,
    contentType: response.headers?.["content-type"] || response.data?.type || "application/pdf",
    filename: match ? match[1] : `certificate-${id}`,
  };
}
