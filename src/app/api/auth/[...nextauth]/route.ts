
import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getUsers } from '@/lib/firestore'; // ✅ Using the correct import we fixed earlier
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

/**
 * 🔐 SECURE SESSION TRACKING - Audit Trail
 */
async function logSessionActivity(
  userId: string,
  action: string,
  metadata?: Record<string, any>
) {
  try {
    const timestamp = new Date().toISOString();
    const safeId = userId.replace(/[^a-zA-Z0-9]/g, '_');
    const logRef = doc(db, 'session_logs', `${safeId}_${Date.now()}`);
    await setDoc(logRef, {
      userId,
      action,
      timestamp,
      metadata: metadata || {},
    });
  } catch (error) {
    console.error('Failed to log session activity:', error);
  }
}

export const authOptions : NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Missing credentials');
        }

        // Logic to find user by email
        const users = await getUsers();
        const user = users.find(u => u.email === credentials.email);

        if (!user) {
          throw new Error('User not found');
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.email = user.email;
        token.iat = Math.floor(Date.now() / 1000); 
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.email = token.email as string;
      }
      return session;
    },
    async signIn({ user }) {
      if (user?.id) {
        await logSessionActivity(user.id, 'sign_in', {
          email: user.email,
          timestamp: new Date().toISOString(),
        });
      }
      return true;
    },
    
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt', 
    maxAge: 30 * 60, 
    updateAge: 24 * 60 * 60, 
  },
  // ❌ REMOVED MANUAL COOKIE CONFIG - Let NextAuth handle this automatically!
  // ❌ REMOVED JWT CONFIG - Let NextAuth use default secrets
  events: {
    async signIn({ user }) {
      console.log(`✓ User ${user?.email} signed in`);
    },

    async signOut({ token }) {
      console.log(`✓ User ${token?.email} signed out`);
      if (token?.id) {
        await logSessionActivity(token.id as string, 'sign_out');
      }
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };