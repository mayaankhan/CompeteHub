import { USE_MOCK } from "../config/env";
import * as mock from "./notificationService.mock";
import * as real from "./notificationService.real";

const impl = USE_MOCK ? mock : real;

export const { getNotifications } = impl;
