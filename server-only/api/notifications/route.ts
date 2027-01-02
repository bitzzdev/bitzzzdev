import { getNotifications } from "@/lib/notifications";

export async function GET() {
  const notifications = await getNotifications();
  return Response.json({ notifications: notifications ?? [] }, { status: notifications ? 200 : 503 });
}
