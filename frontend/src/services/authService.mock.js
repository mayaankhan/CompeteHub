import { mockUsers } from "../mock/users";
import { logPlatformActivity } from "../utils/storage";
// import api from "./api"; // used in Stage 7 when the real backend is ready

const USERS_KEY = "ch_users";
const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));

function getStoredUsers() {
  const saved = localStorage.getItem(USERS_KEY);
  return saved ? JSON.parse(saved) : mockUsers;
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Remove the password before handing a user to the rest of the app
// eslint-disable-next-line no-unused-vars
function toSafeUser({ password, ...user }) {
  return user;
}

export async function login(email, password) {
  // Real version (Stage 7): const { data } = await api.post("/auth/login", { email, password });
  await wait();
  const user = getStoredUsers().find(
    (u) =>
      u.email.toLowerCase() === email.toLowerCase() && u.password === password,
  );
  if (!user) {
    throw new Error("Incorrect email or password.");
  }
  return { token: `mock-token-${user.id}`, user: toSafeUser(user) };
}

export async function register(formData) {
  // Real version (Stage 7): await api.post("/auth/register", formData);
  await wait();
  const users = getStoredUsers();
  if (
    users.some((u) => u.email.toLowerCase() === formData.email.toLowerCase())
  ) {
    throw new Error("An account with this email already exists.");
  }
  const newUser = { id: `u${Date.now()}`, ...formData };
  delete newUser.confirmPassword;
  saveUsers([...users, newUser]);
  logPlatformActivity(`New ${newUser.role} registered: ${newUser.name}`);
  return { token: `mock-token-${newUser.id}`, user: toSafeUser(newUser) };
}

export async function getMe() {
  const raw = localStorage.getItem("ch_user");
  return raw ? JSON.parse(raw) : null;
}

// eslint-disable-next-line no-unused-vars
export async function forgotPassword(email) {
  // Real version (Stage 7): await api.post("/auth/forgot-password", { email });
  await wait();
  // Always succeed: never reveal whether an email exists (good security practice)
  return {
    message: "If that email is registered, a reset link has been sent.",
  };
}

// eslint-disable-next-line no-unused-vars
export async function resetPassword(token, newPassword) {
  // Real version (Stage 7): await api.post("/auth/reset-password", { token, newPassword });
  await wait();
  return { message: "Your password has been reset. You can log in now." };
}
