import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { TaskService } from "@/lib/task.service";

export async function GET() {
    const session = await getServerSession(authOptions);
    const userId =
        session?.user && "id" in session.user
            ? (session.user as { id?: string }).id
            : undefined;

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const progress = await TaskService.getUserProgress(userId);
        return NextResponse.json(progress);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Internal error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
