import type { Category, Priority } from "../../src/contracts";

export const categoryColors: Record<Category, string> = {
  Work: "#5a7f72",
  Personal: "#8a74a3",
  Health: "#b56d67",
  Learning: "#6f8fab",
  Errands: "#bd9564",
};

export const priorityLabels: Record<Priority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function readableDate(value: string): string {
  if (!value) return "No date";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}
