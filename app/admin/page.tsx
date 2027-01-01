import { Metadata } from "next";
import Link from "next/link";
import { CreateGalleryForm } from "@/components/admin/CreateGalleryForm";
import { logoutAdminAction } from "@/app/admin/actions";

export const metadata: Metadata = {
  title: "Create Gallery | Photographer Admin",
  description: "Configure a new client photo proofing gallery from a Google Drive folder.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Admin Header */}
      <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-zinc-400 hover:text-white text-xs font-mono transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-mono font-medium border border-zinc-800 transition-colors"
            >
              <svg className="h-3.5 w-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Dashboard</span>
            </Link>

            <Link
              href="/editor"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-mono font-semibold border border-emerald-500/30 transition-colors"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>Editor Workspace</span>
            </Link>

            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-red-950/50 text-zinc-400 hover:text-red-300 text-xs font-mono border border-zinc-800 hover:border-red-500/30 transition-colors"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>


      {/* Main Admin Content */}
      <main className="flex-1 mx-auto w-full max-w-4xl p-4 sm:p-8 flex flex-col items-center justify-center">
        <CreateGalleryForm />
      </main>

      <footer className="text-center text-xs text-zinc-600 font-mono py-6">
        Photo Selector • Photographer Admin Interface
      </footer>
    </div>
  );
}
