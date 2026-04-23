"use client";

import Link from "next/link";
import {
  BookOpen,
  Video,
  FileText,
  MessageSquare,
  Zap,
  DollarSign,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: Video,
    title: "Video Lessons",
    description: "Watch and pay $0.005 per minute. No subscriptions, no commitments.",
    color: "bg-blue-500",
  },
  {
    icon: FileText,
    title: "PDF Materials",
    description: "Read documents at $0.002 per page. Only pay for what you read.",
    color: "bg-emerald-500",
  },
  {
    icon: MessageSquare,
    title: "AI Chatbot",
    description: "Ask questions about course material at $0.003 per message.",
    color: "bg-purple-500",
  },
  {
    icon: Zap,
    title: "Instant Settlement",
    description: "Sub-second finality on Arc. Every micro-payment settles in real time.",
    color: "bg-amber-500",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-20 pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-emerald-50" />
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-6">
            <DollarSign className="w-4 h-4" />
            Powered by USDC on Arc
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Learn Anything.
            <br />
            <span className="text-blue-600">Pay Per Sip.</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
            The first AI-powered learning platform with true micro-payments. Watch
            videos, read materials, chat with AI — pay only for exactly what you
            consume.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/courses"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-xl text-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/25"
            >
              Start Learning
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-gray-900 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-colors border border-gray-200"
            >
              Admin Panel
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-4 py-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            Sub-Cent Pricing. Zero Gas Overhead.
          </h2>
          <p className="text-gray-500 text-center mb-12 max-w-2xl mx-auto">
            Traditional blockchains make micro-payments impossible — gas fees eat
            the entire transaction. On Arc with Circle Nanopayments, every fraction
            of a cent reaches its destination.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { label: "Video", price: "$0.005", unit: "per minute", icon: Video },
              { label: "PDF", price: "$0.002", unit: "per page", icon: FileText },
              { label: "AI Chat", price: "$0.003", unit: "per message", icon: MessageSquare },
            ].map((item) => (
              <div
                key={item.label}
                className="text-center p-8 rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all"
              >
                <item.icon className="w-10 h-10 text-blue-600 mx-auto mb-4" />
                <div className="text-4xl font-bold text-blue-600 mb-1">
                  {item.price}
                </div>
                <div className="text-gray-500 text-sm">{item.unit}</div>
                <div className="text-gray-900 font-medium mt-2">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="flex gap-4 p-6 rounded-2xl bg-white border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div
                  className={`${f.color} w-12 h-12 rounded-xl flex items-center justify-center shrink-0`}
                >
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">{f.title}</h3>
                  <p className="text-gray-500 text-sm">{f.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-8 border-t border-gray-200">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span className="font-bold">
              Learn<span className="text-blue-600">Arc</span>
            </span>
          </div>
          <p className="text-sm text-gray-500">
            Built with Circle Nanopayments + Arc. Hackathon 2026.
          </p>
        </div>
      </footer>
    </div>
  );
}
