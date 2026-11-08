import { z } from "zod";
import { CATEGORIES, PLACES, REPORT_STATUSES } from "@/domain/report/catalog";
import { REPORT_RULES } from "@/domain/report/report";
import { ROLES, USER_RULES } from "@/domain/user/user";

const text = (rule: { min: number; max: number }, label: string) =>
  z
    .string()
    .trim()
    .min(rule.min, `${label} : ${rule.min} caractères minimum.`)
    .max(rule.max, `${label} : ${rule.max} caractères maximum.`);

const email = z.email("Adresse email invalide.");
const optionalFilter = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional()).catch(undefined);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Saisissez votre mot de passe."),
});

export const registerSchema = z.object({
  name: text(USER_RULES.name, "Le nom"),
  email,
  password: z
    .string()
    .min(USER_RULES.password.min, `Le mot de passe doit contenir au moins ${USER_RULES.password.min} caractères.`)
    .max(USER_RULES.password.max, "Ce mot de passe est trop long."),
});

export const reportSchema = z.object({
  title: text(REPORT_RULES.title, "Le titre"),
  description: text(REPORT_RULES.description, "La description"),
  category: z.enum(CATEGORIES, "Choisissez une catégorie."),
  place: z.enum(PLACES, "Choisissez un lieu."),
  photo: z.instanceof(File).nullable(),
});

export const similarSchema = z.object({
  title: z.string().trim().max(REPORT_RULES.title.max),
  place: z.enum(PLACES),
});

export const reportIdSchema = z.object({ reportId: z.uuid() });

export const assignSchema = reportIdSchema.extend({
  assigneeId: z.uuid("Choisissez un responsable."),
});

export const advanceSchema = reportIdSchema.extend({
  status: z.enum(REPORT_STATUSES),
  note: z.string().trim().max(REPORT_RULES.resolutionNote.max).nullable(),
});

export const commentSchema = reportIdSchema.extend({
  body: text(REPORT_RULES.comment, "Le commentaire"),
});

export const roleSchema = z.object({
  userId: z.uuid(),
  role: z.enum(ROLES),
});

export const uuidSchema = z.uuid();

/** Query strings are public input: an unknown value is ignored, never an error. */
export const reportSearchSchema = z.object({
  q: optionalFilter(z.string().trim().max(100)),
  category: optionalFilter(z.enum(CATEGORIES)),
  place: optionalFilter(z.enum(PLACES)),
  status: optionalFilter(z.enum(REPORT_STATUSES)),
  sort: z.enum(["impact", "recent"]).catch("impact"),
  page: z.coerce.number().int().min(1).catch(1),
});
