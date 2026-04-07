import { prisma } from "./prisma";
import { CreateTaskInput, UpdateTaskInput } from "@/types/task";
import { UserProgress } from "@/types/user";
import { Prisma } from "@prisma/client";

export class TaskService {
    static async getTasks(userId: string, filter: string = "all") {
        const where: Prisma.TaskWhereInput = { userId };

        if (filter === "active") {
            where.status = false;
        } else if (filter === "completed") {
            where.status = true;
        } else if (filter === "favorites") {
            where.favorite = true;
        }

        return await prisma.task.findMany({
            where,
            orderBy: { createdAt: "desc" },
            include: { subTasks: true },
        });
    }

    static async createTask(userId: string, data: CreateTaskInput) {
        return await prisma.task.create({
            data: {
                ...data,
                userId,
                deadLine: data.deadLine ? new Date(data.deadLine) : null,
            },
        });
    }

    static async updateTask(id: string, userId: string, data: UpdateTaskInput) {
        const task = await prisma.task.findUnique({
            where: { id },
        });

        if (!task || task.userId !== userId) {
            throw new Error("Task not found or unauthorized");
        }

        return await prisma.task.update({
            where: { id },
            data: {
                ...data,
                deadLine: data.deadLine ? new Date(data.deadLine) : data.deadLine === null ? null : undefined,
            },
        });
    }

    static async toggleTask(id: string, userId: string) {
        const task = await prisma.task.findUnique({
            where: { id },
        });

        if (!task || task.userId !== userId) {
            throw new Error("Task not found or unauthorized");
        }

        return await prisma.task.update({
            where: { id },
            data: { status: !task.status },
        });
    }

    static async deleteTask(id: string, userId: string) {
        const task = await prisma.task.findUnique({
            where: { id },
            include: { subTasks: true },
        });

        if (!task || task.userId !== userId) {
            throw new Error("Task not found or unauthorized");
        }

        // Supprimer d'abord les sous‑tâches pour éviter les erreurs
        return await prisma.$transaction(async (tx) => {
            await tx.task.deleteMany({
                where: { parentId: id },
            });

            return tx.task.delete({
                where: { id },
            });
        });
    }

    static async getRecommendedTasks(userId: string, limit: number = 3) {
        const tasks = await prisma.task.findMany({
            where: {
                userId,
                status: false,
                parentId: null,
            },
            include: {
                subTasks: true,
            },
        });

        const now = new Date();

        const scored = tasks.map((task) => {
            let score = 0;
            const reasons: string[] = [];

            if (task.deadLine) {
                const hoursUntilDeadline = (new Date(task.deadLine).getTime() - now.getTime()) / (1000 * 60 * 60);

                if (hoursUntilDeadline < 0) {
                    score += 120;
                    reasons.push("En retard");
                } else if (hoursUntilDeadline <= 24) {
                    score += 100;
                    reasons.push("Échéance < 24h");
                } else if (hoursUntilDeadline <= 72) {
                    score += 70;
                    reasons.push("Échéance proche");
                } else if (hoursUntilDeadline <= 24 * 7) {
                    score += 40;
                    reasons.push("À faire cette semaine");
                }
            }

            if (task.favorite) {
                score += 30;
                reasons.push("Tâche favorite");
            }

            const ageInDays = (now.getTime() - new Date(task.createdAt).getTime()) / (1000 * 60 * 60 * 24);
            if (ageInDays >= 7) {
                score += 15;
                reasons.push("Ancienne tâche non traitée");
            }

            if (typeof task.estimatedTime === "number") {
                if (task.estimatedTime <= 30) {
                    score += 12;
                    reasons.push("Quick win");
                } else if (task.estimatedTime >= 180) {
                    score -= 5;
                }
            }

            const completedSubTasks = task.subTasks.filter((subTask) => subTask.status).length;
            if (task.subTasks.length > 0 && completedSubTasks > 0) {
                score += 8;
                reasons.push("Progression déjà lancée");
            }

            if (reasons.length === 0) {
                reasons.push("Priorité standard");
            }

            return {
                ...task,
                recommendationScore: score,
                recommendationReasons: reasons,
            };
        });

        return scored
            .sort((taskA, taskB) => taskB.recommendationScore - taskA.recommendationScore)
            .slice(0, Math.max(1, limit));
    }

    static async getUserProgress(userId: string): Promise<UserProgress> {
        const completedTasks = await prisma.task.findMany({
            where: {
                userId,
                status: true,
            },
            select: {
                id: true,
                favorite: true,
                estimatedTime: true,
                parentId: true,
            },
        });

        const points = completedTasks.reduce((totalPoints, task) => {
            let taskPoints = task.parentId ? 10 : 20;

            if (task.favorite) {
                taskPoints += 5;
            }

            if (typeof task.estimatedTime === "number") {
                if (task.estimatedTime <= 30) {
                    taskPoints += 5;
                } else if (task.estimatedTime >= 120) {
                    taskPoints += 10;
                }
            }

            return totalPoints + taskPoints;
        }, 0);

        const pointsPerLevel = 120;
        const level = Math.floor(points / pointsPerLevel) + 1;
        const currentLevelMinPoints = (level - 1) * pointsPerLevel;
        const nextLevelPoints = level * pointsPerLevel;
        const pointsInLevel = points - currentLevelMinPoints;
        const pointsToNextLevel = Math.max(0, nextLevelPoints - points);

        return {
            points,
            level,
            pointsInLevel,
            pointsToNextLevel,
            currentLevelMinPoints,
            nextLevelPoints,
            completedTasks: completedTasks.length,
        };
    }
}
