"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Lock, Mail, MapPin, User } from "lucide-react";
import { auth, tokens } from "@/lib/api";
import type { SignupPayload } from "@/types";
import AuthShell from "@/components/auth/AuthShell";
import GoogleButton from "@/components/auth/GoogleButton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePasswordForBackend(p: string): string | null {
  if (p.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Za-z]/.test(p)) return "Password must include a letter";
  if (!/\d/.test(p)) return "Password must include a number";
  if (!/[@$!%*#?&^]/.test(p)) return "Password must include a special character (@$!%*#?&^)";
  return null;
}

export default function SignupPage() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/dashboard";

  const [form, setForm] = useState<SignupPayload>({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    address_one: "",
    address_two: "",
    state: "",
    country: "",
    accept_terms: false,
  });
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set =
    (key: keyof SignupPayload) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value;
      if (key === "accept_terms") {
        setForm((f) => ({ ...f, accept_terms: e.target.checked }));
        return;
      }
      setForm((f) => ({ ...f, [key]: v }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!EMAIL_RE.test(form.email)) {
      setError("Enter a valid email address");
      return;
    }
    const pw = validatePasswordForBackend(form.password);
    if (pw) {
      setError(pw);
      return;
    }
    if (form.password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (form.first_name.length < 2 || form.last_name.length < 2) {
      setError("First and last name must be at least 2 characters");
      return;
    }
    if (form.address_one.length < 5) {
      setError("Address line 1 must be at least 5 characters");
      return;
    }
    if (form.country.length < 1) {
      setError("Country is required");
      return;
    }
    if (!form.accept_terms) {
      setError("You must accept the terms to continue");
      return;
    }

    setLoading(true);
    try {
      const body: SignupPayload = { ...form };
      if (phone.trim()) {
        body.phone = phone.trim();
      }
      const res = await auth.register(body);
      if (!res.data?.access_token) throw new Error("Registration failed");
      tokens.set(res.data);
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start learning on LearnArc with fair, usage-based pricing."
    >
      <div className="space-y-4">
        <GoogleButton label="Sign up with Google" disabled={loading} />

        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span className="flex-1 h-px bg-gray-200" />
          or register with email
          <span className="flex-1 h-px bg-gray-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field
              id="first_name"
              label="First name"
              value={form.first_name}
              onChange={set("first_name")}
              required
              icon={User}
              disabled={loading}
              minLength={2}
            />
            <Field
              id="last_name"
              label="Last name"
              value={form.last_name}
              onChange={set("last_name")}
              required
              icon={User}
              disabled={loading}
              minLength={2}
            />
          </div>
          <Field
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={set("email")}
            required
            icon={Mail}
            disabled={loading}
            autoComplete="email"
          />
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={set("password")}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                required
                disabled={loading}
                autoComplete="new-password"
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              8+ characters with a letter, a number, and a special char (@$!%*#?&^)
            </p>
            <div className="mt-2">
              <input
                type="checkbox"
                id="show_pw"
                checked={showPassword}
                onChange={() => setShowPassword((s) => !s)}
                className="mr-2 align-middle"
              />
              <label htmlFor="show_pw" className="text-sm text-gray-600">
                Show password
              </label>
            </div>
          </div>
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Confirm password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                required
                disabled={loading}
                autoComplete="new-password"
              />
            </div>
          </div>

          <p className="text-sm font-medium text-gray-800">Address</p>
          <Field
            id="address_one"
            label="Address line 1"
            value={form.address_one}
            onChange={set("address_one")}
            required
            icon={MapPin}
            disabled={loading}
            autoComplete="street-address"
          />
          <Field
            id="address_two"
            label="Address line 2 (optional)"
            value={form.address_two}
            onChange={set("address_two")}
            icon={MapPin}
            disabled={loading}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field
              id="state"
              label="State / region"
              value={form.state}
              onChange={set("state")}
              required
              disabled={loading}
            />
            <Field
              id="country"
              label="Country"
              value={form.country}
              onChange={set("country")}
              required
              disabled={loading}
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1.5">
              Phone (optional)
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
              disabled={loading}
            />
          </div>

          <div className="flex items-start gap-2">
            <input
              id="accept_terms"
              name="accept_terms"
              type="checkbox"
              checked={form.accept_terms}
              onChange={set("accept_terms")}
              className="mt-0.5 rounded border-gray-300"
            />
            <label htmlFor="accept_terms" className="text-sm text-gray-600">
              I accept the terms of service and privacy policy.
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 px-3 py-2.5 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Create account
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-blue-600 hover:text-blue-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  required,
  icon: Icon,
  disabled,
  minLength,
  autoComplete,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
  minLength?: number;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        )}
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          disabled={disabled}
          className={`w-full ${
            Icon ? "pl-10" : "pl-4"
          } pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50`}
        />
      </div>
    </div>
  );
}
