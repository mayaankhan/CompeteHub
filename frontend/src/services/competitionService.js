// Future endpoints (Stage 7):
//   GET /competitions?status=approved
//   GET /competitions/:id
//   GET /recommendations
import { getAllCompetitions } from "../mock/competitionStore";
import { getCurrentUser, wait } from "../utils/storage";
import { getDaysLeft } from "../utils/dateUtils";
// import api from "./api";

// Students only ever see approved competitions
const approved = () =>
  getAllCompetitions().filter((c) => c.status === "approved");

export async function getApprovedCompetitions() {
  await wait();
  return approved();
}

export async function getCompetitionById(id) {
  await wait(300);
  const competition = approved().find((c) => c.id === id);
  if (!competition) throw new Error("Competition not found.");
  return competition;
}

// Simple mock matching. The real logic will live in the backend.
function scoreCompetition(competition, interests, skills) {
  const matchedTopics = competition.topics.filter((t) => interests.includes(t));
  const matchedSkills = competition.requiredSkills.filter((s) =>
    skills.includes(s),
  );
  const total = competition.topics.length + competition.requiredSkills.length;
  const match = total
    ? Math.round(((matchedTopics.length + matchedSkills.length) / total) * 100)
    : 0;

  const parts = [];
  if (matchedTopics.length)
    parts.push(`your interest in ${matchedTopics.join(", ")}`);
  if (matchedSkills.length)
    parts.push(`your ${matchedSkills.join(", ")} skills`);
  const reason = parts.length ? `Matches ${parts.join(" and ")}.` : "";

  return { ...competition, match, reason };
}

export async function getRecommendedCompetitions() {
  await wait();
  const user = getCurrentUser();
  const interests = user?.interests || [];
  const skills = user?.skills || [];

  return approved()
    .filter((c) => getDaysLeft(c.deadline) >= 0)
    .map((c) => scoreCompetition(c, interests, skills))
    .filter((c) => c.match > 0)
    .sort((a, b) => b.match - a.match);
}
