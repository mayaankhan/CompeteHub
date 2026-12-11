import { USE_MOCK } from "../config/env";
import * as mock from "./competitionService.mock";
import * as real from "./competitionService.real";

const impl = USE_MOCK ? mock : real;

export const {
  getApprovedCompetitions,
  getCompetitionById,
  getRecommendedCompetitions,
} = impl;
