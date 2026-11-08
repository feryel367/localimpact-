import { sql } from "drizzle-orm";
import type { Category, Place } from "@/domain/report/catalog";
import { Report } from "@/domain/report/report";
import type { Actor, Role } from "@/domain/user/user";
import { ScryptPasswordHasher } from "../security/scrypt-password-hasher";
import { closeDatabase, db } from "./client";
import { DrizzleReportRepository } from "./drizzle-report-repository";
import { reports, users } from "./schema";

const DEMO_PASSWORD = "Demo2026!";
const DAY_MS = 86_400_000;

const accounts: { key: string; name: string; email: string; role: Role }[] = [
  { key: "admin", name: "Admin Campus", email: "admin@localimpact.tn", role: "ADMIN" },
  { key: "amira", name: "Amira Technique", email: "responsable@localimpact.tn", role: "MANAGER" },
  { key: "karim", name: "Karim Maintenance", email: "karim@localimpact.tn", role: "MANAGER" },
  { key: "sara", name: "Sara Ben Ali", email: "etudiant@localimpact.tn", role: "USER" },
  { key: "youssef", name: "Youssef Trabelsi", email: "youssef@localimpact.tn", role: "USER" },
  { key: "ines", name: "Ines Gharbi", email: "ines@localimpact.tn", role: "USER" },
];

type Stage = "NEW" | "ASSIGNED" | "ACKNOWLEDGED" | "IN_PROGRESS" | "RESOLVED";

type DemoReport = {
  title: string;
  description: string;
  category: Category;
  place: Place;
  author: string;
  ageDays: number;
  stage: Stage;
  assignee?: string;
  supporters?: string[];
  resolutionDays?: number;
  resolutionNote?: string;
  comment?: [author: string, body: string];
};

const demoReports: DemoReport[] = [
  {
    title: "Ascenseur du bloc A en panne",
    description: "L’ascenseur reste bloqué au rez-de-chaussée. Les étudiants en fauteuil ne peuvent plus accéder aux salles du deuxième étage.",
    category: "ACCESSIBILITY", place: "BLOCK_A", author: "sara", ageDays: 6, stage: "IN_PROGRESS", assignee: "amira",
    supporters: ["youssef", "ines", "karim", "admin"],
    comment: ["amira", "Le technicien de l’ascensoriste passe jeudi matin."],
  },
  {
    title: "Rampe d’accès fissurée devant la bibliothèque",
    description: "La rampe présente une large fissure au milieu, les roues des fauteuils s’y coincent.",
    category: "ACCESSIBILITY", place: "LIBRARY", author: "ines", ageDays: 3, stage: "ACKNOWLEDGED", assignee: "karim",
    supporters: ["sara", "youssef"],
  },
  {
    title: "Éclairage absent sur le parking nord",
    description: "Quatre lampadaires sont éteints depuis une semaine, la zone est totalement noire après 18h.",
    category: "LIGHTING", place: "PARKING", author: "youssef", ageDays: 9, stage: "ASSIGNED", assignee: "karim",
    supporters: ["sara", "ines", "amira"],
  },
  {
    title: "Couloir de la résidence plongé dans le noir",
    description: "Les néons du deuxième étage de la résidence clignotent puis s’éteignent chaque soir.",
    category: "LIGHTING", place: "RESIDENCE", author: "ines", ageDays: 2, stage: "NEW", supporters: ["sara"],
  },
  {
    title: "Wifi très lent à la bibliothèque",
    description: "La connexion décroche toutes les cinq minutes dans la salle de lecture, impossible de suivre un cours en ligne.",
    category: "IT", place: "LIBRARY", author: "sara", ageDays: 4, stage: "IN_PROGRESS", assignee: "amira",
    supporters: ["youssef", "ines", "karim"],
    comment: ["youssef", "Même problème près des fenêtres côté sud."],
  },
  {
    title: "Postes hors service en salle de TP 3",
    description: "Six ordinateurs de la salle 3 ne démarrent plus depuis la coupure de courant.",
    category: "IT", place: "LABS", author: "youssef", ageDays: 1, stage: "NEW",
  },
  {
    title: "Vidéoprojecteur défectueux en amphi B",
    description: "L’image tremble et devient verte après dix minutes d’utilisation.",
    category: "EQUIPMENT", place: "AMPHITHEATER", author: "sara", ageDays: 5, stage: "ACKNOWLEDGED", assignee: "amira",
    supporters: ["ines"],
  },
  {
    title: "Tables cassées au foyer",
    description: "Trois tables ont un pied désolidarisé et risquent de basculer.",
    category: "EQUIPMENT", place: "CAFETERIA", author: "ines", ageDays: 0, stage: "NEW",
  },
  {
    title: "Poubelles débordantes à l’entrée principale",
    description: "Les bacs ne sont plus vidés depuis le début de la semaine et attirent les insectes.",
    category: "CLEANLINESS", place: "ENTRANCE", author: "youssef", ageDays: 2, stage: "NEW", supporters: ["sara", "ines"],
  },
  {
    title: "Fuite d’eau dans les vestiaires",
    description: "Une canalisation fuit au-dessus des casiers de la salle de sport, le sol reste glissant.",
    category: "OTHER", place: "SPORTS_HALL", author: "sara", ageDays: 7, stage: "ASSIGNED", assignee: "karim", supporters: ["youssef"],
  },
  {
    title: "Porte automatique bloquée au bloc B",
    description: "La porte PMR du bloc B ne s’ouvre plus avec le bouton d’appel.",
    category: "ACCESSIBILITY", place: "BLOCK_B", author: "youssef", ageDays: 21, stage: "RESOLVED", assignee: "amira",
    supporters: ["sara"], resolutionDays: 3, resolutionNote: "Moteur de la porte remplacé et bouton d’appel recâblé.",
  },
  {
    title: "Spots grillés en salle de lecture",
    description: "Une rangée complète de spots ne fonctionne plus au-dessus des grandes tables.",
    category: "LIGHTING", place: "LIBRARY", author: "ines", ageDays: 18, stage: "RESOLVED", assignee: "karim",
    resolutionDays: 2, resolutionNote: "Douze spots remplacés par des modèles LED.",
  },
  {
    title: "Imprimante du bloc A inutilisable",
    description: "L’imprimante partagée affiche une erreur de tambour à chaque impression.",
    category: "EQUIPMENT", place: "BLOCK_A", author: "sara", ageDays: 15, stage: "RESOLVED", assignee: "amira",
    resolutionDays: 5, resolutionNote: "Tambour remplacé, test d’impression validé.",
  },
  {
    title: "Serveur de TP inaccessible",
    description: "Le serveur Linux des travaux pratiques refuse les connexions SSH depuis ce matin.",
    category: "IT", place: "LABS", author: "youssef", ageDays: 12, stage: "RESOLVED", assignee: "karim",
    supporters: ["sara", "ines"], resolutionDays: 1, resolutionNote: "Disque système libéré et service SSH redémarré.",
  },
  {
    title: "Sanitaires du foyer hors d’usage",
    description: "Les deux cabines sont bouchées et l’odeur gagne la salle.",
    category: "CLEANLINESS", place: "CAFETERIA", author: "ines", ageDays: 10, stage: "RESOLVED", assignee: "amira",
    resolutionDays: 1, resolutionNote: "Intervention du plombier et nettoyage complet.",
  },
];

const repository = new DrizzleReportRepository();

async function createAccounts(): Promise<Record<string, Actor>> {
  const passwordHash = await new ScryptPasswordHasher().hash(DEMO_PASSWORD);
  const actors: Record<string, Actor> = {};

  for (const { key, ...account } of accounts) {
    // The no-op update makes `returning` also give back an account that already exists.
    const [{ id, role }] = await db
      .insert(users)
      .values({ ...account, id: crypto.randomUUID(), passwordHash })
      .onConflictDoUpdate({ target: users.email, set: { email: sql`excluded.email` } })
      .returning({ id: users.id, role: users.role });
    actors[key] = { id, role };
  }
  return actors;
}

/** Plays each report through the real domain rules, so the history is always valid. */
async function createReport(demo: DemoReport, actors: Record<string, Actor>) {
  const createdAt = new Date(Date.now() - demo.ageDays * DAY_MS);
  const { report, event } = Report.create({ ...demo, authorId: actors[demo.author].id }, createdAt);
  const { id } = report.snapshot;
  await repository.insert(report, event, null);

  const reload = async () => (await repository.byId(id))!;
  const admin = actors.admin;
  const assignee = demo.assignee ? actors[demo.assignee] : null;
  const hoursLater = (hours: number) => new Date(createdAt.getTime() + hours * 3_600_000);

  if (assignee) {
    const current = await reload();
    await repository.update(current, current.assignTo(assignee, admin, hoursLater(2)));
  }
  if (assignee && ["ACKNOWLEDGED", "IN_PROGRESS", "RESOLVED"].includes(demo.stage)) {
    const current = await reload();
    await repository.update(current, current.advanceTo("ACKNOWLEDGED", assignee, null, hoursLater(4)));
  }
  if (assignee && ["IN_PROGRESS", "RESOLVED"].includes(demo.stage)) {
    const current = await reload();
    await repository.update(current, current.advanceTo("IN_PROGRESS", assignee, null, hoursLater(8)));
  }
  if (assignee && demo.stage === "RESOLVED") {
    const current = await reload();
    const resolvedAt = hoursLater((demo.resolutionDays ?? 1) * 24);
    await repository.update(current, current.advanceTo("RESOLVED", assignee, demo.resolutionNote ?? null, resolvedAt));
  }

  for (const supporter of demo.supporters ?? []) {
    await repository.addSupport(id, actors[supporter].id);
  }
  if (demo.comment) {
    const [author, body] = demo.comment;
    await repository.addComment({
      id: crypto.randomUUID(),
      reportId: id,
      authorId: actors[author].id,
      body,
      createdAt: hoursLater(10),
    });
  }
}

async function main() {
  const actors = await createAccounts();

  if ((await db.$count(reports)) > 0) {
    console.log("Reports already exist: demo reports were not added.");
    return;
  }
  for (const demo of demoReports) {
    await createReport(demo, actors);
  }
  console.log(`Seeded ${accounts.length} accounts and ${demoReports.length} reports.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDatabase);
