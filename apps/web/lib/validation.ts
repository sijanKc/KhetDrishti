import { z } from "zod";
import { DISEASE_NAMES } from "@/lib/disease-names";
import { LAND_UNITS } from "@/lib/land";
import { PROVINCES } from "@/lib/nepal-locations";

export const NEPAL_PHONE_REGEX = /^(98|97)\d{8}$/;
export const SCAN_CROPS = ["potato", "tomato", "maize"] as const;
export const MAX_PLOTS_PER_USER = 10;

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const adminFarmerListQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .max(60)
      .default("")
      .refine(
        (value) =>
          value === "" ||
          !/^\d+$/.test(value) ||
          /^\d{4}$/.test(value),
        { message: "Search by name or exactly four phone digits." }
      ),
    status: z.enum(["all", "active", "inactive"]).default("all"),
    province: z
      .string()
      .default("all")
      .refine(
        (value) => value === "all" || Object.hasOwn(PROVINCES, value),
        { message: "Invalid province." }
      ),
    consent: z.enum(["all", "yes", "no"]).default("all"),
    registered: z.enum(["any", "7d", "30d"]).default("any"),
    sort: z.enum(["newest", "oldest", "name"]).default("newest"),
    page: z
      .string()
      .regex(/^[1-9]\d{0,4}$/)
      .default("1")
      .transform(Number),
  })
  .strict();

export type AdminFarmerListQuery = z.infer<typeof adminFarmerListQuerySchema>;

function isValidPastOrTodayDate(value: string): boolean {
  if (!DATE_ONLY_REGEX.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return false;
  }

  const now = new Date();
  const todayUtcEnd = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    23,
    59,
    59,
    999
  );
  return parsed.getTime() <= todayUtcEnd;
}

function isValidDate(value: string): boolean {
  if (!DATE_ONLY_REGEX.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: "fullNameLength" })
      .max(60, { message: "fullNameLength" }),
    phone: z
      .string()
      .trim()
      .regex(NEPAL_PHONE_REGEX, { message: "phoneInvalid" }),
    password: z.string().min(8, { message: "passwordLength" }),
    confirmPassword: z.string().min(1, { message: "confirmPasswordMismatch" }),
    province: z
      .string()
      .trim()
      .refine((value) => Object.hasOwn(PROVINCES, value), {
        message: "provinceRequired",
      }),
    district: z.string().trim().min(1, { message: "districtRequired" }),
    palika: z
      .string()
      .trim()
      .max(80, { message: "palikaMaxLength" })
      .optional(),
    consent: z.boolean().refine((value) => value === true, {
      message: "consentRequired",
    }),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "confirmPasswordMismatch",
      });
    }

    if (Object.hasOwn(PROVINCES, data.province)) {
      const districts = PROVINCES[data.province];
      if (!districts.includes(data.district)) {
        ctx.addIssue({
          code: "custom",
          path: ["district"],
          message: "districtRequired",
        });
      }
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z
  .object({
    phone: z.string().trim().min(1, { message: "phoneRequired" }),
    password: z.string().min(1, { message: "passwordRequired" }),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;

export const createExpertSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: "fullNameLength" })
      .max(60, { message: "fullNameLength" }),
    phone: z
      .string()
      .trim()
      .regex(NEPAL_PHONE_REGEX, { message: "phoneInvalid" }),
  })
  .strict();

export const expertActionSchema = z
  .object({
    action: z.enum(["activate", "deactivate", "resetPassword"]),
  })
  .strict();

const scanResultItemSchema = z
  .object({
    code: z
      .string()
      .refine((value) => Object.hasOwn(DISEASE_NAMES, value), {
        message: "invalidDiseaseCode",
      }),
    confidence: z.number().finite().min(0).max(1),
  })
  .strict();

export const createScanSchema = z
  .object({
    crop: z.enum(SCAN_CROPS),
    cropMatch: z.number().finite().min(0).max(1),
    results: z.array(scanResultItemSchema).min(1).max(3),
  })
  .strict();

export type CreateScanInput = z.infer<typeof createScanSchema>;

const casePhotoFileSchema = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File,
  { message: "invalidPhoto" }
);

export const createReviewCaseFormSchema = z
  .object({
    file: casePhotoFileSchema,
    crop: z.enum(SCAN_CROPS),
    cropMatch: z
      .string()
      .regex(/^(?:0(?:\.\d+)?|1(?:\.0+)?)$/)
      .transform(Number)
      .pipe(z.number().finite().min(0).max(1)),
    top3: z.string().max(100_000),
    note: z.string().trim().max(500).default(""),
    consent: z.literal("true"),
    gateStatus: z.enum(["accept", "not_leaf", "needs_expert"]).optional(),
    cropMismatch: z.enum(["true", "false"]).optional(),
  })
  .strict();

export const answerReviewCaseSchema = z
  .object({
    label: z
      .string()
      .refine(
        (value) => value === "unknown" || Object.hasOwn(DISEASE_NAMES, value),
        { message: "invalidLabel" }
      ),
    advice: z.string().trim().min(10).max(500),
    needMorePhotos: z.boolean(),
    needMorePhotosReason: z.string().trim().max(140).default(""),
  })
  .strict()
  .refine(
    ({ needMorePhotos, needMorePhotosReason }) =>
      needMorePhotos || needMorePhotosReason.length === 0,
    { message: "Photo reason requires a photo request." }
  );

export const emptyBodySchema = z.object({}).strict();

export const forgotPasswordSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: "fullNameLength" })
      .max(60, { message: "fullNameLength" }),
    phone: z
      .string()
      .trim()
      .regex(NEPAL_PHONE_REGEX, { message: "phoneInvalid" }),
  })
  .strict();

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const adminResetRequestsQuerySchema = z
  .object({
    status: z.enum(["PENDING", "DONE", "REJECTED", "ALL"]).default("PENDING"),
    page: z
      .string()
      .regex(/^[1-9]\d{0,4}$/)
      .default("1")
      .transform(Number),
  })
  .strict();

export type AdminResetRequestsQuery = z.infer<
  typeof adminResetRequestsQuerySchema
>;

export const rejectResetRequestSchema = z
  .object({
    note: z.string().trim().max(200, { message: "noteMaxLength" }).default(""),
  })
  .strict();

export const entityIdSchema = z
  .object({ id: z.string().trim().min(1).max(64) })
  .strict();

export const reviewCaseIdSchema = z
  .object({ id: z.string().trim().min(1).max(64) })
  .strict();

export const pageQuerySchema = z
  .object({
    page: z
      .string()
      .regex(/^[1-9]\d{0,4}$/)
      .default("1")
      .transform(Number),
  })
  .strict();

const expertCropQuerySchema = z.enum(["all", ...SCAN_CROPS]).default("all");

export const expertQueueQuerySchema = z
  .object({
    page: z
      .string()
      .regex(/^[1-9]\d{0,4}$/)
      .default("1")
      .transform(Number),
    crop: expertCropQuerySchema,
    priority: z.enum(["all", "high", "medium", "low"]).default("all"),
    waiting: z.enum(["any", "1h", "6h", "24h"]).default("any"),
  })
  .strict();

export const expertHistoryQuerySchema = z
  .object({
    page: z
      .string()
      .regex(/^[1-9]\d{0,4}$/)
      .default("1")
      .transform(Number),
    crop: expertCropQuerySchema,
    agreement: z.enum(["all", "agreed", "disagreed"]).default("all"),
    from: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z
        .string()
        .regex(DATE_ONLY_REGEX)
        .refine((value) => isValidDate(value), { message: "Invalid date." })
        .optional()
    ),
    to: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z
        .string()
        .regex(DATE_ONLY_REGEX)
        .refine((value) => isValidDate(value), { message: "Invalid date." })
        .optional()
    ),
  })
  .strict()
  .refine(
    ({ from, to }) => !from || !to || from <= to,
    { message: "Start date must not be after end date." }
  );

const plotFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "plotNameLength" })
    .max(40, { message: "plotNameLength" }),
  crop: z.enum(SCAN_CROPS, { message: "plotCropRequired" }),
  area: z
    .number({ message: "plotAreaInvalid" })
    .finite({ message: "plotAreaInvalid" })
    .gt(0, { message: "plotAreaInvalid" })
    .max(10000, { message: "plotAreaInvalid" }),
  unit: z.enum(LAND_UNITS, { message: "plotUnitRequired" }),
  plantedOn: z
    .string()
    .trim()
    .refine((value) => value === "" || isValidPastOrTodayDate(value), {
      message: "plotDateInvalid",
    })
    .nullable()
    .optional(),
});

export const createPlotSchema = plotFieldsSchema.strict();
export const updatePlotSchema = plotFieldsSchema.strict();

export type PlotInput = z.infer<typeof createPlotSchema>;

export const fertilizerManualSchema = z
  .object({
    mode: z.literal("manual"),
    crop: z.enum(SCAN_CROPS, { message: "plotCropRequired" }),
    area: z
      .number({ message: "plotAreaInvalid" })
      .finite({ message: "plotAreaInvalid" })
      .gt(0, { message: "plotAreaInvalid" })
      .max(10000, { message: "plotAreaInvalid" }),
    unit: z.enum(LAND_UNITS, { message: "plotUnitRequired" }),
  })
  .strict();

export const fertilizerPlotSchema = z
  .object({
    mode: z.literal("plot"),
    plotId: z.string().trim().min(1, { message: "plotRequired" }),
  })
  .strict();

export const fertilizerCalculateSchema = z.discriminatedUnion("mode", [
  fertilizerPlotSchema,
  fertilizerManualSchema,
]);

export type FertilizerCalculateInput = z.infer<typeof fertilizerCalculateSchema>;

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: "fullNameLength" })
      .max(60, { message: "fullNameLength" }),
    district: z.string().trim().min(1, { message: "districtRequired" }),
    palika: z
      .string()
      .trim()
      .max(80, { message: "palikaMaxLength" })
      .nullable()
      .optional(),
  })
  .strict();

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: "currentPasswordRequired" }),
    newPassword: z.string().min(8, { message: "newPasswordLength" }),
    confirmPassword: z.string().min(1, { message: "confirmPasswordMismatch" }),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "confirmPasswordMismatch",
      });
    }
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export type RegisterFieldErrorKey =
  | "fullNameLength"
  | "phoneInvalid"
  | "phoneTaken"
  | "passwordLength"
  | "confirmPasswordMismatch"
  | "provinceRequired"
  | "districtRequired"
  | "palikaMaxLength"
  | "consentRequired";

export type LoginFieldErrorKey = "phoneRequired" | "passwordRequired";

export type PlotFieldErrorKey =
  | "plotNameLength"
  | "plotCropRequired"
  | "plotAreaInvalid"
  | "plotUnitRequired"
  | "plotDateInvalid";

export type ProfileFieldErrorKey =
  | "fullNameLength"
  | "districtRequired"
  | "palikaMaxLength";

export type PasswordFieldErrorKey =
  | "currentPasswordRequired"
  | "newPasswordLength"
  | "confirmPasswordMismatch";

export function extractFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  for (const issue of error.issues) {
    if (issue.code === "unrecognized_keys") {
      if (!fieldErrors._form) {
        fieldErrors._form = "invalidFields";
      }
      continue;
    }

    const field = issue.path[0];
    if (typeof field === "string" && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    } else if (field === undefined && !fieldErrors._form) {
      fieldErrors._form = issue.message;
    }
  }

  return fieldErrors;
}
