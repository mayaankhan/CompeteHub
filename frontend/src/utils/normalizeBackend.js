// Shared helpers that map backend DynamoDB/Express shapes into the
// consistent frontend shape used by mock and real services alike.

export function toDateInputValue(value) {
  if (!value) return "";
  const str = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

export function toBackendIsoDate(value, timePart = "23:59:59.000Z") {
  if (!value) return undefined;
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z$/.test(str)) {
    return str;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return `${str}T${timePart}`;
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? str : parsed.toISOString();
}

export function normalizeUser(user) {
  if (!user) return null;
  const id = user.userId || user.id || "";
  const name = user.fullName || user.name || "";
  return {
    ...user,
    id,
    userId: id,
    name,
    fullName: name,
    role: String(user.role || "").toLowerCase(),
    skills: Array.isArray(user.skills) ? user.skills : [],
    interests: Array.isArray(user.interests) ? user.interests : [],
  };
}

export function extractOrganizerName(organizer) {
  if (!organizer) return "Organizer";
  if (typeof organizer === "string") return organizer;
  if (typeof organizer === "object") {
    return organizer.fullName || organizer.name || "Organizer";
  }
  return "Organizer";
}

export function normalizeCompetition(c) {
  if (!c) return null;
  const id = c.competitionId || c.id || "";
  return {
    ...c,
    id,
    competitionId: id,
    organizer: extractOrganizerName(c.organizer),
    organizerId: c.organizerId || c.organizer?.userId || null,
    organizerEmail: c.organizerEmail || "",
    deadline: c.registrationDeadline || c.deadline || "",
    registrationDeadline: c.registrationDeadline || c.deadline || "",
    submittedAt: c.createdAt || c.submittedAt || "",
    createdAt: c.createdAt || c.submittedAt || "",
    status: String(c.status || "").toLowerCase(),
    location: c.location || (c.mode === "Online" ? "Online" : ""),
    prize: c.prize || "",
    topics: Array.isArray(c.topics) ? c.topics : [],
    requiredSkills: Array.isArray(c.requiredSkills) ? c.requiredSkills : [],
  };
}

export function normalizeRecommendation(rec) {
  const base = normalizeCompetition(rec?.competition || rec);
  if (!base) return null;
  return {
    ...base,
    match: typeof rec.matchScore === "number" ? rec.matchScore : rec.match,
    reason: rec.explanation || rec.reason || "",
    matchedInterests: rec.matchedInterests || [],
    matchedSkills: rec.matchedSkills || [],
    missingSkills: rec.missingSkills || [],
    isSaved: Boolean(rec.isSaved),
  };
}

export function normalizeRegistration(reg) {
  if (!reg) return null;
  return {
    ...reg,
    status: String(reg.status || "").toLowerCase(),
    competition: reg.competition ? normalizeCompetition(reg.competition) : null,
  };
}

export function normalizeDeadline(item) {
  if (!item) return null;
  const id = item.competitionId || item.id || "";
  return {
    ...item,
    id,
    competitionId: id,
    deadline: item.registrationDeadline || item.deadline || "",
    registrationDeadline: item.registrationDeadline || item.deadline || "",
  };
}

export function normalizeAchievement(achievement) {
  if (!achievement) return null;
  const id = achievement.achievementId || achievement.id || "";
  const date = achievement.competitionDate || achievement.date || "";
  const cert = achievement.certificate
    ? {
        ...achievement.certificate,
        dataUrl: achievement.certificate.dataUrl || achievement.certificate.url || "",
      }
    : null;

  return {
    ...achievement,
    id,
    achievementId: id,
    date,
    competitionDate: date,
    hasCertificate: Boolean(achievement.hasCertificate || cert),
    certificate: cert,
  };
}

export function toCompetitionApiPayload(form) {
  const payload = {
    title: (form.title || "").trim(),
    description: (form.description || "").trim(),
    category: form.category,
    mode: form.mode,
    eligibility: (form.eligibility || "").trim(),
    registrationDeadline: toBackendIsoDate(form.deadline, "23:59:59.000Z"),
    startDate: toBackendIsoDate(form.startDate, "23:59:59.000Z"),
    endDate: toBackendIsoDate(form.endDate, "23:59:59.000Z"),
    requiredSkills: Array.isArray(form.requiredSkills) ? form.requiredSkills : [],
  };

  if (form.mode !== "Online" && (form.location || "").trim()) {
    payload.location = form.location.trim();
  }

  if ((form.registrationUrl || "").trim()) {
    payload.registrationUrl = form.registrationUrl.trim();
  }

  return payload;
}
