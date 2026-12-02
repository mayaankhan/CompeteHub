import { mockNotifications } from "../mock/notifications";
import { wait } from "../utils/storage";

export async function getNotifications() {
  await wait(200);
  return mockNotifications;
}
