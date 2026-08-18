import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useSession } from "@/hooks/use-session";

type Mode = "signin" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { mode?: Mode } => ({
    mode:
      search["mode"] === "signup"
        ? "signup"
        : search["mode"] === "forgot"
          ? "forgot"
          : "signin",
  }),
  component: AuthPage,
  head: () => ({
    meta: [
      { title: "Sign in or create your account — Resume Wise AI" },
      {
        name: "description",
        content:
          "Sign in to Resume Wise AI to build, analyze and export ATS-ready resumes. Continue with Google or email.",
      },
      { property: "og:title", content: "Sign in — Resume Wise AI" },
      { property: "og:description", content: "Access your AI resume workspace." },
      { property: "og:url", content: "/auth" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/auth" }],
  }),
});

type FormValues = { fullName: string; email: string; password: string };

function AuthPage() {
  const { mode = "signin" } = Route.useSearch();
  const navigate = useNavigate();
  const { session } = useSession();
  const [busy, setBusy] = useState(false);
  const [emailSent, setEmailSent] = useState<null | "verify" | "reset">(null);

  const form = useForm<FormValues>({
    defaultValues: { fullName: "", email: "", password: "" },
  });

  useEffect(() => {
    if (session) navigate({ to: "/dashboard", replace: true });
  }, [session, navigate]);

  const setMode = (next: Mode) => navigate({ to: "/auth", search: { mode: next } });

  const onSubmit = form.handleSubmit(async (values) => {
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { full_name: values.fullName },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setEmailSent("verify");
          toast.success("Check your inbox to verify your email address.");
        } else {
          toast.success("Welcome to Resume Wise AI!");
          navigate({ to: "/dashboard" });
        }
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });
        if (error) throw error;
        toast.success("Signed in.");
        navigate({ to: "/dashboard" });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setEmailSent("reset");
        toast.success("Password reset link sent.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  });

  const signInWithGoogle = async () => {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw new Error(String(result.error));
      if (result.redirected) return;
      navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-ink-gradient p-12 text-ink-foreground lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-gradient">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-extrabold">Resume Wise AI</span>
        </Link>
        <div>
          <h2 className="max-w-md text-4xl font-extrabold leading-tight">
            Your next interview starts with a resume machines can read.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-foreground/75">
            Join thousands of job seekers using AI scoring, keyword analysis and
            recruiter-tested templates to land more interviews.
          </p>
        </div>
        <p className="text-xs text-ink-foreground/60">
          Private by default. Your resumes are only visible to you.
        </p>
      </div>

      <div className="flex items-center justify-center bg-background px-5 py-12">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {mode === "signup"
              ? "Create your free account"
              : mode === "forgot"
                ? "Reset your password"
                : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "forgot"
              ? "We'll email you a secure link to choose a new password."
              : "Build, score and export ATS-ready resumes."}
          </p>

          {emailSent ? (
            <Card className="mt-8">
              <CardContent className="p-6 text-sm">
                <p className="font-semibold text-foreground">Check your email</p>
                <p className="mt-2 text-muted-foreground">
                  {emailSent === "verify"
                    ? "We sent a verification link to your inbox. Confirm your address to activate your account."
                    : "We sent a password reset link. It expires in 60 minutes."}
                </p>
                <Button variant="outline" className="mt-5 w-full" onClick={() => setEmailSent(null)}>
                  Back to sign in
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {mode !== "forgot" ? (
                <Tabs
                  value={mode}
                  onValueChange={(value) => setMode(value as Mode)}
                  className="mt-8"
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="signin">Sign in</TabsTrigger>
                    <TabsTrigger value="signup">Sign up</TabsTrigger>
                  </TabsList>
                </Tabs>
              ) : null}

              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                {mode === "signup" ? (
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full name</Label>
                    <Input
                      id="fullName"
                      autoComplete="name"
                      placeholder="Alex Morgan"
                      {...form.register("fullName", { required: true })}
                    />
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...form.register("email", { required: true })}
                  />
                </div>

                {mode !== "forgot" ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      {mode === "signin" ? (
                        <button
                          type="button"
                          onClick={() => setMode("forgot")}
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Forgot password?
                        </button>
                      ) : null}
                    </div>
                    <Input
                      id="password"
                      type="password"
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      placeholder="At least 8 characters"
                      {...form.register("password", { required: true, minLength: 8 })}
                    />
                  </div>
                ) : null}

                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                  {mode === "signup"
                    ? "Create account"
                    : mode === "forgot"
                      ? "Send reset link"
                      : "Sign in"}
                </Button>
              </form>

              {mode !== "forgot" ? (
                <>
                  <div className="my-6 flex items-center gap-3">
                    <span className="h-px flex-1 bg-border" />
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">
                      or
                    </span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={signInWithGoogle}
                    disabled={busy}
                  >
                    <GoogleMark />
                    Continue with Google
                  </Button>
                </>
              ) : (
                <Button variant="ghost" className="mt-4 w-full" onClick={() => setMode("signin")}>
                  Back to sign in
                </Button>
              )}

              <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
                By continuing you agree to our{" "}
                <Link to="/terms-and-conditions" className="text-primary hover:underline">
                  Terms
                </Link>{" "}
                and{" "}
                <Link to="/privacy-policy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z"
      />
      <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
      />
    </svg>
  );
}
