"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { tokens } from "@/lib/api";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    if (tokens.getAccess()) {
      router.replace("/dashboard");
    }
  }, [router]);

  return <>{children}</>;
}
