"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 font-sans">
      <main className="flex min-h-screen w-full max-w-5xl flex-col items-center justify-center px-6 text-center sm:items-start sm:text-left">
        <div className="flex flex-col items-center gap-8 sm:items-start">

          <h1 className="max-w-2xl text-5xl font-bold tracking-tight text-white sm:text-7xl">
            Master your day with <span className="text-blue-500">TodoList</span>
          </h1>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 text-lg font-medium text-white transition-all hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] md:w-auto"
              href="/login"
            >
              My TodoList
            </Link>
            <Link
              className="flex h-14 w-full items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 px-8 text-lg font-medium text-white transition-all hover:bg-zinc-800 md:w-auto"
              href="/register"
            >
              Create Account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
