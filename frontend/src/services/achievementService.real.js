
import api from "./api";

const enc = encodeURIComponent;

// Preserve the certificate display format used by the existing UI.
function normalize(achievement) {
  return {
    ...achievement,
    certificate: achievement.certificate
      ? {
          ...achievement.certificate,
          dataUrl: achievement.certificate.url,
        }
      : null,
  };
}

function buildPayload(form) {
  return {
    competitionName: form.competitionName.trim(),
    date: form.date,
    result: form.result.trim(),
    description: form.description.trim(),
  };
}

// Convert the selected certificate into a File for multipart upload.
async function uploadCertificate(id, certificate) {
  if (!certificate?.dataUrl) return;

  const blob = await (await fetch(certificate.dataUrl)).blob();
  const file = new File(
    [blob],
    certificate.name || "certificate",
    { type: certificate.type || blob.type },
  );

  const formData = new FormData();
  formData.append("certificate", file);

  await api.post(
    `/achievements/${enc(id)}/certificate`,
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    },
  );
}

export async function getAchievements() {
  const { data } = await api.get("/achievements");
  return (data.data || []).map(normalize);
}

export async function addAchievement(form) {
  const { data } = await api.post("/achievements", buildPayload(form));

  const achievement = data.data;

  if (form.certificate?.dataUrl) {
    await uploadCertificate(achievement.id, form.certificate);
  }

  return normalize(achievement);
}

export async function updateAchievement(id, form) {
  const { data } = await api.put(
    `/achievements/${enc(id)}`,
    buildPayload(form),
  );

  const achievement = data.data;

  if (form.certificate?.dataUrl) {
    await uploadCertificate(id, form.certificate);
  }

  return normalize(achievement);
}

export async function deleteAchievement(id) {
  await api.delete(`/achievements/${enc(id)}`);
}
