import type {
  ApiResponse,
  ChatMessage,
  Course,
  Lesson,
  Transaction,
  UsageSummary,
  WalletInfo,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

async function uploadFile(
  endpoint: string,
  formData: FormData
): Promise<ApiResponse<unknown>> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Upload failed" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

// Auth
export const auth = {
  login: (email: string, password: string) =>
    request<{ access_token: string }>("/auth/jwt/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) =>
    request<{ access_token: string }>("/auth/jwt/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// Courses
export const courses = {
  list: () => request<Course[]>("/courses"),
  get: (id: string) => request<Course>(`/courses/${id}`),
  getLessons: (courseId: string) =>
    request<Lesson[]>(`/courses/${courseId}/lessons`),
};

// Admin
export const admin = {
  createCourse: (data: {
    title: string;
    description: string;
    category: string;
    instructor_name: string;
  }) =>
    request<Course>("/admin/courses", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  uploadLesson: (courseId: string, formData: FormData) =>
    uploadFile(`/admin/courses/${courseId}/lessons`, formData),
  getCourses: () => request<Course[]>("/admin/courses"),
  deleteLesson: (lessonId: string) =>
    request<null>(`/admin/lessons/${lessonId}`, { method: "DELETE" }),
};

// Consumption / Payments
export const consumption = {
  recordVideoWatch: (lessonId: string, minutesWatched: number) =>
    request<Transaction>("/consume/video", {
      method: "POST",
      body: JSON.stringify({
        lesson_id: lessonId,
        minutes_watched: minutesWatched,
      }),
    }),
  recordPdfRead: (lessonId: string, pagesRead: number) =>
    request<Transaction>("/consume/pdf", {
      method: "POST",
      body: JSON.stringify({ lesson_id: lessonId, pages_read: pagesRead }),
    }),
  recordChatMessage: (courseId: string) =>
    request<Transaction>("/consume/chat", {
      method: "POST",
      body: JSON.stringify({ course_id: courseId }),
    }),
};

// Chat
export const chat = {
  sendMessage: (courseId: string, message: string) =>
    request<ChatMessage>(`/chat/${courseId}`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  getHistory: (courseId: string) =>
    request<ChatMessage[]>(`/chat/${courseId}/history`),
};

// Wallet
export const wallet = {
  getInfo: () => request<WalletInfo>("/wallet"),
  getTransactions: (page: number = 1) =>
    request<{ transactions: Transaction[]; total: number }>(
      `/wallet/transactions?page=${page}`
    ),
  getUsageSummary: () => request<UsageSummary>("/wallet/usage-summary"),
};
