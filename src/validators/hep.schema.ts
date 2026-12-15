import { z } from "zod";

const isValidCalendarDate = (dateStr: string): boolean => {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return false;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

export const hepPatientsQuerySchema = z
  .object({
    type: z
      .enum(["hcv", "hbv", "all"], {
        message: "type ต้องเป็น hcv, hbv หรือ all เท่านั้น",
      })
      .default("all"),
    page: z.coerce
      .number()
      .int("page ต้องเป็นจำนวนเต็ม")
      .min(1, "page ต้องมากกว่าหรือเท่ากับ 1")
      .default(1),
    limit: z.coerce
      .number()
      .int("limit ต้องเป็นจำนวนเต็ม")
      .min(1, "limit ต้องอยู่ระหว่าง 1 ถึง 1000")
      .max(1000, "limit ต้องไม่เกิน 1000")
      .default(200),
    since: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "since ต้องอยู่ในรูปแบบ YYYY-MM-DD")
      .refine(isValidCalendarDate, "since ไม่ใช่วันที่ที่ถูกต้อง")
      .optional(),
  })
  .strict();

export const hisCenterPatientSearchSchema = z
  .object({
    citizen_ids: z
      .array(z.string().trim())
      .min(1, "citizen_ids ต้องมีอย่างน้อย 1 รายการ")
      .max(50, "citizen_ids ต้องไม่เกิน 50 รายการ"),
  })
  .strict();

export type HepPatientsQueryInput = z.infer<typeof hepPatientsQuerySchema>;
export type HisCenterPatientSearchInput = z.infer<typeof hisCenterPatientSearchSchema>;
