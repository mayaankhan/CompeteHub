import axios from "axios";
import api from "./api";

const enc = encodeURIComponent;

// The UI reads certificate.dataUrl as "the address the browser can display".
// In mock mode that is a data: URL, in real mode it is the temporary signed S3 URL.
function normalize(achievement) {
  return {
    ...achievement,
    certificate: achievement.certificate
      ? { ...achievement.certificate, dataUrl: achievement.certificate.url }
      : null,
  };
}

// Upload flow:
//  1. Ask OUR backend for a short-lived pre-signed S3 upload URL
//  2. PUT the file straight to S3 (it never passes through the Express server)
//  3. Send only the S3 "key" to the backend together with the achievement
async function prepareCertificate(certificate) {
  if (!certificate) return null;

  // Existing certificate that is already stored in S3: keep it
  if (certificate.key) {
    return {
      key: certificate.key,
      name: certificate.name,
      type: certificate.type,
    };
  }

  const { data } = await api.post("/uploads/certificate-url", {
    fileName: certificate.name,
    contentType: certificate.type,
  });

  const blob = await (await fetch(certificate.dataUrl)).blob();
  try {
    // Plain axios on purpose: the pre-signed URL must NOT get our Authorization header
    await axios.put(data.uploadUrl, blob, {
      headers: { "Content-Type": certificate.type },
    });
  } catch {
    throw new Error("Could not upload the certificate. Please try again.");
  }
  return { key: data.key, name: certificate.name, type: certificate.type };
}

async function buildPayload(form) {
  return {
    competitionName: form.competitionName.trim(),
    date: form.date,
    result: form.result.trim(),
    description: form.description.trim(),
    certificate: await prepareCertificate(form.certificate),
  };
}

export async function getAchievements() {
  const { data } = await api.get("/students/me/achievements");
  return data.map(normalize);
}

export async function addAchievement(form) {
  const { data } = await api.post(
    "/students/me/achievements",
    await buildPayload(form),
  );
  return normalize(data);
}

export async function updateAchievement(id, form) {
  const { data } = await api.put(
    `/students/me/achievements/${enc(id)}`,
    await buildPayload(form),
  );
  return normalize(data);
}

export async function deleteAchievement(id) {
  await api.delete(`/students/me/achievements/${enc(id)}`);
}
