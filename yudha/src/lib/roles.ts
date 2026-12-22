import type { Role } from "@prisma/client";

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN_TPS: "Admin TPS",
  PEMANTAU: "Pemantau (KLHK/DLH)",
  WARGA: "Warga",
};
