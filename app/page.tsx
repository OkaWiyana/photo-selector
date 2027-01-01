import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photo Selector — Client Proofing Gallery",
  description: "Select your favorite photos effortlessly and send your picks directly via WhatsApp.",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 selection:bg-emerald-500 selection:text-white">
      <main className="max-w-2xl w-full text-center flex flex-col items-center gap-8 py-12">
        {/* Brand Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono font-medium text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Client Proofing Gallery
        </div>

        {/* Title & Tagline */}
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Photo Selector
          </h1>
          <p className="text-zinc-400 text-base sm:text-lg max-w-lg mx-auto leading-relaxed">
            Open the gallery link shared by your photographer to preview, pick your favorites, and send your selection directly via WhatsApp.
          </p>
        </div>

        {/* Public Demo Action */}
        <div className="flex items-center justify-center w-full max-w-xs pt-2">
          <Link
            href="/gallery/demo"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-white font-semibold text-sm transition-all shadow-lg shadow-emerald-950/40"
          >
            <span>View Demo Gallery</span>
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </Link>
        </div>

        {/* Client Workflow Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full mt-6 text-left">
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
            <span className="text-emerald-400 font-mono text-xs font-bold">01. OPEN LINK</span>
            <h3 className="text-sm font-semibold text-white mt-1">Open Your Gallery</h3>
            <p className="text-xs text-zinc-400 mt-1 leading-normal">
              Use the private link sent by your photographer to view all session photos.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
            <span className="text-emerald-400 font-mono text-xs font-bold">02. SELECT</span>
            <h3 className="text-sm font-semibold text-white mt-1">Pick Your Favorites</h3>
            <p className="text-xs text-zinc-400 mt-1 leading-normal">
              Tap photos to select them or zoom in to inspect details before choosing.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
            <span className="text-emerald-400 font-mono text-xs font-bold">03. SEND</span>
            <h3 className="text-sm font-semibold text-white mt-1">Confirm on WhatsApp</h3>
            <p className="text-xs text-zinc-400 mt-1 leading-normal">
              Tap Send Selection and press Send in WhatsApp to share your final list.
            </p>
          </div>
        </div>
      </main>

      <footer className="text-xs text-zinc-600 font-mono mt-auto py-6">
        Photo Selector • Client Proofing Gallery
      </footer>
    </div>
  );
}
