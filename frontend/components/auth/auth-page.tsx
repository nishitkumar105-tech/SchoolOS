"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import * as api from "@/lib/api";
import type { LoginDto, SignupDto } from "@/lib/api";
import { dashboardPathForRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Brand } from "@/components/SchoolOSBrand";
import { toast } from "sonner";

type AuthScreen = "login" | "register";

const emptyRegistration: SignupDto = {
  address: "",
  adminFirstName: "",
  adminLastName: "",
  email: "",
  ministryAccreditationNumber: "",
  motto: "",
  name: "",
  password: "",
  phoneNumber: "",
};

export function AuthPage({ initialScreen }: { initialScreen: AuthScreen }) {
  const router = useRouter();
  const screen = initialScreen;
  const [login, setLogin] = useState<LoginDto>({ email: "", password: "" });
  const [registration, setRegistration] = useState(emptyRegistration);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submitLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loginResult = await api.auth.authControllerLoginV1({
        body: login,
      });
      if (loginResult.error) throw new Error(loginResult.error.message);

      localStorage.setItem("access_token", loginResult.data.access_token);
      const userResult = await api.users.usersControllerFindMeV1({
        auth: loginResult.data.access_token,
      });
      if (userResult.error) {
        localStorage.removeItem("access_token");
        throw new Error(userResult.error.message);
      }

      toast.success("Welcome back");
      router.replace(dashboardPathForRole(userResult.data.role));
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Please check your details and try again.";
      setError(message);
      toast.error("Unable to sign in", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  async function submitRegistration(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (registration.password !== confirmPassword) {
      const message = "The passwords do not match.";
      setError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.auth.authControllerSignupV1({
        body: registration,
      });
      if (result.error) throw new Error(result.error.message);

      localStorage.setItem("access_token", result.data.access_token);
      const userResult = await api.users.usersControllerFindMeV1({
        auth: result.data.access_token,
      });
      if (userResult.error) {
        localStorage.removeItem("access_token");
        throw new Error(userResult.error.message);
      }

      toast.success("Your school account is ready");
      router.replace(dashboardPathForRole(userResult.data.role));
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Please review the form and try again.";
      setError(message);
      toast.error("Unable to register your school", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  const updateRegistration = (field: keyof SignupDto, value: string) => {
    setRegistration((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="schoolos-ui">
      <main className="auth-screen">
        <section className={`auth-card ${screen === "register" ? "auth-register-card" : ""}`}>
          <Brand onClick={() => router.push("/")} />
          <Button
            type="button"
            variant="ghost"
            className="back-link"
            onClick={() => router.push(screen === "register" ? "/login" : "/")}
          >
            <ArrowLeft />
            {screen === "register" ? "Back to sign in" : "Back to SchoolOS"}
          </Button>
          <h1>{screen === "login" ? "Sign in to your school" : "Register your school"}</h1>
          <p>
            {screen === "login"
              ? "Use the email address and password provided by your school."
              : "Create the school portal and administrator account. Teachers and students are added by a school administrator."}
          </p>

          {screen === "login" ? (
            <form className="auth-form" onSubmit={submitLogin}>
              <label>
                Email address
                <Input
                  type="email"
                  autoComplete="username"
                  required
                  value={login.email}
                  onChange={(event) => setLogin((current) => ({ ...current, email: event.target.value }))}
                  placeholder="you@school.org"
                />
              </label>
              <label>
                Password
                <Input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={login.password}
                  onChange={(event) => setLogin((current) => ({ ...current, password: event.target.value }))}
                  placeholder="Enter your password"
                />
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <Button className="auth-button" type="submit" disabled={submitting}>
                {submitting ? <LoaderCircle className="animate-spin" /> : "Sign in"}
              </Button>
              <div className="prototype-notice auth-help">
                Students, teachers, and parents use the email and password issued by their school. School Code sign-in and password recovery are not supported by the current SchoolOS backend.
              </div>
              <div className="auth-links">
                <span>Setting up a school?</span>
                <Link href="/register">Register school</Link>
              </div>
            </form>
          ) : (
            <form className="auth-form auth-register-form" onSubmit={submitRegistration}>
              <h2>School details</h2>
              <div className="auth-form-grid">
                <label>
                  Official school name
                  <Input required value={registration.name} onChange={(event) => updateRegistration("name", event.target.value)} />
                </label>
                <label>
                  School motto
                  <Input required value={registration.motto} onChange={(event) => updateRegistration("motto", event.target.value)} />
                </label>
                <label>
                  Ministry accreditation number
                  <Input required value={registration.ministryAccreditationNumber} onChange={(event) => updateRegistration("ministryAccreditationNumber", event.target.value)} />
                </label>
                <label>
                  School address
                  <Input required value={registration.address} onChange={(event) => updateRegistration("address", event.target.value)} />
                </label>
              </div>
              <h2>Administrator account</h2>
              <div className="auth-form-grid">
                <label>
                  First name
                  <Input required autoComplete="given-name" value={registration.adminFirstName} onChange={(event) => updateRegistration("adminFirstName", event.target.value)} />
                </label>
                <label>
                  Last name
                  <Input required autoComplete="family-name" value={registration.adminLastName} onChange={(event) => updateRegistration("adminLastName", event.target.value)} />
                </label>
                <label>
                  Official email address
                  <Input type="email" autoComplete="email" required value={registration.email} onChange={(event) => updateRegistration("email", event.target.value)} />
                </label>
                <label>
                  Phone number (include country code)
                  <Input type="tel" autoComplete="tel" required placeholder="+234..." value={registration.phoneNumber} onChange={(event) => updateRegistration("phoneNumber", event.target.value)} />
                </label>
                <label>
                  Password
                  <Input type="password" autoComplete="new-password" required minLength={8} value={registration.password} onChange={(event) => updateRegistration("password", event.target.value)} />
                </label>
                <label>
                  Confirm password
                  <Input type="password" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
                </label>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <Button className="auth-button" type="submit" disabled={submitting}>
                {submitting ? <LoaderCircle className="animate-spin" /> : <>Create school account <ArrowRight /></>}
              </Button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
