import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { TaskService } from "@/lib/task.service";

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);
    const userId =
        session?.user && "id" in session.user
            ? (session.user as { id?: string }).id
            : undefined;

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const limitParam = Number(searchParams.get("limit") || 3);
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 10) : 3;

    try {
        const recommendations = await TaskService.getRecommendedTasks(userId, limit);
        return NextResponse.json(recommendations);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Internal error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
