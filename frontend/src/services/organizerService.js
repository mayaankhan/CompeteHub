import { USE_MOCK } from "../config/env";
import * as mock from "./organizerService.mock";
import * as real from "./organizerService.real";

const impl = USE_MOCK ? mock : real;

export const {
  getMySubmissions,
  getSubmissionById,
  submitCompetition,
  updateSubmission,
  deleteSubmission,
  getOrganizerSummary,
} = impl;
