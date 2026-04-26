"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { auth, tokens } from "@/lib/api";
import AuthShell from "@/components/auth/AuthShell";

/**
 * Opened from a magic link with ?verification_token=... or ?token=...
 * to match POST /auth/magic-link/verify?verification_token= on the API.
 */
export default function MagicLinkVerifyPage() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/dashboard";
  const token =
    search.get("verification_token") || search.get("token") || search.get("t") || "";
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setError("Missing sign-in link. Open the full link from your email.");
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await auth.verifyMagicLink(token);
        if (cancelled) return;
        if (res.data?.access_token) {
          tokens.set(res.data);
          router.replace(next);
        } else {
          setError("Sign-in could not be completed. Request a new link.");
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Verification failed");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, router, next]);

  if (!token) {
    return (
      <AuthShell
        title="Invalid link"
        subtitle="We could not read a sign-in token from the URL."
      >
        <ErrorBox message={error} />
        <p className="mt-4 text-sm text-center">
          <Link href="/auth/login" className="font-medium text-blue-600">
            Request a new magic link
          </Link>
        </p>
      </AuthShell>
    );
  }

  if (error) {
    return (
      <AuthShell
        title="This link is invalid or expired"
        subtitle="Request a new magic link from the login page."
      >
        <ErrorBox message={error} />
        <p className="mt-4 text-sm text-center">
          <Link href="/auth/login" className="font-medium text-blue-600">
            Back to sign in
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Verifying your link"
      subtitle="Safe sign-in without a password."
    >
      <div className="flex justify-center py-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    </AuthShell>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 px-3 py-2.5 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700"
    >
      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
      {message}
    </div>
  );
}
