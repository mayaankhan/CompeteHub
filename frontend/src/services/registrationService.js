import { USE_MOCK } from "../config/env";
import * as mock from "./registrationService.mock";
import * as real from "./registrationService.real";

const impl = USE_MOCK ? mock : real;

export const {
  getSavedIds,
  getSavedCompetitions,
  saveCompetition,
  removeSaved,
  getRegistrationStatus,
  getRegistrations,
  registerForCompetition,
  markCompleted,
  unregister,
  getDeadlineReminders,
  getDashboardSummary,
  getReminderStatus,
  subscribeToReminders,
  unsubscribeFromReminders,
} = impl;
