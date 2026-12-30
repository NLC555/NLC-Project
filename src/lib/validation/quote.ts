import { z } from "zod";

const optionalTrimmed = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined));

export const quoteSubmissionSchema = z
  .object({
    division: z.enum(["logistics", "construction"]).default("logistics"),
    fullName: z
      .string()
      .trim()
      .min(2, "Please provide your full name.")
      .max(120, "Name is too long."),
    companyName: optionalTrimmed(160),
    phone: z
      .string()
      .trim()
      .min(6, "Please provide a valid contact phone number.")
      .max(32, "Phone number is too long.")
      .refine(
        (v) => /^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 6,
        "Please provide a valid contact phone number."
      ),
    email: z
      .string()
      .trim()
      .max(180)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine(
        (v) => v === undefined || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        "Please enter a valid email address."
      ),

    // Logistics fields
    pickup: optionalTrimmed(240),
    drop: optionalTrimmed(240),
    material: optionalTrimmed(240),
    weight: optionalTrimmed(120),
    vehicleType: optionalTrimmed(120),

    // Construction fields
    projectType: optionalTrimmed(160),
    location: optionalTrimmed(240),

    // Shared fields
    date: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine((v) => {
        if (v === undefined) return true;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
        const [y, m, d] = v.split("-").map(Number);
        const parsed = new Date(Date.UTC(y, m - 1, d));
        return (
          parsed.getUTCFullYear() === y &&
          parsed.getUTCMonth() === m - 1 &&
          parsed.getUTCDate() === d
        );
      }, "Please enter a valid date (YYYY-MM-DD)."),
    notes: optionalTrimmed(2000),
    sourcePage: optionalTrimmed(180),
    idempotencyKey: optionalTrimmed(128),

    // Anti-spam controls
    website: z.string().optional(),
    challengeA: z.coerce.number().finite(),
    challengeB: z.coerce.number().finite(),
    challengeAnswer: z.coerce.number().finite(),
  })
  .superRefine((data, ctx) => {
    if (data.website && data.website.trim().length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["website"],
        message: "Submission rejected.",
      });
    }
    if (data.challengeA + data.challengeB !== data.challengeAnswer) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["challengeAnswer"],
        message: "Spam check failed. Please solve the quick math question.",
      });
    }
  });

export type QuoteSubmissionInput = z.infer<typeof quoteSubmissionSchema>;
