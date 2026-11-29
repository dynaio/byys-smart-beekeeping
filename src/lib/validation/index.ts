import { z } from "zod";

// Helpers ---------------------------------------------------------------------

/**
 * Trim + cap length. We avoid Zod's `.pipe(transform(...))` pattern
 * because it widens the inferred type to `unknown`, which then requires
 * casts at every call site. Plain `.trim()` + `.max()` keeps the value
 * typed as `string`.
 *
 * Whitespace collapsing happens at render time via CSS, so we don't
 * need it here.
 */
const text = (max: number) => z.string().trim().max(max);

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please enter a valid email.")
  .max(254);

const phoneField = z
  .string()
  .trim()
  .regex(/^[+\d\s().-]{6,20}$/, "Please enter a valid phone number.")
  .or(z.literal(""))
  .optional();

// Schemas ---------------------------------------------------------------------

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(6, "Password must be at least 6 characters.").max(256),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    displayName: text(100).min(2, "Name must be at least 2 characters."),
    email: emailField,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(256)
      .regex(/[A-Z]/, "Must contain an uppercase letter.")
      .regex(/[0-9]/, "Must contain a number."),
    confirmPassword: z.string(),
    phone: phoneField,
    organization: text(120).optional(),
    country: z.string().min(2, "Please select your country.").max(100),
    preferredLanguage: z.enum(["en", "fr", "ar"]).default("en"),
    terms: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms to continue." }),
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: emailField,
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const contactSchema = z.object({
  name: text(120).min(2, "Please enter your full name."),
  email: emailField,
  organization: text(120).optional(),
  subject: text(200).min(3, "Subject is too short."),
  message: text(5000).min(10, "Message is too short."),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const newsletterSchema = z.object({
  email: emailField,
});
export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const apiarySchema = z.object({
  name: text(100).min(2, "Name must be at least 2 characters."),
  description: z.string().max(2000).optional(),
  location: z.string().max(200).optional(),
  country: z.string().max(100).optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  notes: z.string().max(2000).optional(),
});
export type ApiaryInput = z.infer<typeof apiarySchema>;

export const hiveSchema = z.object({
  name: text(100).min(2, "Name must be at least 2 characters."),
  apiaryId: z.string().min(1, "Please select an apiary."),
  description: z.string().max(2000).optional(),
  type: z.enum(["LANGSTROTH", "TOP_BAR", "WARRE", "DADANT", "FLOW_HIVE", "OTHER"]),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE", "LOST"]),
  installationDate: z.string().optional(),
});
export type HiveInput = z.infer<typeof hiveSchema>;

export const profileSchema = z.object({
  displayName: text(100).min(2),
  phone: phoneField,
  organization: text(120).optional(),
  country: z.string().max(100).optional(),
  preferredLanguage: z.enum(["en", "fr", "ar"]),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const faqSchema = z.object({
  question: text(300).min(5),
  answer: text(5000).min(5),
  category: text(100).min(2),
  order: z.number().int().min(0),
  published: z.boolean(),
});
export type FaqInput = z.infer<typeof faqSchema>;

export const pageSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Use lowercase, hyphens, numbers only."),
  title: text(200).min(2),
  description: z.string().max(500).optional(),
  published: z.boolean(),
  order: z.number().int().min(0),
});
export type PageInput = z.infer<typeof pageSchema>;

export const sectionSchema = z.object({
  pageSlug: z.string().min(2),
  heading: text(200).min(2),
  body: z.string().max(20000),
  imageUrl: z.string().url().or(z.literal("")).optional(),
  imageAlt: z.string().max(200).optional(),
  order: z.number().int().min(0),
  published: z.boolean(),
});
export type SectionInput = z.infer<typeof sectionSchema>;

// Alerts ----------------------------------------------------------------------

export const alertSchema = z.object({
  hiveId: z.string().min(1, "Please select a hive."),
  type: z.enum([
    "TEMPERATURE_ANOMALY",
    "HUMIDITY_ANOMALY",
    "WEIGHT_ANOMALY",
    "BATTERY_WARNING",
    "DEVICE_OFFLINE",
    "MANUAL",
  ]),
  severity: z.enum(["INFO", "WARNING", "CRITICAL"]),
  title: text(200).min(3),
  description: z.string().max(2000).optional(),
});
export type AlertInput = z.infer<typeof alertSchema>;
