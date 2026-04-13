import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db/prisma";
import { encrypt, decrypt } from "@/lib/encryption";
import { authConfig } from "./auth.config";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { Adapter } from "@auth/core/adapters";

const defaultAdapter = PrismaAdapter(prisma) as Adapter;

const customPrismaAdapter: Adapter = {
  ...defaultAdapter,
  linkAccount: async (account) => {
    const mutableAccount = { ...account };
    try {
      if (mutableAccount.access_token) {
        mutableAccount.access_token = encrypt(mutableAccount.access_token);
      }
      if (mutableAccount.refresh_token) {
        mutableAccount.refresh_token = encrypt(mutableAccount.refresh_token);
      }
      if (mutableAccount.id_token) {
        mutableAccount.id_token = encrypt(mutableAccount.id_token as string);
      }
    } catch (error) {
      console.error("[Auth] Token encryption failed during linkAccount:", error);
      throw new Error("Failed to encrypt integration tokens");
    }
    return defaultAdapter.linkAccount!(mutableAccount) as any;
  }
};

export async function getProviderTokens(accountId: string) {
  const account = await prisma.account.findUnique({
    where: { id: accountId },
    select: { access_token: true, refresh_token: true, id_token: true }
  });
  if (!account) return null;
  
  return {
    access_token: account.access_token ? decrypt(account.access_token) : null,
    refresh_token: account.refresh_token ? decrypt(account.refresh_token) : null,
    id_token: account.id_token ? decrypt(account.id_token) : null,
  };
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: customPrismaAdapter,
  providers: [
    ...authConfig.providers.filter(p => p.id !== "credentials"),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = z.object({
          email: z.string().email(),
          password: z.string().min(8),
        }).safeParse(credentials);
        if (!parsed.success) return null;
        
        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        });
        if (!user || !user.hashedPassword) return null;
        const valid = await bcrypt.compare(parsed.data.password, user.hashedPassword);
        if (!valid) return null;
        
        return { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          role: user.role, 
          tenantId: user.tenantId as string 
        };
      },
    }),
  ],
});
