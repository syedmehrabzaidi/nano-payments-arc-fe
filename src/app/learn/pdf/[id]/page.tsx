"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  FileText,
  Zap,
} from "lucide-react";
import { formatUSDC } from "@/lib/utils";
import { consumption } from "@/lib/api";

const PRICE_PER_PAGE = 0.002;

export default function PdfReaderPage() {
  const params = useParams();
  const lessonId = params.id as string;

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [billedPages, setBilledPages] = useState<Set<number>>(new Set());
  const [totalCost, setTotalCost] = useState(0);
  const [txCount, setTxCount] = useState(0);
  const [lesson, setLesson] = useState<{
    title: string;
    course_id: string;
    page_count: number;
    file_url: string;
  } | null>(null);

  useEffect(() => {
    const API_BASE =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    fetch(`${API_BASE}/lessons/${lessonId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token") || ""}`,
      },
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.data) {
          setLesson(res.data);
          setTotalPages(res.data.page_count || 10);
        }
      })
      .catch(console.error);
  }, [lessonId]);

  const billPage = async (page: number) => {
    if (billedPages.has(page)) return;

    try {
      const res = await consumption.recordPdfRead(lessonId, 1);
      if (res.data) {
        setBilledPages((prev) => new Set(prev).add(page));
        setTotalCost((prev) => prev + PRICE_PER_PAGE);
        setTxCount((prev) => prev + 1);
      }
    } catch (err) {
      console.error("PDF billing failed:", err);
    }
  };

  useEffect(() => {
    billPage(currentPage);
  }, [currentPage]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const pdfUrl = lesson?.file_url
    || `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/static/lessons/${lessonId}.pdf`;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link
        href={lesson?.course_id ? `/courses/${lesson.course_id}` : "/courses"}
        className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Course
      </Link>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* PDF Viewer */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {/* PDF Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h1 className="font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                {lesson?.title || "Loading..."}
              </h1>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-mono font-medium text-emerald-600">
                  {formatUSDC(totalCost)}
                </span>
              </div>
            </div>

            {/* PDF Content */}
            <div className="min-h-[600px] bg-gray-50 flex items-center justify-center p-8">
              <iframe
                src={`${pdfUrl}#page=${currentPage}`}
                className="w-full h-[600px] border-0"
                title="PDF Viewer"
              />
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between p-4 border-t border-gray-100">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium disabled:text-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Page</span>
                <input
                  type="number"
                  value={currentPage}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (!isNaN(val)) goToPage(val);
                  }}
                  className="w-14 text-center border border-gray-200 rounded-lg py-1 text-sm"
                  min={1}
                  max={totalPages}
                />
                <span className="text-sm text-gray-500">of {totalPages}</span>
              </div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium disabled:text-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Billing Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              Page Billing
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Rate</span>
                <span className="text-sm font-medium">$0.002 / page</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Pages Read</span>
                <span className="text-sm font-medium">{billedPages.size}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Total Pages</span>
                <span className="text-sm font-medium">{totalPages}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Transactions</span>
                <span className="text-sm font-medium">{txCount}</span>
              </div>
              <hr className="border-gray-100" />
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold">Total Cost</span>
                <span className="text-lg font-bold text-emerald-600">
                  {formatUSDC(totalCost)}
                </span>
              </div>
            </div>
          </div>

          {/* Page Map */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h4 className="font-medium text-gray-900 text-sm mb-3">
              Pages Billed
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => goToPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                      page === currentPage
                        ? "bg-emerald-600 text-white"
                        : billedPages.has(page)
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="bg-emerald-50 rounded-2xl p-6">
            <h4 className="font-medium text-emerald-900 text-sm mb-2">
              How billing works
            </h4>
            <p className="text-emerald-700 text-xs leading-relaxed">
              Each page you view is billed once at $0.002 USDC. Revisiting a
              page you already read is free. Each new page triggers a
              nanopayment on Arc.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
