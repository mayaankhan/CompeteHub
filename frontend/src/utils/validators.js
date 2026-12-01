export function validateEmail(email) {
  if (!email.trim()) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Enter a valid email address.";
  return "";
}

export function validatePassword(password) {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "Use at least one capital letter and one number.";
  }
  return "";
}

export function validateConfirm(password, confirm) {
  if (!confirm) return "Please confirm your password.";
  if (password !== confirm) return "Passwords do not match.";
  return "";
}

export function validateRequired(value, label) {
  if (!value || !value.trim()) return `${label} is required.`;
  return "";
}

export function validateMinLength(value, min, label) {
  const text = (value || "").trim();
  if (!text) return `${label} is required.`;
  if (text.length < min) return `${label} must be at least ${min} characters.`;
  return "";
}

// Only http(s) links are accepted. This blocks things like "javascript:..."
// links, which would be unsafe when shown as a clickable link to students.
export function validateUrl(value) {
  if (!value || !value.trim()) return "Registration link is required.";
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:")
      throw new Error("bad protocol");
    return "";
  } catch {
    return "Enter a full link starting with https://";
  }
}
