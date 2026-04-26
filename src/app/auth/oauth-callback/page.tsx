"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { auth } from "@/lib/api";
import AuthShell from "@/components/auth/AuthShell";

/**
 * Set SECURITY_GOOGLE_FRONTEND_REDIRECT_URI to this app URL after Google returns.
 * We exchange HttpOnly cookies for a Bearer token in localStorage (auth.refresh).
 */
export default function OAuthCallbackPage() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/dashboard";
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await auth.refresh();
        if (cancelled) return;
        if (res.data?.access_token) {
          router.replace(next);
        } else {
          setError("Could not complete sign-in. Please try again.");
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Sign-in failed");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, next]);

  if (error) {
    return (
      <AuthShell
        title="Sign-in could not be completed"
        subtitle="The session may be missing or expired. Try again from the login page."
      >
        <div
          role="alert"
          className="flex items-start gap-2 px-3 py-2.5 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          {error}
        </div>
        <p className="mt-4 text-sm text-center">
          <Link href="/auth/login" className="font-medium text-blue-600">
            Return to sign in
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Signing you in"
      subtitle="One moment while we connect your account."
    >
      <div className="flex justify-center py-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    </AuthShell>
  );
}
