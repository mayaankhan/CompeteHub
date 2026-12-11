// Future endpoints (Stage 7):
//   GET/POST/PUT/DELETE /students/me/achievements
//   Certificates: ask the backend for a pre-signed S3 upload URL, upload the file
//   directly to S3, then save the returned file key with the achievement.
import {
  readJSON,
  writeJSON,
  userKey,
  logActivity,
  wait,
} from "../utils/storage";
// import api from "./api";

const storageKey = () => userKey("achievements");

function saveList(list) {
  try {
    writeJSON(storageKey(), list);
  } catch {
    throw new Error("Browser storage is full. Try a smaller certificate file.");
  }
}

function cleanData(data) {
  return {
    competitionName: data.competitionName.trim(),
    date: data.date,
    result: data.result.trim(),
    description: data.description.trim(),
    certificate: data.certificate || null,
  };
}

export async function getAchievements() {
  await wait();
  return readJSON(storageKey(), []).sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );
}

export async function addAchievement(data) {
  await wait(300);
  const item = {
    id: `a${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...cleanData(data),
  };
  saveList([item, ...readJSON(storageKey(), [])]);
  logActivity(`Added "${item.competitionName}" to your portfolio`);
  return item;
}

export async function updateAchievement(id, data) {
  await wait(300);
  const list = readJSON(storageKey(), []);
  let updated = null;
  const newList = list.map((a) => {
    if (a.id !== id) return a;
    updated = { ...a, ...cleanData(data) };
    return updated;
  });
  if (!updated) throw new Error("Achievement not found.");
  saveList(newList);
  return updated;
}

export async function deleteAchievement(id) {
  await wait(250);
  saveList(readJSON(storageKey(), []).filter((a) => a.id !== id));
}

export async function getCertificateBlob(id) {
  const item = readJSON(storageKey(), []).find((a) => a.id === id);
  if (!item?.certificate?.dataUrl) {
    throw new Error("Certificate not found.");
  }
  const blob = await (await fetch(item.certificate.dataUrl)).blob();
  return {
    blob,
    contentType: item.certificate.type || blob.type,
    filename: item.certificate.name || `certificate-${id}`,
  };
}
