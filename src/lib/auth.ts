import type { UserRole } from "@/lib/types";

export function roleHomePath(role: UserRole): string {
  switch (role) {
    case "doctor":
      return "/doctor";
    case "patient":
      return "/patient";
    case "admin":
      return "/dashboard";
  }
}
