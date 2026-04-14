import { cookies } from "next/headers";

import { decodeSession, SESSION_COOKIE } from "@/lib/session-cookie";

export async function getServerSession() {
  const store = await cookies();
  return decodeSession(store.get(SESSION_COOKIE)?.value);
}
