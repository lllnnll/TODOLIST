// Layer: Shared Types — Entities & Interfaces

export interface Task {
    id: string;
    title: string;
    description?: string | null;
    category?: string | null;
    status: boolean;
    favorite: boolean;
    estimatedTime?: number | null;
    deadLine?: Date | string | null;
    reminder: string[];
    parentId?: string | null;
    userId: string;
    createdAt: Date | string;
    subTasks?: Task[];
}

export interface CreateTaskInput {
    title: string;
    description?: string;
    category?: string;
    estimatedTime?: number;
    deadLine?: string;
    parentId?: string;
}

export interface UpdateTaskInput {
    title?: string;
    description?: string;
    category?: string;
    status?: boolean;
    favorite?: boolean;
    estimatedTime?: number;
    deadLine?: string | null;
}

export interface RecommendedTask extends Task {
    recommendationScore: number;
    recommendationReasons: string[];
}

export type TaskFilter = "all" | "active" | "completed" | "favorites";
