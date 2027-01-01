import { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import {
  isAdminAuthConfigured,
  sanitizeRedirectPath,
} from "@/lib/auth/admin-session";
import { isAdminAuthenticated } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Admin Login | Photo Selector",
  robots: { index: false, follow: false },
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const safeNext = sanitizeRedirectPath(next);

  if (await isAdminAuthenticated()) {
    redirect(safeNext);
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-4 font-sans">
      <AdminLoginForm nextPath={safeNext} isConfigured={isAdminAuthConfigured()} />
    </div>
  );
}
