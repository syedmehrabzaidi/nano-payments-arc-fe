"use client";

import { useState, useEffect } from "react";
import {
  Video,
  FileText,
  MessageSquare,
  DollarSign,
  TrendingUp,
  Zap,
  Clock,
  BookOpen,
} from "lucide-react";
import { wallet as walletApi } from "@/lib/api";
import type { UsageSummary, Transaction } from "@/types";
import { formatUSDC } from "@/lib/utils";

export default function DashboardPage() {
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([walletApi.getUsageSummary(), walletApi.getTransactions()])
      .then(([usageRes, txRes]) => {
        if (usageRes.data) setUsage(usageRes.data);
        if (txRes.data) setTransactions(txRes.data.transactions);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = usage
    ? [
        {
          label: "Total Spent",
          value: formatUSDC(usage.total_spent),
          icon: DollarSign,
          color: "text-blue-600",
          bg: "bg-blue-50",
        },
        {
          label: "Transactions",
          value: usage.total_transactions.toString(),
          icon: Zap,
          color: "text-amber-600",
          bg: "bg-amber-50",
        },
        {
          label: "Minutes Watched",
          value: usage.minutes_watched.toString(),
          icon: Video,
          color: "text-purple-600",
          bg: "bg-purple-50",
        },
        {
          label: "Pages Read",
          value: usage.pages_read.toString(),
          icon: FileText,
          color: "text-emerald-600",
          bg: "bg-emerald-50",
        },
        {
          label: "AI Messages",
          value: usage.messages_sent.toString(),
          icon: MessageSquare,
          color: "text-pink-600",
          bg: "bg-pink-50",
        },
      ]
    : [];

  const spendingBreakdown = usage
    ? [
        { label: "Video", amount: usage.video_spent, color: "bg-blue-500" },
        { label: "PDF", amount: usage.pdf_spent, color: "bg-emerald-500" },
        { label: "Chat", amount: usage.chat_spent, color: "bg-purple-500" },
      ]
    : [];

  const totalSpent = usage?.total_spent || 1;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Track your learning consumption and spending
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-200 p-5 animate-pulse"
            >
              <div className="h-10 bg-gray-100 rounded mb-3" />
              <div className="h-5 bg-gray-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl border border-gray-200 p-5"
              >
                <div
                  className={`${stat.bg} w-10 h-10 rounded-xl flex items-center justify-center mb-3`}
                >
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Spending Breakdown */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Spending Breakdown
              </h3>
              <div className="space-y-4">
                {spendingBreakdown.map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{item.label}</span>
                      <span className="font-medium">
                        {formatUSDC(item.amount)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all`}
                        style={{
                          width: `${(item.amount / totalSpent) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Margin Comparison
              </h3>
              <div className="space-y-3">
                <div className="p-3 bg-red-50 rounded-xl">
                  <p className="text-sm font-medium text-red-800">
                    Traditional Blockchain
                  </p>
                  <p className="text-xs text-red-600 mt-1">
                    Gas fee per tx: ~$0.50-$5.00
                  </p>
                  <p className="text-xs text-red-600">
                    A $0.005 payment would cost 100x-1000x in gas
                  </p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl">
                  <p className="text-sm font-medium text-emerald-800">
                    Arc + Nanopayments
                  </p>
                  <p className="text-xs text-emerald-600 mt-1">
                    Gas-free sub-cent transactions
                  </p>
                  <p className="text-xs text-emerald-600">
                    100% of payment reaches destination
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-400" />
              Recent Transactions
            </h3>

            {transactions.length === 0 ? (
              <div className="text-center py-10">
                <BookOpen className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">No transactions yet</p>
                <p className="text-gray-300 text-xs mt-1">
                  Start learning to see your micro-payments here
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-400 text-xs border-b border-gray-100">
                      <th className="text-left py-2 font-medium">Type</th>
                      <th className="text-left py-2 font-medium">Lesson</th>
                      <th className="text-right py-2 font-medium">Amount</th>
                      <th className="text-right py-2 font-medium">Units</th>
                      <th className="text-right py-2 font-medium">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="text-gray-600">
                        <td className="py-3">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                              tx.type === "video_watch"
                                ? "bg-blue-50 text-blue-600"
                                : tx.type === "pdf_read"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-purple-50 text-purple-600"
                            }`}
                          >
                            {tx.type === "video_watch" && (
                              <Video className="w-3 h-3" />
                            )}
                            {tx.type === "pdf_read" && (
                              <FileText className="w-3 h-3" />
                            )}
                            {tx.type === "chat_message" && (
                              <MessageSquare className="w-3 h-3" />
                            )}
                            {tx.type.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3 text-gray-900">
                          {tx.lesson_title}
                        </td>
                        <td className="py-3 text-right font-mono font-medium">
                          {formatUSDC(tx.amount_usdc)}
                        </td>
                        <td className="py-3 text-right">
                          {tx.units_consumed}
                        </td>
                        <td className="py-3 text-right text-gray-400 text-xs">
                          {new Date(tx.created_at).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
