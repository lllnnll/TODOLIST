import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcrypt";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const user = await prisma.user.findUnique({
                    where: {
                        email: credentials.email,
                    },
                });

                if (!user || !user.password) {
                    return null;
                }

                const isPasswordCorrect = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isPasswordCorrect) {
                    return null;
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    image: user.image,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id;
            }

            if (trigger === "update" && session) {
                const updatedSession = session as {
                    name?: string | null;
                    image?: string | null;
                };

                if (updatedSession.name !== undefined) {
                    token.name = updatedSession.name;
                }

                if (updatedSession.image !== undefined) {
                    token.image = updatedSession.image;
                }
            }

            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                const sessionUser = session.user as typeof session.user & { id?: string };
                sessionUser.id = typeof token.id === "string" ? token.id : undefined;
                session.user.name = token.name;
                session.user.image = token.image as string | null | undefined;
            }
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
};
