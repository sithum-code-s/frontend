//////////////////////////////////////////////////////
// ENUM TYPES
//////////////////////////////////////////////////////

export type DealVariantStatus = "active" | "sold_out" | "cancelled";

export type LockStatus = "active" | "expired" | "converted";

export type BookingStatus = "pending" | "paid" | "failed";

export const DealCategory = {
  DIVING: "diving",
  SNORKELING: "snorkeling",
  EXCURSION: "excursion",
  PACKAGE: "package",
  WATER_SPORT: "water-sport",
  FISHING: "fishing",
  CRUISE: "cruise",
  OTHER: "other",
} as const;

export type DealCategoryType = typeof DealCategory[keyof typeof DealCategory];

export const CATEGORIES = [
  { value: DealCategory.DIVING, label: "Diving" },
  { value: DealCategory.SNORKELING, label: "Snorkeling" },
  { value: DealCategory.EXCURSION, label: "Excursion" },
  { value: DealCategory.PACKAGE, label: "Package" },
  { value: DealCategory.WATER_SPORT, label: "Water Sport" },
  { value: DealCategory.FISHING, label: "Fishing" },
  { value: DealCategory.CRUISE, label: "Cruise" },
  { value: DealCategory.OTHER, label: "Other" },
];
