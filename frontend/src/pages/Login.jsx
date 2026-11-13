import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Checkbox } from "@/components/Checkbox";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Alert } from "@/components/Alert";
import { login } from "@/api/auth";
import { useAuthStore } from "@/store/authStore";
import { getErrorMessage } from "@/lib/api";
import { roleHome } from "@/routes/ProtectedRoute";
export const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const setAuth = useAuthStore((s) => s.setAuth);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await login(email, password);
            setAuth(res.token, res.data);
            if (res.data.account_status !== "APPROVED") {
                navigate("/application-status");
                return;
            }
            const redirectTo = location.state?.from?.pathname || roleHome[res.data.role];
            navigate(redirectTo, { replace: true });
        }
        catch (err) {
            setError(getErrorMessage(err, "Invalid email or password"));
            toast.error(getErrorMessage(err, "Invalid email or password"));
        }
        finally {
            setLoading(false);
        }
    };
    return (<Card className="w-[92vw] max-w-lg rounded-2xl p-8 shadow-2xl sm:w-[500px] sm:p-11">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Welcome Back</h1>
      <p className="mt-1.5 text-sm text-slate-500 sm:text-base">Sign in to your TRACE Angel X account.</p>

      {error && (<Alert tone="danger" className="mt-5">
          {error}
        </Alert>)}

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"/>
        <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"/>

        <div className="flex items-center justify-between pt-1">
          <Checkbox label="Remember me" checked={remember} onChange={(e) => setRemember(e.target.checked)}/>
          <Link to="/forgot-password" className="text-sm font-medium text-primary-700 hover:text-primary-800">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" fullWidth loading={loading} className="mt-2 text-base font-semibold shadow-sm">
          Sign In
        </Button>
      </form>

      <div className="mt-8 border-t border-slate-100 pt-6 text-center">
        <p className="text-sm text-slate-500">Don't have an account?</p>
        <div className="mt-3.5 flex gap-3">
          <Link to="/signup/startup" className="flex-1">
            <Button variant="secondary" size="md" fullWidth className="font-medium">
              Join as Startup
            </Button>
          </Link>
          <Link to="/signup/investor" className="flex-1">
            <Button variant="outline" size="md" fullWidth className="font-medium">
              Join as Investor
            </Button>
          </Link>
        </div>
      </div>
    </Card>);
};
