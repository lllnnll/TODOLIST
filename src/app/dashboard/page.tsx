"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RecommendedTask, Task, TaskFilter } from "@/types/task";
import { UserProgress } from "@/types/user";
import Sidebar from "@/components/Sidebar";
import TodoList from "@/components/TodoList";
import TaskModal from "@/components/TaskModal";
import TaskCalendar from "@/components/TaskCalendar";

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [filter, setFilter] = useState<TaskFilter>("all");
    const [view, setView] = useState<"list" | "calendar">("list");
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
    const [recommendations, setRecommendations] = useState<RecommendedTask[]>([]);
    const [progress, setProgress] = useState<UserProgress | null>(null);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/tasks?filter=${filter}`);
            if (res.ok) {
                const data = await res.json();
                setTasks(data);
            }
        } catch (error) {
            console.error("Failed to fetch tasks:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRecommendations = async () => {
        try {
            const res = await fetch("/api/tasks/recommendations?limit=3");
            if (res.ok) {
                const data = await res.json();
                setRecommendations(data);
            }
        } catch (error) {
            console.error("Failed to fetch recommendations:", error);
        }
    };

    const fetchProgress = async () => {
        try {
            const res = await fetch("/api/tasks/progress");
            if (res.ok) {
                const data = await res.json();
                setProgress(data);
            }
        } catch (error) {
            console.error("Failed to fetch progress:", error);
        }
    };

    const refreshDashboardData = () => {
        fetchTasks();
        fetchRecommendations();
        fetchProgress();
    };

    useEffect(() => {
        if (status === "authenticated") {
            fetchTasks();
            fetchRecommendations();
            fetchProgress();
        }
    }, [status, filter]);

    const handleCreateTask = () => {
        setEditingTask(undefined);
        setIsModalOpen(true);
    };

    const handleEditTask = (task: Task) => {
        setEditingTask(task);
        setIsModalOpen(true);
    };

    // Cherche une tâche (racine ou sous-tâche) par id dans l'état courant
    const findTaskById = (allTasks: Task[], id: string): Task | undefined => {
        for (const t of allTasks) {
            if (t.id === id) return t;
            if (t.subTasks) {
                const found = t.subTasks.find((st) => st.id === id);
                if (found) return found;
            }
        }
        return undefined;
    };

    const handleToggleStatus = async (id: string) => {
        // trouver la valeur actuelle (tâche ou sous-tâche)
        const current = findTaskById(tasks, id);
        const nextStatus = current ? !current.status : undefined;

        // Optimistic update : met à jour tâches et sous-tâches
        setTasks((prev) =>
            prev.map((t) => {
                const toggle = (task: Task): Task =>
                    task.id === id ? { ...task, status: !task.status } : task;

                let updated: Task = toggle(t);

                if (t.subTasks && t.subTasks.length > 0) {
                    const newSubs = t.subTasks.map(toggle);
                    // si une sous-tâche a changé, on met à jour le parent
                    if (newSubs !== t.subTasks) {
                        updated = { ...updated, subTasks: newSubs };
                    }
                }

                return updated;
            })
        );

        try {
            const res = await fetch(`/api/tasks/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: nextStatus }),
            });
            if (!res.ok) {
                fetchTasks(); // rollback si échec
            }
            fetchRecommendations();
            fetchProgress();
        } catch (error) {
            fetchTasks(); // rollback si échec
        }
    };

    const handleToggleFavorite = async (id: string) => {
        const current = findTaskById(tasks, id);
        if (!current) return;
        const nextFavorite = !current.favorite;

        //met à jour tâches et sous-tâches
        setTasks((prev) =>
            prev.map((t) => {
                const toggle = (task: Task): Task =>
                    task.id === id ? { ...task, favorite: !task.favorite } : task;

                let updated: Task = toggle(t);

                if (t.subTasks && t.subTasks.length > 0) {
                    const newSubs = t.subTasks.map(toggle);
                    if (newSubs !== t.subTasks) {
                        updated = { ...updated, subTasks: newSubs };
                    }
                }

                return updated;
            })
        );

        try {
            const res = await fetch(`/api/tasks/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ favorite: nextFavorite }),
            });
            if (!res.ok) {
                fetchTasks();
            }
            fetchRecommendations();
            fetchProgress();
        } catch (error) {
            fetchTasks();
        }
    };

    const handleDeleteTask = async (id: string) => {
        //supprime la tâche et l'éventuelle sous-tâche dans les parents
        setTasks((prev) =>
            prev
                .filter((t) => t.id !== id)
                .map((t) => ({
                    ...t,
                    subTasks: t.subTasks?.filter((st) => st.id !== id),
                }))
        );

        try {
            const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
            if (!res.ok) {
                fetchTasks();
            }
            fetchRecommendations();
            fetchProgress();
        } catch (error) {
            fetchTasks();
        }
    };

    const rootTasks = tasks.filter((t) => !t.parentId);

    if (status === "loading") {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-950">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">
            <Sidebar
                currentFilter={filter}
                onFilterChange={setFilter}
                currentView={view}
                onViewChange={setView}
                session={session}
                tasks={tasks}
                progress={progress}
            />

            <main className="flex-1 flex flex-col overflow-hidden relative">
                <div className="p-8 pb-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold capitalize">
                            {filter === "all" ? "Mes tâches" : `Tâches ${filter}`}
                        </h1>
                        <p className="text-xs text-zinc-500 mt-1">
                            Vue {view === "list" ? "liste" : "calendrier"}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleCreateTask}
                            className="rounded-xl bg-blue-600 px-5 py-2.5 font-medium transition-all hover:bg-blue-500 active:scale-95 flex items-center gap-2"
                        >
                            <span className="text-xl">+</span> New Task
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-8 pb-12">
                    {recommendations.length > 0 && (
                        <div className="mb-8 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-400">
                                    Recommandées
                                </h2>
                                <button
                                    onClick={fetchRecommendations}
                                    className="text-xs text-zinc-400 hover:text-zinc-200"
                                >
                                    Actualiser
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {recommendations.map((task) => (
                                    <button
                                        key={task.id}
                                        onClick={() => handleEditTask(task)}
                                        className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-left hover:border-blue-500/40 transition-all"
                                    >
                                        <p className="font-semibold text-white truncate">{task.title}</p>
                                        <p className="mt-1 text-xs text-zinc-500 line-clamp-2">
                                            {task.recommendationReasons.join(" • ")}
                                        </p>
                                        <p className="mt-3 text-[10px] uppercase tracking-[0.12em] text-blue-400">
                                            Score {task.recommendationScore}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {loading && rootTasks.length === 0 ? (
                        <div className="flex h-64 items-center justify-center">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-400"></div>
                        </div>
                    ) : (
                        view === "list" ? (
                            <TodoList
                                tasks={rootTasks}
                                onToggleStatus={handleToggleStatus}
                                onToggleFavorite={handleToggleFavorite}
                                onEdit={handleEditTask}
                                onDelete={handleDeleteTask}
                                onRefresh={fetchTasks}
                            />
                        ) : (
                            <TaskCalendar
                                tasks={rootTasks}
                                onToggleStatus={handleToggleStatus}
                                onToggleFavorite={handleToggleFavorite}
                                onEdit={handleEditTask}
                                onDelete={handleDeleteTask}
                            />
                        )
                    )}
                </div>
            </main>

            {isModalOpen && (
                <TaskModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    task={editingTask}
                    onSuccess={refreshDashboardData}
                />
            )}
        </div>
    );
}
