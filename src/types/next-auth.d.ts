// src/types/next-auth.d.ts
import { DefaultSession } from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
  // 1. Tell NextAuth that the Session User has these extra fields
  interface Session {
    user: {
      id: string
      role: string
    } & DefaultSession["user"]
  }

  // 2. Tell NextAuth that the User object (from authorize) has these fields
  interface User {
    id: string
    role: string
  }
}

declare module "next-auth/jwt" {
  // 3. Tell NextAuth that the JWT token contains these fields
  interface JWT {
    id: string
    role: string
  }
}