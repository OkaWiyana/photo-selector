"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginAdminAction } from "@/app/admin/actions";

interface AdminLoginFormProps {
  nextPath: string;
  isConfigured: boolean;
}

export function AdminLoginForm({ nextPath, isConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isConfigured || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("password", password);
      formData.append("next", nextPath);

      const res = await loginAdminAction(formData);
      if (!res.success) {
        setError(res.error || "Password salah.");
        return;
      }

      router.replace(res.redirectTo || "/admin");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat login. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="space-y-1.5 text-center">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mx-auto mb-1">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <h1 className="text-lg font-bold text-white tracking-tight">Admin Login</h1>
        <p className="text-xs text-zinc-400">
          Masukkan password admin untuk mengakses dashboard & editor.
        </p>
      </div>

      {!isConfigured && (
        <div className="rounded-xl bg-amber-950/40 border border-amber-500/30 p-3 text-xs text-amber-200 leading-relaxed">
          <strong className="block mb-0.5">Konfigurasi Belum Lengkap</strong>
          Environment variable <code className="font-mono text-amber-300">ADMIN_PASSWORD</code> belum diatur di server.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-950/50 border border-red-500/30 p-3 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="admin-password" className="text-xs font-medium text-zinc-300 block">
            Password Admin
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={!isConfigured || isSubmitting}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={!isConfigured || isSubmitting || !password}
          className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-white font-semibold text-sm py-2.5 transition-colors"
        >
          {isSubmitting ? "Memverifikasi..." : "Masuk"}
        </button>
      </form>
    </div>
  );
}
