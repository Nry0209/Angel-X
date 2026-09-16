import { Link } from "react-router-dom";
export const PublicFooter = () => (<footer className="border-t border-slate-100 bg-white">
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary-800 text-xs font-bold text-white">
              AX
            </div>
            <p className="text-sm font-bold text-slate-900">TRACE Angel X</p>
          </div>
          <p className="mt-3 max-w-xs text-sm text-slate-500">
            Connecting investment-ready startups with angel investors and corporate capital, an initiative of TRACE
            Sri Lanka.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">Platform</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li><Link to="/#about" className="hover:text-primary-700">About</Link></li>
            <li><Link to="/#events" className="hover:text-primary-700">Events</Link></li>
            <li><Link to="/login" className="hover:text-primary-700">Login</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">Legal</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li><Link to="/privacy" className="hover:text-primary-700">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-primary-700">Terms</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li>angelx@tracesrilanka.lk</li>
            <li>TRACE Sri Lanka</li>
          </ul>
        </div>
      </div>

      <div className="mt-10 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} TRACE Angel X · An initiative of TRACE Sri Lanka. All rights reserved.
      </div>
    </div>
  </footer>);
