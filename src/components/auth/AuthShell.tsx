import Link from "next/link";
import {
  BookOpen,
  DollarSign,
  Sparkles,
  Zap,
  ShieldCheck,
} from "lucide-react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      {/* Left: brand panel (hidden on small screens) */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 bg-gradient-to-br from-blue-600 via-blue-700 to-emerald-600 text-white">
        <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_20%_20%,white_0,transparent_40%),radial-gradient(circle_at_80%_60%,white_0,transparent_40%)]" />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold">
              Learn<span className="text-emerald-200">Arc</span>
            </span>
          </Link>

          <div className="mt-16 max-w-sm">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur rounded-full text-xs font-medium mb-5">
              <DollarSign className="w-3.5 h-3.5" />
              Powered by USDC on Arc
            </div>
            <h2 className="text-4xl font-bold leading-tight">
              Pay only for the
              <br />
              learning you consume.
            </h2>
            <p className="mt-4 text-blue-100/90 text-base leading-relaxed">
              Sub-cent micro-payments settle instantly on Arc. No subscriptions,
              no commitments — your wallet, your pace.
            </p>
          </div>
        </div>

        <div className="relative grid grid-cols-3 gap-3 max-w-md">
          <Feature icon={Zap} label="Instant" sub="Sub-second finality" />
          <Feature icon={Sparkles} label="Granular" sub="Per-minute billing" />
          <Feature icon={ShieldCheck} label="Secure" sub="Non-custodial" />
        </div>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">
              Learn<span className="text-blue-600">Arc</span>
            </span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          <p className="mt-2 text-gray-500">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon: Icon,
  label,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl bg-white/10 backdrop-blur p-4 border border-white/15">
      <Icon className="w-5 h-5 text-emerald-200" />
      <p className="mt-2 text-sm font-semibold">{label}</p>
      <p className="text-xs text-blue-100/70">{sub}</p>
    </div>
  );
}
