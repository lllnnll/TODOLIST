import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        const userId =
            session?.user && "id" in session.user
                ? (session.user as { id?: string }).id
                : undefined;

        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                createdAt: true,
            },
        });

        if (!user) {
            return new NextResponse("User not found", { status: 404 });
        }

        return NextResponse.json(user);
    } catch (error) {
        console.error("PROFILE_GET_ERROR", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        const userId =
            session?.user && "id" in session.user
                ? (session.user as { id?: string }).id
                : undefined;

        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const { name, image, currentPassword, newPassword } = await req.json();

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                password: true,
            },
        });

        if (!user) {
            return new NextResponse("User not found", { status: 404 });
        }

        const dataToUpdate: {
            name?: string | null;
            image?: string | null;
            password?: string;
        } = {};

        if (typeof name === "string") {
            dataToUpdate.name = name.trim() || null;
        }

        if (typeof image === "string") {
            dataToUpdate.image = image.trim() || null;
        }

        if (newPassword) {
            if (!currentPassword) {
                return new NextResponse("Current password is required", { status: 400 });
            }

            if (!user.password) {
                return new NextResponse("Password update not available for this account", { status: 400 });
            }

            const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);

            if (!isPasswordCorrect) {
                return new NextResponse("Current password is incorrect", { status: 400 });
            }

            if (newPassword.length < 6) {
                return new NextResponse("New password must be at least 6 characters", { status: 400 });
            }

            dataToUpdate.password = await bcrypt.hash(newPassword, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: dataToUpdate,
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error("PROFILE_PATCH_ERROR", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
