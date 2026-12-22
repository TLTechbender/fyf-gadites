import { z } from "zod";

/**
 * The public registration payload. Options like gender/level come from the
 * database content, so they are validated by length, not against a fixed enum.
 */
export const registrationBodySchema = z.object({
  fullName: z.string().trim().min(1, "Enter your full name.").max(150),
  nickname: z.string().trim().min(1, "Enter a nickname.").max(80),
  gender: z.string().trim().min(1, "Select your gender.").max(40),
  whatsapp: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s-]{6,28}$/, "Enter a valid number with country code."),
  department: z.string().trim().min(1, "Enter your department.").max(200),
  faculty: z.string().trim().min(1, "Enter your faculty.").max(200),
  currentLevel: z.string().trim().min(1, "Select your current level.").max(40),
  hostelAddress: z.string().trim().min(1, "Enter your hostel address.").max(500),
  expectations: z.string().trim().min(1, "Tell us what you expect.").max(2000),
  referralSource: z.string().trim().min(1, "Select an option.").max(40),
  toldFriend: z.string().trim().min(1, "Select an option.").max(10),
  consent: z.literal(true, { message: "Please agree before submitting." }),
  botField: z.string().optional().default(""),
});

export type RegistrationBody = z.infer<typeof registrationBodySchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
