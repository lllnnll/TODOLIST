"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { TaskFilter, Task } from "@/types/task";
import { UserProgress } from "@/types/user";

interface SidebarProps {
    currentFilter: TaskFilter;
    onFilterChange: (filter: TaskFilter) => void;
    currentView: "list" | "calendar";
    onViewChange: (view: "list" | "calendar") => void;
    session: {
        user?: {
            name?: string | null;
            email?: string | null;
            image?: string | null;
        };
    } | null;
    tasks?: Task[];
    progress?: UserProgress | null;
}

export default function Sidebar({
    currentFilter,
    onFilterChange,
    currentView,
    onViewChange,
    session,
    tasks = [],
    progress,
}: SidebarProps) {
    const filters: { id: TaskFilter; label: string; icon: string }[] = [
        { id: "all", label: "All Tasks", icon: "📋" },
        { id: "active", label: "Active", icon: "🕒" },
        { id: "completed", label: "Completed", icon: "✅" },
        { id: "favorites", label: "Favorites", icon: "⭐" },
    ];

    // Catégories dynamiques basées sur les tâches de l'utilisateur
    const categories = Array.from(
        new Set(
            tasks
                .map((t) => t.category || "General")
                .filter((c) => c && c.trim().length > 0)
        )
    );

    return (
        <div className="w-72 bg-zinc-900/50 border-r border-zinc-800 flex flex-col h-full overflow-hidden">
            <div className="p-8 border-b border-zinc-800/50">

                {progress && (
                    <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3">
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                            <span>Level {progress.level}</span>
                            <span>{progress.points} pts</span>
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-zinc-800 overflow-hidden">
                            <div
                                className="h-full bg-blue-500"
                                style={{
                                    width: `${Math.min(
                                        100,
                                        Math.round((progress.pointsInLevel / (progress.nextLevelPoints - progress.currentLevelMinPoints)) * 100)
                                    )}%`,
                                }}
                            />
                        </div>
                        <p className="mt-2 text-[10px] text-zinc-500">
                            {progress.pointsToNextLevel} pts pour le prochain level
                        </p>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-8 py-8">
                <div>
                    <p className="px-4 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-2">Vue</p>
                    <div className="grid grid-cols-2 gap-2 px-2 mb-4">
                        <button
                            onClick={() => onViewChange("list")}
                            className={`py-2 rounded-xl text-xs font-semibold transition-all ${currentView === "list"
                                ? "bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]"
                                : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                                }`}
                        >
                            Liste
                        </button>
                        <button
                            onClick={() => onViewChange("calendar")}
                            className={`py-2 rounded-xl text-xs font-semibold transition-all ${currentView === "calendar"
                                ? "bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]"
                                : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                                }`}
                        >
                            Calendrier
                        </button>
                    </div>

                    <p className="px-4 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-4">Filtres</p>
                    <div className="space-y-1">
                        {filters.map((f) => (
                            <button
                                key={f.id}
                                onClick={() => onFilterChange(f.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentFilter === f.id
                                    ? "bg-blue-600/10 text-blue-400 font-semibold shadow-[inset_0_0_20px_rgba(37,99,235,0.05)]"
                                    : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                                    }`}
                            >
                                <span className="text-lg">{f.icon}</span>
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <p className="px-4 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-4">Categories</p>
                    <div className="space-y-1">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 transition-all text-sm"
                            >
                                <span className="h-1.5 w-1.5 rounded-full bg-zinc-700"></span>
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="p-6 border-t border-zinc-800 bg-zinc-900/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-6">
                    <div className="h-10 w-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-sm font-medium overflow-hidden">
                        {session?.user?.image ? (
                            <img src={session.user.image} alt={session.user.name} />
                        ) : (
                            session?.user?.name?.[0] || 'U'
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{session?.user?.name || session?.user?.email}</p>
                        <p className="text-[10px] text-zinc-500 truncate">{session?.user?.email}</p>
                    </div>
                </div>
                <Link
                    href="/profile"
                    className="mb-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-zinc-800 text-zinc-300 hover:bg-zinc-800/60 transition-all text-sm font-medium"
                >
                    Mon profil
                </Link>
                <button
                    onClick={() => signOut()}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-zinc-800 text-zinc-400 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 transition-all text-sm font-medium"
                >
                    Sign Out
                </button>
            </div>
        </div>
    );
}
