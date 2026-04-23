"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Video,
  FileText,
  MessageSquare,
  Clock,
  BookOpen,
} from "lucide-react";
import { courses as coursesApi } from "@/lib/api";
import type { Course, Lesson } from "@/types";
import { formatDuration, formatUSDC } from "@/lib/utils";

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.id as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([coursesApi.get(courseId), coursesApi.getLessons(courseId)])
      .then(([courseRes, lessonsRes]) => {
        setCourse(courseRes.data);
        setLessons(lessonsRes.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [courseId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse">
        <div className="h-8 bg-gray-100 rounded w-1/3 mb-4" />
        <div className="h-5 bg-gray-100 rounded w-2/3 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 text-lg">Course not found</p>
      </div>
    );
  }

  const videoLessons = lessons.filter((l) => l.type === "video");
  const pdfLessons = lessons.filter((l) => l.type === "pdf");

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <Link
        href="/courses"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Courses
      </Link>

      <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8">
        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
          {course.category}
        </span>
        <h1 className="text-3xl font-bold text-gray-900 mt-4 mb-2">
          {course.title}
        </h1>
        <p className="text-gray-500 mb-4">{course.description}</p>
        <div className="flex items-center gap-6 text-sm text-gray-400">
          <span>By {course.instructor_name}</span>
          <span className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            {lessons.length} lessons
          </span>
        </div>

        <div className="mt-6">
          <Link
            href={`/chat/${courseId}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            Chat with AI about this course ($0.003/msg)
          </Link>
        </div>
      </div>

      {/* Video Lessons */}
      {videoLessons.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Video className="w-5 h-5 text-blue-600" />
            Video Lessons
            <span className="text-xs font-normal text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              $0.005/min
            </span>
          </h2>
          <div className="space-y-3">
            {videoLessons.map((lesson, idx) => (
              <Link
                key={lesson.id}
                href={`/learn/video/${lesson.id}`}
                className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-200 hover:shadow-sm transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <span className="text-sm font-semibold text-blue-600">
                    {idx + 1}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                    {lesson.title}
                  </h3>
                  <p className="text-sm text-gray-400 truncate">
                    {lesson.description}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-400 shrink-0">
                  {lesson.duration_seconds && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDuration(lesson.duration_seconds)}
                    </span>
                  )}
                  <span className="text-blue-600 font-medium">
                    ~{formatUSDC((lesson.duration_seconds || 0) / 60 * 0.005)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* PDF Lessons */}
      {pdfLessons.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            Reading Materials
            <span className="text-xs font-normal text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              $0.002/page
            </span>
          </h2>
          <div className="space-y-3">
            {pdfLessons.map((lesson, idx) => (
              <Link
                key={lesson.id}
                href={`/learn/pdf/${lesson.id}`}
                className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-emerald-200 hover:shadow-sm transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 group-hover:text-emerald-600 transition-colors">
                    {lesson.title}
                  </h3>
                  <p className="text-sm text-gray-400 truncate">
                    {lesson.description}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-400 shrink-0">
                  {lesson.page_count && (
                    <span>{lesson.page_count} pages</span>
                  )}
                  <span className="text-emerald-600 font-medium">
                    ~{formatUSDC((lesson.page_count || 0) * 0.002)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
