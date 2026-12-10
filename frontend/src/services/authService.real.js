
import api from "./api";

export async function login(email, password) {
  const { data } = await api.post("/auth/login", { email, password });

  return {
    token: data.data.token,
    user: data.data.user,
  };
}

export async function register(formData) {
  const payload = { ...formData };
  delete payload.confirmPassword;

  const { data } = await api.post("/auth/register", payload);

  return {
    token: data.data.token,
    user: data.data.user,
  };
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
