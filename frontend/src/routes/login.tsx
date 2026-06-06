import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Eye, EyeOff, Film, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { loadPersistedUser } from "@/lib/auth";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/login")({
  component: AuthPage,
  // Redirect already-authenticated users away from the login page
  beforeLoad: () => {
    const user = loadPersistedUser();
    if (user) {
      throw redirect({ to: "/feed" });
    }
  },
  validateSearch: (
    search: Record<string, unknown>
  ): { redirect?: string } => ({
    redirect:
      typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({ meta: [{ title: "Sign in — Streamforge" }] }),
});


// ---------------------------------------------------------------------------
// Zod schemas
// ---------------------------------------------------------------------------
const signInSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signUpSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username too long")
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers and underscores"),
  email: z.string().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password too long"),
});

type SignInFields = z.infer<typeof signInSchema>;
type SignUpFields = z.infer<typeof signUpSchema>;

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [show, setShow] = useState(false);

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ background: "var(--gradient-hero)" }}
      />

      {/* Left: form */}
      <div className="relative z-10 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="inline-flex items-center gap-2 mb-10">
            <div className="h-9 w-9 rounded-xl bg-[image:var(--gradient-primary)] grid place-items-center">
              <Film className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-semibold tracking-tight">Streamforge</span>
          </Link>

          {/* Mode toggle */}
          <div className="inline-flex glass rounded-xl p-1 mb-8 text-sm">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`relative px-4 py-1.5 rounded-lg ${mode === m ? "text-foreground" : "text-muted-foreground"}`}
              >
                {mode === m && (
                  <motion.div
                    layoutId="auth-pill"
                    className="absolute inset-0 rounded-lg bg-secondary"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">
                  {m === "signin" ? "Sign in" : "Create account"}
                </span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <h1 className="text-3xl font-semibold tracking-tight">
                {mode === "signin" ? "Welcome back." : "Build with us."}
              </h1>
              <p className="text-muted-foreground mt-2 text-sm">
                {mode === "signin"
                  ? "Sign in to access your studio."
                  : "Free tier · 100 GB transcoding included."}
              </p>

              {mode === "signin" ? (
                <SignInForm show={show} setShow={setShow} />
              ) : (
                <SignUpForm show={show} setShow={setShow} />
              )}

              <div className="mt-6 text-xs text-muted-foreground text-center">
                {mode === "signin" ? (
                  <>
                    New here?{" "}
                    <button
                      onClick={() => setMode("signup")}
                      className="text-foreground underline-offset-4 hover:underline"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have one?{" "}
                    <button
                      onClick={() => setMode("signin")}
                      className="text-foreground underline-offset-4 hover:underline"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Right: visual */}
      <div className="relative hidden lg:block">
        <div className="absolute inset-0 m-12 rounded-3xl overflow-hidden glass-strong">
          <div
            className="absolute inset-0"
            style={{ background: "var(--gradient-hero)" }}
          />
          <div className="relative h-full grid place-items-center p-12 text-center">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-accent">
                Now playing
              </div>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight">
                Distribute your story.
              </h2>
              <p className="mt-3 text-muted-foreground max-w-md mx-auto">
                Streamforge moves a 4K master across the planet in under 12
                seconds.
              </p>
              <div className="mt-10 grid grid-cols-3 gap-3 max-w-sm mx-auto">
                {Array.from({ length: 9 }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.06 }}
                    className={`aspect-square rounded-xl bg-gradient-to-br ${
                      [
                        "from-violet-500 to-fuchsia-500",
                        "from-cyan-400 to-blue-600",
                        "from-pink-500 to-rose-500",
                        "from-emerald-400 to-teal-600",
                        "from-amber-400 to-orange-500",
                        "from-indigo-500 to-violet-700",
                        "from-fuchsia-500 to-pink-500",
                        "from-sky-400 to-cyan-500",
                        "from-lime-400 to-emerald-500",
                      ][i]
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sign-In Form
// ---------------------------------------------------------------------------
function SignInForm({
  show,
  setShow,
}: {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<SignInFields>({ resolver: zodResolver(signInSchema) });

  const onSubmit = async (data: SignInFields) => {
    try {
      await login(data.email, data.password);
      toast.success("Welcome back!");
      navigate({ to: (search.redirect as string) || "/feed" });
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Sign in failed. Try again.";
      setError("root", { message: msg });
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-3" noValidate>
      <Field
        label="Email"
        placeholder="you@streamforge.com"
        type="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordField
        label="Password"
        placeholder="••••••••"
        show={show}
        onToggle={() => setShow((s) => !s)}
        error={errors.password?.message}
        {...register("password")}
      />

      {errors.root && (
        <p className="text-xs text-destructive pt-1">{errors.root.message}</p>
      )}

      <SubmitButton loading={isSubmitting} label="Sign in" />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Sign-Up Form
// ---------------------------------------------------------------------------
function SignUpForm({
  show,
  setShow,
}: {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<SignUpFields>({ resolver: zodResolver(signUpSchema) });

  const onSubmit = async (data: SignUpFields) => {
    try {
      await registerUser(data.username, data.email, data.password);
      toast.success("Account created! Welcome to Streamforge 🎉");
      navigate({ to: "/feed" });
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Registration failed. Try again.";
      setError("root", { message: msg });
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-3" noValidate>
      <Field
        label="Username"
        placeholder="nova_reyes"
        error={errors.username?.message}
        {...register("username")}
      />
      <Field
        label="Email"
        placeholder="you@streamforge.com"
        type="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordField
        label="Password"
        placeholder="••••••••"
        show={show}
        onToggle={() => setShow((s) => !s)}
        error={errors.password?.message}
        {...register("password")}
      />

      {errors.root && (
        <p className="text-xs text-destructive pt-1">{errors.root.message}</p>
      )}

      <SubmitButton loading={isSubmitting} label="Create account" />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Shared sub-components
// ---------------------------------------------------------------------------
import { forwardRef } from "react";

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, ...props },
  ref
) {
  return (
    <div>
      <label className="text-xs text-muted-foreground">{label}</label>
      <input
        ref={ref}
        className={`mt-1.5 w-full h-11 px-4 rounded-xl bg-secondary/60 border text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition ${
          error ? "border-destructive/70" : "border-border/60"
        }`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
});

interface PasswordFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  show: boolean;
  onToggle: () => void;
  error?: string;
}

const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField({ label, show, onToggle, error, ...props }, ref) {
    return (
      <div>
        <label className="text-xs text-muted-foreground">{label}</label>
        <div className="mt-1.5 relative">
          <input
            ref={ref}
            type={show ? "text" : "password"}
            className={`w-full h-11 px-4 pr-10 rounded-xl bg-secondary/60 border text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition ${
              error ? "border-destructive/70" : "border-border/60"
            }`}
            {...props}
          />
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 grid place-items-center text-muted-foreground hover:text-foreground transition"
            tabIndex={-1}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      </div>
    );
  }
);

function SubmitButton({
  loading,
  label,
}: {
  loading: boolean;
  label: string;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mt-2 inline-flex w-full h-11 items-center justify-center gap-2 rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground font-medium shadow-[var(--shadow-glow)] disabled:opacity-60 transition"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <>
          {label} <ArrowRight className="h-4 w-4" />
        </>
      )}
    </button>
  );
}
