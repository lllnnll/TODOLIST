"use client";

import { Task } from "@/types/task";
import TaskCard from "./TaskCard";

interface TodoListProps {
    tasks: Task[];
    onToggleStatus: (id: string) => void;
    onToggleFavorite: (id: string) => void;
    onEdit: (task: Task) => void;
    onDelete: (id: string) => void;
    onRefresh?: () => void;
}

export default function TodoList({
    tasks,
    onToggleStatus,
    onToggleFavorite,
    onEdit,
    onDelete,
    onRefresh,
}: TodoListProps) {
    if (tasks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-96 text-zinc-500">
                <p className="text-lg">No tasks</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {tasks.map((task) => (
                <TaskCard
                    key={task.id}
                    task={task}
                    onToggleStatus={onToggleStatus}
                    onToggleFavorite={onToggleFavorite}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onRefresh={onRefresh}
                />
            ))}
        </div>
    );
}
