export function buildCompetitionPayload(data) {
  const online = data.mode === "Online";
  return {
    title: data.title.trim(),
    organizer: data.organizer.trim(),
    category: data.category,
    mode: data.mode,
    location: online ? "Online" : data.location.trim(),
    prize: data.prize.trim(),
    deadline: data.deadline,
    startDate: data.startDate,
    endDate: data.endDate,
    topics: data.topics,
    requiredSkills: data.requiredSkills,
    eligibility: data.eligibility.trim(),
    description: data.description.trim(),
    registrationUrl: data.registrationUrl.trim(),
  };
}
