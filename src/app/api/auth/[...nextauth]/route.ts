// src/app/api/auth/[...nextauth]/route.ts
import NextAuth, {
    DefaultSession,
    DefaultUser,
    NextAuthOptions,
} from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { login } from "@/api/auth/authService";
import {LoginPayload} from "@/types/types";

/* ─── Module augmentation ───────────────────────────────── */
declare module "next-auth" {
    interface Session extends DefaultSession {
        accessToken: string;
    }
    interface User extends DefaultUser {
        accessToken: string;
    }
}
declare module "next-auth/jwt" {
    interface JWT {
        accessToken?: string;
    }
}

/* ─── NextAuth options ──────────────────────────────────── */
const authOptions: NextAuthOptions = {
    secret:process.env.NEXTAUTH_SECRET,
    pages: {
        signIn: "/", // or "/en/auth"
    },
    providers: [
        Credentials({
            id: "credentials",
            name: "OTP",
            credentials: {
                phonenumber: { label: "Phone", type: "text" },
                email:       { label: "Email", type: "text" },
                otp:         { label: "OTP",   type: "text" },
                accessToken: { label: "Token", type: "hidden" },
            },
            async authorize(credentials) {
                if (!credentials) return null;
                const { phonenumber, email, otp, accessToken } = credentials;
                const id = phonenumber ?? email;
                if (!id || !otp) return null;

                // If token already provided by the client, skip API call
                if (accessToken) {
                    return { id, accessToken };
                }

                // Otherwise call login endpoint
                const res = await login({ phonenumber, email, otp } as LoginPayload);
                return { id, accessToken: res.access_token };
            },
        }),
    ],

    callbacks: {
        async jwt({ token, user }) {
            // user is type-augmented to include accessToken
            if (user) {
                token.accessToken = user.accessToken;
            }
            return token;
        },
        async session({ session, token }) {
            // session is type-augmented to include accessToken
            session.accessToken = token.accessToken!;
            return session;
        },
    },
    events: {

        async signOut({ token }) {
            if (!token?.accessToken) return;
            try {
                await fetch(`https://avl-dev-demo-api.netflowai.com/api/v1/auth/logout`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token.accessToken}`,
                        "Content-Type": "application/json",
                    },
                });
            } catch (err) {
                console.error("Failed to call /auth/logout:", err);
            }
        },
    },
};

/* ─── Export only the route handlers ───────────────────── */
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
