import { USE_MOCK } from "./env";
export const CATEGORIES = [
  "Hackathons",
  "Programming",
  "Artificial Intelligence",
  "Cybersecurity",
  "Business",
  "Entrepreneurship",
  "Design",
  "Robotics",
  "Workshops",
  "Other",
];

export const MODES = USE_MOCK
  ? ["Online", "On-site"]
  : ["Online", "Onsite", "Hybrid"];

export const DEADLINE_OPTIONS = [
  { value: "", label: "Any deadline" },
  { value: "7", label: "Within 7 days" },
  { value: "30", label: "Within 30 days" },
];

export const SORT_OPTIONS = [
  { value: "deadline", label: "Deadline (soonest)" },
  { value: "newest", label: "Newest first" },
  { value: "name", label: "Name (A-Z)" },
];
export const INTERESTS = [
  "Artificial Intelligence",
  "Web Development",
  "Mobile Development",
  "Data Science",
  "Cybersecurity",
  "Cloud Computing",
  "Game Development",
  "Design",
  "Robotics",
  "Business",
  "Entrepreneurship",
];

export const SKILLS = [
  "JavaScript",
  "React",
  "Node.js",
  "Python",
  "Java",
  "C++",
  "SQL",
  "Figma",
  "Machine Learning",
  "AWS",
  "Public Speaking",
  "Project Management",
];

export const ROLE_HOME = {
  student: "/student/dashboard",
  organizer: "/organizer/dashboard",
  admin: "/admin/dashboard",
};
export const MAX_CERT_MB = USE_MOCK ? 1 : 5; // mock mode stores files in the browser, so it stays small
export const CERT_TYPES = ["application/pdf", "image/png", "image/jpeg"];
