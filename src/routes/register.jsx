import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-store";
import { Lock, Mail, User, ArrowRight, Loader2, AlertCircle } from "lucide-react";
const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register — Xtra Gadgets" },
      { name: "description", content: "Create a new Xtra Gadgets customer account today." },
    ],
  }),
  component: Register,
});
function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");
  const { register, googleLogin, isLoading, error: authError } = useAuth();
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
              setFormError(err.message || "Google Signup failed.");
            }
          },
        });

        const btnContainer = document.getElementById("google-signup-button");
        if (btnContainer) {
          window.google.accounts.id.renderButton(btnContainer, {
            theme: "outline",
            size: "large",
            width: btnContainer.offsetWidth || 340,
            text: "signup_with",
          });
          return true;
        }
      } catch (err) {
        console.error("Failed to initialize Google Sign In on register page:", err);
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
    if (!name || !email || !password || !confirmPassword) {
      setFormError("Please fill out all fields.");
      return;
    }
    if (password.length < 6) {
      setFormError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }
    try {
      await register(name, email, password);
      navigate({ to: "/" });
    } catch (err) {
      console.error("Registration failed:", err);
    }
  };
  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-navy/5 via-background to-primary/5">
      <div className="max-w-md w-full space-y-8 bg-white border border-border/80 p-8 sm:p-10 rounded-3xl shadow-xl hover:shadow-2xl transition duration-300">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-navy">
            Create an <span className="text-primary">Account</span>
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              Sign in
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
                htmlFor="name"
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-muted/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-full text-sm outline-none transition"
                  placeholder="John Doe"
                />
              </div>
            </div>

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
                Password (min 6 characters)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-muted/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-full text-sm outline-none transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                </div>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-muted/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-full text-sm outline-none transition"
                  placeholder="••••••••"
                />
              </div>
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
                  Register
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

        <div id="google-signup-button" className="flex justify-center" />
      </div>
    </div>
  );
}
export { Route };
