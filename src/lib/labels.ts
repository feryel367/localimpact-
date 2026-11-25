import type { Category, Place, ReportStatus } from "@/domain/report/catalog";
import type { ImpactFactor } from "@/domain/report/impact";
import type { Role } from "@/domain/user/user";

export const CATEGORY_LABELS: Record<Category, string> = {
  ACCESSIBILITY: "Accessibilité",
  LIGHTING: "Éclairage",
  EQUIPMENT: "Matériel",
  IT: "Informatique",
  CLEANLINESS: "Propreté",
  OTHER: "Autre",
};

export const PLACE_LABELS: Record<Place, string> = {
  ENTRANCE: "Entrée principale",
  BLOCK_A: "Bloc A",
  BLOCK_B: "Bloc B",
  AMPHITHEATER: "Amphithéâtre",
  LIBRARY: "Bibliothèque",
  LABS: "Laboratoires",
  CAFETERIA: "Foyer",
  SPORTS_HALL: "Salle de sport",
  RESIDENCE: "Résidence",
  PARKING: "Parking",
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
  NEW: "Nouveau",
  ACKNOWLEDGED: "Pris en charge",
  IN_PROGRESS: "En cours",
  RESOLVED: "Résolu",
};

export const ROLE_LABELS: Record<Role, string> = {
  USER: "Utilisateur",
  MANAGER: "Responsable",
  ADMIN: "Administrateur",
};

export const IMPACT_FACTOR_LABELS: Record<ImpactFactor, string> = {
  SUPPORTS: "Soutiens",
  CATEGORY: "Gravité de la catégorie",
  AGE: "Jours sans solution",
};

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Tunis",
});

export const formatDate = (date: Date) => dateFormat.format(date);

export const formatNumber = (number: number) => `N° ${String(number).padStart(4, "0")}`;

/** A deadline in round units: "48 h", "3 jours". */
export const formatDeadline = (hours: number) => (hours <= 48 ? `${hours} h` : `${Math.round(hours / 24)} jours`);

export function formatDuration(hours: number | null) {
  if (hours === null) return "—";
  return hours < 48 ? `${Math.round(hours)} h` : `${(hours / 24).toFixed(1).replace(".", ",")} j`;
}

export const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }));
