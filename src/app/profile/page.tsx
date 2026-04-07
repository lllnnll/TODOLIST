"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ProfileData {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
}

export default function ProfilePage() {
    const { data: session, status, update } = useSession();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [name, setName] = useState("");
    const [image, setImage] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        const fetchProfile = async () => {
            if (status !== "authenticated") {
                return;
            }

            setLoading(true);
            setError("");

            try {
                const res = await fetch("/api/profile");

                if (!res.ok) {
                    const msg = await res.text();
                    setError(msg || "Failed to load profile");
                    return;
                }

                const data: ProfileData = await res.json();
                setProfile(data);
                setName(data.name || "");
                setImage(data.image || "");
            } catch {
                setError("An unexpected error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [status]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const res = await fetch("/api/profile", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    image,
                    currentPassword,
                    newPassword,
                }),
            });

            if (!res.ok) {
                const msg = await res.text();
                setError(msg || "Update failed");
                return;
            }

            const updated: ProfileData = await res.json();
            setProfile(updated);
            setCurrentPassword("");
            setNewPassword("");
            setSuccess("Profile updated successfully");

            await update({
                name: updated.name || undefined,
                image: updated.image || undefined,
            });
        } catch {
            setError("An unexpected error occurred");
        } finally {
            setSaving(false);
        }
    };

    if (status === "loading" || loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-950">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-white px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-2xl space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Mon profil</h1>
                        <p className="text-sm text-zinc-400 mt-1">Personnalisez vos informations utilisateur</p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                    >
                        Retour dashboard
                    </Link>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                    <div className="mb-6 flex items-center gap-4">
                        <div className="h-14 w-14 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-lg font-semibold overflow-hidden">
                            {image ? (
                                <img src={image} alt={name || "Avatar"} className="h-full w-full object-cover" />
                            ) : (
                                (name || session?.user?.email || "U")[0]
                            )}
                        </div>
                        <div>
                            <p className="font-semibold">{name || "Utilisateur"}</p>
                            <p className="text-sm text-zinc-500">{profile?.email}</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm text-zinc-300">Nom</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                                placeholder="Votre nom"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm text-zinc-300">URL de l&apos;avatar</label>
                            <input
                                type="text"
                                value={image}
                                onChange={(e) => setImage(e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                                placeholder="https://..."
                            />
                        </div>

                        <div className="pt-2 border-t border-zinc-800">
                            <p className="mb-3 text-sm font-medium text-zinc-300">Changer le mot de passe</p>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                                    placeholder="Mot de passe actuel"
                                />
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                                    placeholder="Nouveau mot de passe"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-2.5 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-sm text-emerald-400">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white transition-all hover:bg-blue-500 disabled:opacity-50"
                        >
                            {saving ? "Mise à jour..." : "Enregistrer les modifications"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
