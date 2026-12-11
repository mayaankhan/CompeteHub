import api from "./api";
import { normalizeUser } from "../utils/normalizeBackend";

export async function login(email, password) {
  const { data } = await api.post("/auth/login", {
    email: email.trim(),
    password,
  });

  return {
    token: data.data.token,
    user: normalizeUser(data.data.user),
  };
}

export async function register(formData) {
  const isStudent = String(formData.role || "").toLowerCase() !== "organizer";
  const payload = {
    fullName: (formData.fullName || formData.name || "").trim(),
    email: (formData.email || "").trim(),
    password: formData.password,
    confirmPassword: formData.confirmPassword,
    role: isStudent ? "Student" : "Organizer",
  };

  if (isStudent) {
    payload.skills = formData.skills || [];
    payload.interests = formData.interests || [];
  }

  const { data } = await api.post("/auth/register", payload);

  return {
    token: data.data.token,
    user: normalizeUser(data.data.user),
  };
}

export async function getMe() {
  const { data } = await api.get("/auth/me");
  return normalizeUser(data.data.user);
}

// Password reset is not supported by the current backend.
export async function forgotPassword() {
  throw new Error(
    "Password reset is currently unavailable. Please contact an administrator for assistance.",
  );
}

export async function resetPassword() {
  throw new Error(
    "Password reset is currently unavailable. Please contact an administrator for assistance.",
  );
}
