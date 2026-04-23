"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, Video, FileText, Loader2, Check } from "lucide-react";
import { admin as adminApi } from "@/lib/api";

function LessonUploadForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams.get("courseId") || "";
  const courseName = searchParams.get("courseName") || "Course";

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "video" as "video" | "pdf",
    order: 1,
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !courseId) return;

    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("type", form.type);
      formData.append("order", form.order.toString());

      await adminApi.uploadLesson(courseId, formData);
      setSuccess(true);
      setTimeout(() => router.push("/admin"), 1500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload lesson"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Admin
      </Link>

      <div className="bg-white rounded-2xl border border-gray-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
            <Upload className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Upload Lesson</h1>
            <p className="text-sm text-gray-400">Adding to: {courseName}</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl flex items-center gap-2">
            <Check className="w-4 h-4" />
            Lesson uploaded successfully! Redirecting...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lesson Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, type: "video" })}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                  form.type === "video"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <Video
                  className={`w-5 h-5 ${
                    form.type === "video" ? "text-blue-600" : "text-gray-400"
                  }`}
                />
                <div className="text-left">
                  <p
                    className={`text-sm font-medium ${
                      form.type === "video"
                        ? "text-blue-900"
                        : "text-gray-700"
                    }`}
                  >
                    Video
                  </p>
                  <p className="text-xs text-gray-400">$0.005/min</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, type: "pdf" })}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                  form.type === "pdf"
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <FileText
                  className={`w-5 h-5 ${
                    form.type === "pdf" ? "text-emerald-600" : "text-gray-400"
                  }`}
                />
                <div className="text-left">
                  <p
                    className={`text-sm font-medium ${
                      form.type === "pdf"
                        ? "text-emerald-900"
                        : "text-gray-700"
                    }`}
                  >
                    PDF
                  </p>
                  <p className="text-xs text-gray-400">$0.002/page</p>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Lesson Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Getting Started with Neural Networks"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Brief lesson description..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Order
            </label>
            <input
              type="number"
              min={1}
              value={form.order}
              onChange={(e) =>
                setForm({ ...form, order: parseInt(e.target.value) || 1 })
              }
              className="w-24 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Upload File
            </label>
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-gray-300 transition-colors">
              <input
                type="file"
                required
                accept={form.type === "video" ? "video/*" : ".pdf"}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="file-input"
              />
              <label htmlFor="file-input" className="cursor-pointer">
                {file ? (
                  <div className="flex items-center justify-center gap-2">
                    {form.type === "video" ? (
                      <Video className="w-5 h-5 text-blue-600" />
                    ) : (
                      <FileText className="w-5 h-5 text-emerald-600" />
                    )}
                    <span className="text-sm font-medium text-gray-900">
                      {file.name}
                    </span>
                    <span className="text-xs text-gray-400">
                      ({(file.size / 1024 / 1024).toFixed(1)} MB)
                    </span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">
                      Click to upload{" "}
                      {form.type === "video" ? "a video" : "a PDF"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {form.type === "video"
                        ? "MP4, WebM, etc."
                        : "PDF files only"}
                    </p>
                  </>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !file}
            className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Lesson
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function NewLessonPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto px-4 py-10 animate-pulse"><div className="h-96 bg-gray-100 rounded-2xl" /></div>}>
      <LessonUploadForm />
    </Suspense>
  );
}
