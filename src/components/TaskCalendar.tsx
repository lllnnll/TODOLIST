"use client";

import React from "react";
import { Task } from "@/types/task";

interface TaskCalendarProps {
    tasks: Task[];
    onToggleStatus: (id: string) => void;
    onToggleFavorite: (id: string) => void;
    onEdit: (task: Task) => void;
    onDelete: (id: string) => void;
}

// Regroupe les tâches par date de deadline (YYYY-MM-DD)
function groupTasksByDate(tasks: Task[]): Record<string, Task[]> {
    const map: Record<string, Task[]> = {};

    tasks.forEach((task) => {
        if (!task.deadLine) return;
        const dateKey = new Date(task.deadLine).toISOString().split("T")[0];
        if (!map[dateKey]) map[dateKey] = [];
        map[dateKey].push(task);
    });

    return map;
}

// Construit une liste de jours autour du mois en cours pour un rendu calendrier simple
function buildMonthDays(reference: Date) {
    const year = reference.getFullYear();
    const month = reference.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const days: Date[] = [];

    // Commencer le calendrier au lundi de la première semaine affichée
    const start = new Date(firstDayOfMonth);
    const startDay = (start.getDay() + 6) % 7; // 0 = lundi
    start.setDate(start.getDate() - startDay);

    // Afficher 6 semaines (42 jours) pour couvrir tous les cas
    for (let i = 0; i < 42; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        days.push(d);
    }

    return { days, firstDayOfMonth, lastDayOfMonth };
}

export default function TaskCalendar({
    tasks,
    onToggleStatus,
    onToggleFavorite,
    onEdit,
    onDelete,
}: TaskCalendarProps) {
    const [currentDate, setCurrentDate] = React.useState(() => new Date());

    const tasksByDate = groupTasksByDate(tasks);
    const { days, firstDayOfMonth, lastDayOfMonth } = buildMonthDays(currentDate);

    const monthLabel = currentDate.toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
    });

    const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-xl font-semibold">Calendrier des tâches</h2>
                    <p className="text-[11px] text-zinc-500">
                        Seules les tâches avec une date limite apparaissent dans le calendrier.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            setCurrentDate((prev) => {
                                const d = new Date(prev);
                                d.setMonth(d.getMonth() - 1);
                                return d;
                            })
                        }
                        className="h-7 w-7 rounded-full border border-zinc-700 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white flex items-center justify-center"
                    >
                        ‹
                    </button>
                    <span className="text-sm text-zinc-400 capitalize min-w-[120px] text-center">
                        {monthLabel}
                    </span>
                    <button
                        type="button"
                        onClick={() =>
                            setCurrentDate((prev) => {
                                const d = new Date(prev);
                                d.setMonth(d.getMonth() + 1);
                                return d;
                            })
                        }
                        className="h-7 w-7 rounded-full border border-zinc-700 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white flex items-center justify-center"
                    >
                        ›
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-xs font-semibold text-zinc-500 mb-2">
                {weekDays.map((d) => (
                    <div key={d} className="text-center uppercase tracking-wide">
                        {d}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-2 flex-1">
                {days.map((day) => {
                    const key = day.toISOString().split("T")[0];
                    const dayTasks = tasksByDate[key] || [];
                    const isCurrentMonth = day >= firstDayOfMonth && day <= lastDayOfMonth;
                    const isToday = new Date().toDateString() === day.toDateString();

                    return (
                        <div
                            key={key}
                            className={`flex flex-col rounded-2xl border p-2 min-h-[110px] bg-zinc-900/60 ${
                                isCurrentMonth
                                    ? "border-zinc-800"
                                    : "border-zinc-900 opacity-60"
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <span
                                    className={`text-xs ${
                                        isToday ? "text-blue-400 font-semibold" : "text-zinc-400"
                                    }`}
                                >
                                    {day.getDate()}
                                </span>
                                {dayTasks.length > 0 && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400">
                                        {dayTasks.length}
                                    </span>
                                )}
                            </div>

                            <div className="space-y-1 overflow-y-auto custom-scrollbar">
                                {dayTasks.map((task) => (
                                    <div
                                        key={task.id}
                                        onClick={() => onEdit(task)}
                                        className={`w-full px-2 py-1 rounded-lg text-[11px] truncate flex items-center gap-1 cursor-pointer ${
                                            task.status
                                                ? "bg-zinc-800/80 text-zinc-500 line-through"
                                                : "bg-zinc-800 text-zinc-200"
                                        }`}
                                    >
                                        <span
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onToggleStatus(task.id);
                                            }}
                                            className={`h-3 w-3 rounded border flex items-center justify-center text-[8px] mr-1 ${
                                                task.status
                                                    ? "bg-green-500 border-green-500 text-black"
                                                    : "border-zinc-600"
                                            }`}
                                        >
                                            {task.status && "✓"}
                                        </span>
                                        <span className="flex-1 truncate">{task.title}</span>
                                        <span
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onToggleFavorite(task.id);
                                            }}
                                            className={`text-[11px] ${
                                                task.favorite ? "text-yellow-400" : "text-zinc-500"
                                            }`}
                                        >
                                            {task.favorite ? "★" : "☆"}
                                        </span>
                                        <span
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDelete(task.id);
                                            }}
                                            className="ml-1 text-[11px] text-red-400 hover:text-red-300"
                                        >
                                            🗑️
                                        </span>
                                    </div>
                                ))}

                                {dayTasks.length === 0 && (
                                    <div className="flex-1 text-[10px] text-zinc-700 italic">
                                        Aucune tâche
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Tâches sans date de deadline */}
            {tasks.filter((t) => !t.deadLine).length > 0 && (
                <div className="mt-4 border-t border-zinc-800 pt-3">
                    <p className="text-[11px] text-zinc-500 mb-2 uppercase tracking-[0.2em]">
                        Sans date
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {tasks
                            .filter((t) => !t.deadLine)
                            .map((task) => (
                                <div
                                    key={task.id}
                                    className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 flex items-center gap-2"
                                >
                                    <span
                                        onClick={() => onEdit(task)}
                                        className="cursor-pointer hover:underline"
                                    >
                                        {task.title}
                                    </span>
                                    <span
                                        onClick={() => onToggleFavorite(task.id)}
                                        className={`cursor-pointer ${
                                            task.favorite ? "text-yellow-400" : "text-zinc-500"
                                        }`}
                                    >
                                        {task.favorite ? "★" : "☆"}
                                    </span>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
}

