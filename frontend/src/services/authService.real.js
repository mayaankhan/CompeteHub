import api from "./api";

export async function login(email, password) {
  const { data } = await api.post("/auth/login", { email, password });
  return { token: data.token, user: data.user };
}

export async function register(formData) {
  const payload = { ...formData };
  delete payload.confirmPassword; // the server doesn't need it
  const { data } = await api.post("/auth/register", payload);
  return { token: data.token, user: data.user };
}

export async function forgotPassword(email) {
  const { data } = await api.post("/auth/forgot-password", { email });
  return {
    message:
      data.message ||
      "If that email is registered, a reset link has been sent.",
  };
}

export async function resetPassword(token, newPassword) {
  const { data } = await api.post("/auth/reset-password", {
    token,
    newPassword,
  });
  return {
    message:
      data.message || "Your password has been reset. You can log in now.",
  };
}
