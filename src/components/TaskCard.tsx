"use client";

import { Task } from "@/types/task";
import { useState } from "react";

interface TaskCardProps {
    task: Task;
    onToggleStatus: (id: string) => void;
    onToggleFavorite: (id: string) => void;
    onEdit: (task: Task) => void;
    onDelete: (id: string) => void;
    onRefresh?: () => void;
}

export default function TaskCard({
    task,
    onToggleStatus,
    onToggleFavorite,
    onEdit,
    onDelete,
    onRefresh,
}: TaskCardProps) {
    const isExpired = task.deadLine && new Date(task.deadLine) < new Date() && !task.status;
    const [subtaskTitle, setSubtaskTitle] = useState("");
    const [addingSubtask, setAddingSubtask] = useState(false);

    const handleDeleteSubtask = async (subtaskId: string) => {
        try {
            const res = await fetch(`/api/tasks/${subtaskId}`, {
                method: "DELETE",
            });

            if (res.ok) {
                onRefresh && onRefresh();
            }
        } catch (error) {
            console.error("Failed to delete subtask", error);
        }
    };

    const handleAddSubtask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!subtaskTitle.trim()) return;
        setAddingSubtask(true);

        try {
            const res = await fetch("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: subtaskTitle.trim(),
                    parentId: task.id,
                    category: task.category,
                }),
            });

            if (res.ok) {
                setSubtaskTitle("");
                onRefresh && onRefresh();
            }
        } catch (error) {
            console.error("Failed to create subtask", error);
        } finally {
            setAddingSubtask(false);
        }
    };

    return (
        <div className={`group relative flex flex-col p-6 rounded-2xl border transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] ${task.status
            ? "bg-zinc-900/30 border-zinc-800/50 opacity-70"
            : "bg-zinc-900 border-zinc-800 hover:border-zinc-700"
            }`}>
            <div className="flex justify-between items-start mb-4">
                <button
                    onClick={() => onToggleStatus(task.id)}
                    className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all ${task.status
                        ? "bg-green-500 border-green-500 text-black"
                        : "border-zinc-700 hover:border-blue-500"
                        }`}
                >
                    {task.status && <span className="text-xs font-bold">✓</span>}
                </button>

                <button
                    onClick={() => onToggleFavorite(task.id)}
                    className={`text-xl transition-all active:scale-150 ${task.favorite ? "text-yellow-400" : "text-zinc-700 group-hover:text-zinc-600"
                        }`}
                >
                    {task.favorite ? "★" : "☆"}
                </button>
            </div>

            <div className="flex-1 cursor-pointer" onClick={() => onEdit(task)}>
                <h3 className={`text-lg font-bold mb-2 transition-all ${task.status ? "line-through text-zinc-500" : "text-white"
                    }`}>
                    {task.title}
                </h3>
                <p className="text-sm text-zinc-500 line-clamp-2 mb-4 leading-relaxed">
                    {task.description || "No description provided."}
                </p>
            </div>

            {/* Sous-tâches */}
            {task.subTasks && task.subTasks.length > 0 && (
                <div className="mt-3 space-y-1">
                    {task.subTasks.map((sub) => (
                        <div
                            key={sub.id}
                            className="relative z-10 flex items-center justify-between bg-zinc-950/40 border border-zinc-800/60 rounded-xl px-3 py-1.5 text-[11px]"
                        >
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => onToggleStatus(sub.id)}
                                    className={`h-4 w-4 rounded border flex items-center justify-center text-[9px] ${sub.status
                                        ? "bg-green-500 border-green-500 text-black"
                                        : "border-zinc-600"
                                        }`}
                                >
                                    {sub.status && "✓"}
                                </button>
                                <span
                                    className={`truncate ${sub.status ? "line-through text-zinc-500" : "text-zinc-300"
                                        }`}
                                >
                                    {sub.title}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => onToggleFavorite(sub.id)}
                                    className={`text-xs ${sub.favorite ? "text-yellow-400" : "text-zinc-600"
                                        }`}
                                >
                                    {sub.favorite ? "★" : "☆"}
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteSubtask(sub.id);
                                    }}
                                    className="text-xs text-red-400 hover:text-red-300 cursor-pointer px-1 py-0.5"
                                    aria-label="Supprimer la sous-tâche"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <form onSubmit={handleAddSubtask} className="mt-3 flex items-center gap-2">
                <input
                    type="text"
                    placeholder="Ajouter une sous-tâche..."
                    value={subtaskTitle}
                    onChange={(e) => setSubtaskTitle(e.target.value)}
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-[12px] text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500"
                />
                <button
                    type="submit"
                    disabled={addingSubtask}
                    className="text-xs px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50"
                >
                    +
                </button>
            </form>

            <div className="flex items-center justify-between mt-4">
                <div className="flex flex-col gap-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border w-fit ${task.category === "Work" ? "bg-blue-500/10 border-blue-500/20 text-blue-400" :
                        task.category === "Health" ? "bg-red-500/10 border-red-500/20 text-red-400" :
                            "bg-zinc-800 border-zinc-700 text-zinc-500"
                        }`}>
                        {task.category || "General"}
                    </span>

                    {task.deadLine && (
                        <span className={`text-[10px] flex items-center gap-1 mt-1 ${isExpired ? "text-red-400 font-bold" : "text-zinc-500"
                            }`}>
                            📅 {new Date(task.deadLine).toLocaleDateString()}
                        </span>
                    )}
                </div>

                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => onEdit(task)}
                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all shadow-sm"
                    >
                        ✏️
                    </button>
                    <button
                        onClick={() => onDelete(task.id)}
                        className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500 text-red-400 hover:text-white transition-all shadow-sm"
                    >
                        🗑️
                    </button>
                </div>
            </div>
        </div>
    );
}
