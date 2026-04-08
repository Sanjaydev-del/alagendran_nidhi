import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        user_id: { label: "User ID", type: "text" },
        password: { label: "Password", type: "password" },
        branch_id: { label: "Branch ID", type: "text" }
      },
      async authorize(credentials) {
        if (!credentials?.user_id || !credentials?.password) return null
        const user = await prisma.user.findUnique({
          where: { user_id: credentials.user_id as string }
        })
        if (!user) return null
        if (credentials.branch_id && user.branch_id !== credentials.branch_id && user.role !== 'SUPER_ADMIN') {
          return null; // Reject if trying to log into wrong branch
        }
        const passwordsMatch = await bcrypt.compare(
          credentials.password as string,
          user.password
        )
        if (passwordsMatch) return { id: user.id, email: user.email, name: user.name, role: user.role }
        return null
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.role = user.role
      }
      return token
    },
    async session({ session, token }: any) {
      if (session.user) {
        session.user.role = token.role as string
      }
      return session
    }
  },
  pages: {
    signIn: '/login/user',
  },
  trustHost: true
})
