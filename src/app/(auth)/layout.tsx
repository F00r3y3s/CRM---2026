export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Left — Branding Panel */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative flex-col justify-between p-12 overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900">
        {/* Decorative background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -right-20 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-lg tracking-tight">A</span>
            </div>
            <span className="text-white font-semibold text-xl tracking-tight">AINAR CRM</span>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-white/90 text-sm font-medium">Enterprise CRM for MENA</span>
            </div>
            <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight tracking-tight">
              Close deals,<br />
              <span className="text-indigo-300">not spreadsheets.</span>
            </h1>
            <p className="text-white/60 text-lg leading-relaxed max-w-md">
              AINAR automatically syncs your emails, enriches your leads, and scores your pipeline — so your team focuses on relationships, not data entry.
            </p>
          </div>

          {/* Social proof pills */}
          <div className="flex flex-wrap gap-3">
            {["PostgreSQL RLS Security", "Auto Lead Enrichment", "Arabic RTL Native"].map((f) => (
              <span
                key={f}
                className="bg-white/10 backdrop-blur-sm border border-white/20 text-white/80 text-xs font-medium px-3 py-1.5 rounded-full"
              >
                ✓ {f}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-white/30 text-sm">© 2026 AINAR. Built for MENA revenue teams.</p>
        </div>
      </div>

      {/* Right — Form Panel */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-12 bg-slate-950">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-black text-base">A</span>
          </div>
          <span className="text-white font-semibold text-lg">AINAR CRM</span>
        </div>

        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}
