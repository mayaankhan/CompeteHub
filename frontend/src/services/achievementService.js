import { USE_MOCK } from "../config/env";
import * as mock from "./achievementService.mock";
import * as real from "./achievementService.real";

const impl = USE_MOCK ? mock : real;

export const {
  getAchievements,
  addAchievement,
  updateAchievement,
  deleteAchievement,
  getCertificateBlob,
} = impl;
