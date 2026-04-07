import { CreateTaskInput, UpdateTaskInput } from "@/types/task";

export class TaskFactory {
    static createFromRequest(rawData: any): CreateTaskInput {
        if (!rawData.title || typeof rawData.title !== "string" || rawData.title.trim() === "") {
            throw new Error("Title is required and must be a string");
        }

        return {
            title: rawData.title.trim(),
            description: rawData.description || undefined,
            category: rawData.category || "General",
            estimatedTime: rawData.estimatedTime ? Number(rawData.estimatedTime) : undefined,
            deadLine: rawData.deadLine || undefined,
            parentId: rawData.parentId || undefined,
        };
    }

    static updateFromRequest(rawData: any): UpdateTaskInput {
        const input: UpdateTaskInput = {};

        if (rawData.title !== undefined) input.title = rawData.title;
        if (rawData.description !== undefined) input.description = rawData.description;
        if (rawData.category !== undefined) input.category = rawData.category;
        if (rawData.status !== undefined) input.status = Boolean(rawData.status);
        if (rawData.favorite !== undefined) input.favorite = Boolean(rawData.favorite);
        if (rawData.estimatedTime !== undefined) input.estimatedTime = Number(rawData.estimatedTime);
        if (rawData.deadLine !== undefined) input.deadLine = rawData.deadLine;

        return input;
    }
}
