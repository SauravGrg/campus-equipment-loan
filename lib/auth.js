// Login settings for next-auth (from the week 13 auth demo).
// They live here instead of in route.js because Next.js 16.4 only lets
// a route.js file export GET, POST, etc.
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { openDB } from "@/lib/db";

export const authOptions = {
    providers: [
        CredentialsProvider({
        name: "Credentials",
        credentials: {
            email: { label: "Email", type: "text" },
            password: { label: "Password", type: "password" }
        },
        async authorize(credentials) {

            const db = await openDB();

            // Try to find user by email
            const user = await db.get("SELECT * FROM users WHERE email = ?", [
            credentials.email
            ]);

            if (!user) {
            console.log("No user found for", credentials.email);
            return null;
            }

            // Compare passwords
            const valid = await bcrypt.compare(credentials.password, user.password);
            if (!valid) {
            console.log("Invalid password");
            return null;
            }

            console.log("Login successful:", user.email);
            // role is added so we know if this is a Coordinator or Depot Staff
            return { id: user.id, email: user.email, name: user.name, role: user.role };
        }
        })
    ],

    // Carry the role from the user -> into the JWT -> into the session
    callbacks: {
        async jwt({ token, user }) {
        // user is only there right after logging in
        if (user) {
            token.role = user.role;
        }
        return token;
        },
        async session({ session, token }) {
        session.user.role = token.role;
        return session;
        }
    },

    session: {
        strategy: "jwt"
    },

    pages: {
        signIn: "/login"
    }
    };

    // Returns the logged in user's role ("coordinator" or "depot"),
    // or null if nobody is logged in
    export async function getUserRole() {
    const session = await getServerSession(authOptions);

    if (!session) {
        return null;
    }

    return session.user.role;
}