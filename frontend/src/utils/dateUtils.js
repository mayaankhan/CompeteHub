// Whole days from today until the given date (negative = already passed)
export function getDaysLeft(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateString);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Date string (YYYY-MM-DD) for N days from today. Used by the mock data.
export function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}
export function getDeadlineInfo(deadline) {
  const days = getDaysLeft(deadline);
  let text = `${days} days left`;
  if (days < 0) text = "Closed";
  else if (days === 0) text = "Last day";
  else if (days === 1) text = "1 day left";
  return { days, text, urgent: days >= 0 && days <= 7, closed: days < 0 };
}

export function timeAgo(isoString) {
  const minutes = Math.round((Date.now() - new Date(isoString)) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
