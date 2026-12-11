import { USE_MOCK } from "../config/env";
import * as mock from "./adminService.mock";
import * as real from "./adminService.real";

const impl = USE_MOCK ? mock : real;

export const {
  getAdminSummary,
  getAllCompetitionsAdmin,
  getCompetitionByIdAdmin,
  getPendingSubmissions,
  approveSubmission,
  rejectSubmission,
  updateCompetitionAsAdmin,
  removeCompetitionAsAdmin,
} = impl;
