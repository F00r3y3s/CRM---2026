"use server";

import { prisma } from "@/lib/db/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function registerAction(formData: FormData) {
  const result = registerSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) {
    throw new Error(result.error.issues[0].message);
  }

  const { name, email, password } = result.data;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a tenant, user, and a default pipeline
    await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: `${name}'s Organization`,
          users: {
            create: {
              name,
              email,
              hashedPassword,
              role: "OWNER",
            },
          },
        },
      });

      // Seed default pipeline for the new tenant
      await tx.pipeline.create({
        data: {
          name: "Standard Sales",
          tenantId: tenant.id,
          isDefault: true,
          stages: {
            create: [
              { name: "Lead", probability: 10, sortOrder: 0 },
              { name: "Qualified", probability: 30, sortOrder: 1 },
              { name: "Proposal", probability: 60, sortOrder: 2 },
              { name: "Negotiation", probability: 80, sortOrder: 3 },
              { name: "Closed Won", probability: 100, sortOrder: 4, color: "#10b981" },
              { name: "Closed Lost", probability: 0, sortOrder: 5, color: "#ef4444" },
            ],
          },
        },
      });
    });

    // Login the new user
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("An unexpected error occurred during registration");
  }
}

export async function loginAction(prevState: any, formData: FormData) {
  const { email, password } = Object.fromEntries(formData);
  try {
    await signIn("credentials", {
      email: email as string,
      password: password as string,
      redirectTo: "/dashboard",
    });
    return { error: null };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid credentials." };
        default:
          return { error: "Something went wrong." };
      }
    }
    // Rethrow NEXT_REDIRECT
    throw error;
  }
}
