import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { TaskService } from "@/lib/task.service";
import { TaskFactory } from "@/lib/task.factory";

/**
 * GET /api/tasks — List tasks for the authenticated user
 * POST /api/tasks — Create a new task
 */

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") || "all";

    try {
        const tasks = await TaskService.getTasks((session.user as any).id, filter);
        return NextResponse.json(tasks);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const taskData = TaskFactory.createFromRequest(body);
        const newTask = await TaskService.createTask((session.user as any).id, taskData);

        return NextResponse.json(newTask, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}
