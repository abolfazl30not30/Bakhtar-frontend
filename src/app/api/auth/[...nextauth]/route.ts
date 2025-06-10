// for app router: src/app/api/auth/[...nextauth]/route.ts
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { login } from "@/api/auth/authService";

const handler = NextAuth({
    pages: { signIn: "/fa/auth" },   // or /en/auth etc.
    providers: [
        Credentials({
            id: "credentials",
            name: "OTP",
            credentials: {
                phonenumber: { label: "phonenumber", type: "text" },
                email:       { label: "email",       type: "text" },
                otp:         { label: "otp",         type: "text" },
                accessToken: { label: "token",       type: "hidden" },
            },
            async authorize(creds, req) {
                /* If token already pre-fetched (useOtpLogin) we skip network */
                if (creds?.accessToken) {
                    return { id: creds.phonenumber ?? creds.email!, accessToken: creds.accessToken };
                }
                /* Fallback: call login right here */
                const res = await login(creds as LoginPayload);
                return { id: creds?.phonenumber ?? creds?.email!, accessToken: res.access_token };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user?.accessToken) token.accessToken = user.accessToken;
            return token;
        },
        async session({ session, token }) {
            session.accessToken = token.accessToken as string;
            return session;
        },
    },
});
export { handler as GET, handler as POST };
