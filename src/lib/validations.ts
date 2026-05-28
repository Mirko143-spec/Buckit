import {z} from "zod";

// Zod valideringar för user profiles tabellen

// Schema för registrering
export const registerSchema = z.object({
  name: z.string().min(2, "Namn måste vara minst 2 tecken").regex(/^[a-zA-ZåäöÅÄÖ\s'-]+$/, "Namnet får endast innehålla bokstäver"),
  email: z.string().email("Ogiltig e-postadress"),
  password: z.string().superRefine((val, ctx) => {
    if (val.length < 8) ctx.addIssue({ code: "custom", message: "Lösenordet måste vara minst 8 tecken" });
    if (!/[A-Z]/.test(val)) ctx.addIssue({ code: "custom", message: "Lösenordet måste innehålla minst en stor bokstav" });
    if (!/[a-z]/.test(val)) ctx.addIssue({ code: "custom", message: "Lösenordet måste innehålla minst en liten bokstav" });
    if (!/\d/.test(val)) ctx.addIssue({ code: "custom", message: "Lösenordet måste innehålla minst en siffra" });
  }),
  age: z.number().min(18, "Du måste vara minst 18 år"),
  gender:  z.enum(["Male", "Female", "Non_binary"], "Välj ett giltigt kön"),
  location: z.string().min(1, "Stad krävs"),
  emailConsent: z.boolean().optional().default(false),
});

// Schema för att skapa ny profil
export const userProfileCreateSchema = z.object({
  nickname: z.string().min(3).max(50).regex(/^[a-zA-ZåäöÅÄÖ\s'-]+$/, "Smeknamnet får endast innehålla bokstäver"),
  age: z.number().min(18).max(150),
  gender:  z.enum(["Male", "Female", "Non_binary"]),
  location: z.string().min(1),
  avatarUrl: z.string().url().optional().or(z.literal("")),
  bio: z.string().max(500).optional(),
});

// Schema för att patcha (uppdatera) profil
export const userProfilePatchSchema = z.object({
  nickname: z.string().min(3).max(50).regex(/^[a-zA-ZåäöÅÄÖ\s'-]+$/, "Smeknamnet får endast innehålla bokstäver").optional(),
  gender:  z.enum(["Male", "Female", "Non_binary"]),
  location: z.string().min(1).optional(),
  avatarUrl: z.string().url().optional().or(z.literal("")),
  bio: z.string().max(500).optional(),
});

