"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  BookOpen,
  Video,
  FileText,
  Trash2,
  Upload,
} from "lucide-react";
import { admin as adminApi } from "@/lib/api";
import type { Course } from "@/types";

export default function AdminPage() {
  const [courseList, setCourseList] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCourses = () => {
    adminApi
      .getCourses()
      .then((res) => setCourseList(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-500 mt-1">
            Manage courses, upload videos and PDFs
          </p>
        </div>
        <Link
          href="/admin/courses/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Course
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse"
            >
              <div className="h-6 bg-gray-100 rounded w-1/3 mb-2" />
              <div className="h-4 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : courseList.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            No courses yet
          </h3>
          <p className="text-gray-400 text-sm mb-6">
            Create your first course to start uploading content
          </p>
          <Link
            href="/admin/courses/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Course
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {courseList.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-2xl border border-gray-200 p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                    {course.category}
                  </span>
                  <h3 className="text-lg font-semibold text-gray-900 mt-2">
                    {course.title}
                  </h3>
                  <p className="text-gray-500 text-sm mt-1">
                    {course.description}
                  </p>
                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
                    <span>{course.instructor_name}</span>
                    <span>{course.total_lessons} lessons</span>
                  </div>
                </div>
                <Link
                  href={`/admin/lessons/new?courseId=${course.id}&courseName=${encodeURIComponent(course.title)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-medium hover:bg-emerald-100 transition-colors shrink-0"
                >
                  <Upload className="w-4 h-4" />
                  Add Lesson
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
