export const AuthBrandPanel = ({ detail }) => (
  <div className="mb-6 flex items-center gap-4 rounded-xl border border-[#d6c6df] bg-gradient-to-r from-[#eee8f2]/95 via-white/90 to-[#e3d7e9]/90 p-4 shadow-sm backdrop-blur-md">
    <div className="flex min-h-14 min-w-28 items-center justify-center rounded-lg border border-white/80 bg-white/70 px-3 py-2 shadow-inner">
      <img src="/logo.png" alt="TRACE Angel X" className="h-10 w-auto object-contain" />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-800">TRACE Angel X</p>
      <p className="mt-1 text-sm font-medium text-slate-700">{detail}</p>
    </div>
  </div>
);
