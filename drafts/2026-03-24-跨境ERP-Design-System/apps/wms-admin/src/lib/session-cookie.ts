import type { RoleKey, SessionUser } from "@/lib/types";

export const SESSION_COOKIE = "wms-session";

export const sessionDirectory: Record<RoleKey, SessionUser> = {
  admin: {
    name: "陈晓岚",
    role: "admin",
    roleLabel: "系统管理员",
    warehouse: "全球仓网",
  },
  inventory_manager: {
    name: "王之衡",
    role: "inventory_manager",
    roleLabel: "库存经理",
    warehouse: "洛杉矶海外仓",
  },
  inbound_operator: {
    name: "李可",
    role: "inbound_operator",
    roleLabel: "入库专员",
    warehouse: "洛杉矶海外仓",
  },
  viewer: {
    name: "周宁",
    role: "viewer",
    roleLabel: "只读访客",
    warehouse: "英国中转仓",
  },
};

export function encodeSession(role: RoleKey) {
  return encodeURIComponent(JSON.stringify(sessionDirectory[role]));
}

export function decodeSession(rawValue?: string | null): SessionUser | null {
  if (!rawValue) return null;

  try {
    const parsed = JSON.parse(decodeURIComponent(rawValue));
    if (
      typeof parsed?.role === "string" &&
      parsed.role in sessionDirectory &&
      typeof parsed.name === "string"
    ) {
      return parsed as SessionUser;
    }
  } catch {
    return null;
  }

  return null;
}

export function buildSessionCookie(role: RoleKey) {
  return `${SESSION_COOKIE}=${encodeSession(role)}; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export function buildLogoutCookie() {
  return `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}
