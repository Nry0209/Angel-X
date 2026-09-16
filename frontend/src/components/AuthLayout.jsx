import { Link, Outlet } from "react-router-dom";
export const AuthLayout = () => (<div className="flex min-h-screen flex-col bg-slate-50">
    <div className="flex h-16 shrink-0 items-center border-b border-slate-100 bg-white px-4 sm:px-6">
      <Link to="/" className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary-800 text-sm font-bold text-white">
          AX
        </div>
        <p className="text-sm font-bold text-slate-900">TRACE Angel X</p>
      </Link>
    </div>
    <div className="flex flex-1 items-center justify-center px-4 py-10">
      <Outlet />
    </div>
  </div>);
