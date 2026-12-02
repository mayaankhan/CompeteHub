import api from "./api";
import { timeAgo } from "../utils/dateUtils";

export async function getNotifications() {
  const { data } = await api.get("/notifications");
  return data.map((n) => ({ ...n, time: timeAgo(n.time) }));
}
