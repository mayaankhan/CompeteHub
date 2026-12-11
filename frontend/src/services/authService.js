import { USE_MOCK } from "../config/env";
import * as mock from "./authService.mock";
import * as real from "./authService.real";

const impl = USE_MOCK ? mock : real;

export const { login, register, getMe, forgotPassword, resetPassword } = impl;
