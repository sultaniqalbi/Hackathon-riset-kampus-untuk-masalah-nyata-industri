import { Role } from "@prisma/client";
import "next-auth";

declare module "next-auth" {
  interface User {
    userNumber?: number | null;
    role?: Role;
    assignedTpsId?: string | null;
  }
  interface Session {
    user: {
      id: string;
      userNumber: number | null;
      email: string;
      name: string;
      role: Role;
      assignedTpsId: string | null;
    };
  }
}
