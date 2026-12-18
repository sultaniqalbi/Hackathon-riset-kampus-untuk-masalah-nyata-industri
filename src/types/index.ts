export type UserRole = "CAMPUS" | "INDUSTRY" | "ADMIN";

export interface MarketplaceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  campus: string;
  summary?: string;
}
