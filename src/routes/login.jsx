import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-store";
import { Lock, Mail, ArrowRight, Loader2, AlertCircle } from "lucide-react";
const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — Xtra Gadgets" },
      {
        name: "description",
        content: "Access your Xtra Gadgets customer or administrator account.",
      },
    ],
  }),
  component: Login,
});
function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const { login, googleLogin, isLoading, error: authError } = useAuth();
  const navigate = useNavigate();

  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    "1083331899146-mockclientid.apps.googleusercontent.com";

  useEffect(() => {
    let active = true;
    let checkInterval;

    function renderGoogleButton() {
      if (typeof window.google === "undefined" || !window.google.accounts) return false;
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response) => {
            setFormError("");
            try {
              const userProfile = await googleLogin(response.credential);
              if (userProfile.role === "admin") {
                navigate({ to: "/admin" });
              } else {
                navigate({ to: "/" });
              }
            } catch (err) {
              setFormError(err.message || "Google Login failed.");
            }
          },
        });

        const btnContainer = document.getElementById("google-signin-button");
        if (btnContainer) {
          window.google.accounts.id.renderButton(btnContainer, {
            theme: "outline",
            size: "large",
            width: btnContainer.offsetWidth || 340,
            text: "signin_with",
          });
          return true;
        }
      } catch (err) {
        console.error("Failed to initialize Google Sign In:", err);
      }
      return false;
    }

    const id = "google-jssdk";
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement("script");
      script.id = id;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }

    let attempts = 0;
    checkInterval = setInterval(() => {
      if (!active) return;
      const success = renderGoogleButton();
      attempts++;
      if (success || attempts > 20) {
        clearInterval(checkInterval);
      }
    }, 200);

    return () => {
      active = false;
      clearInterval(checkInterval);
    };
  }, [googleLogin, navigate, googleClientId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!email || !password) {
      setFormError("Please fill out all fields.");
      return;
    }
    try {
      const userProfile = await login(email, password);
      if (userProfile.role === "admin") {
        navigate({ to: "/admin" });
      } else {
        navigate({ to: "/" });
      }
    } catch (err) {
      console.error("Login failed:", err);
    }
  };
  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-navy/5 via-background to-primary/5">
      <div className="max-w-md w-full space-y-8 bg-white border border-border/80 p-8 sm:p-10 rounded-3xl shadow-xl hover:shadow-2xl transition duration-300">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-navy">
            Welcome <span className="text-primary">Back</span>
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              Create an account
            </Link>
          </p>
        </div>

        {(formError || authError) && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm px-4 py-3 rounded-xl flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{formError || authError}</span>
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="email-address"
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </div>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-muted/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-full text-sm outline-none transition"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-muted/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-full text-sm outline-none transition"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-primary focus:ring-primary border-border rounded"
              />
              <label htmlFor="remember-me" className="ml-2 text-muted-foreground">
                Remember me
              </label>
            </div>

            <div className="text-right">
              <a
                href="#"
                className="font-semibold text-primary hover:text-primary/80 transition-colors"
              >
                Forgot password?
              </a>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent rounded-full text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-75 cursor-pointer shadow-lg hover:shadow-primary/25 transition duration-300 items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-0 border-t border-border" />
          <span className="relative bg-white px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Or continue with
          </span>
        </div>

        <div id="google-signin-button" className="flex justify-center" />
      </div>
    </div>
  );
}
export { Route };
