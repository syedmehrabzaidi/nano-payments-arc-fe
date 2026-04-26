import type {
  ApiResponse,
  ChatMessage,
  Course,
  GoogleRedirectData,
  Lesson,
  ResetPasswordData,
  SignupPayload,
  TokenData,
  Transaction,
  UsageSummary,
  VerificationTokenData,
  WalletInfo,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

/** Builds a user-facing error string from a failed API response body. */
function formatApiError(
  res: Response,
  body: { message?: string; details?: { message: string }[] }
): string {
  if (body?.details?.length) {
    return body.details.map((d) => d.message).join(" ");
  }
  if (body?.message) return body.message;
  return `Request failed (HTTP ${res.status})`;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const error = (await res.json().catch(() => ({}))) as {
      message?: string;
      details?: { message: string }[];
    };
    throw new Error(formatApiError(res, error));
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
    credentials: "include",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!res.ok) {
    const error = (await res.json().catch(() => ({}))) as {
      message?: string;
      details?: { message: string }[];
    };
    throw new Error(formatApiError(res, error));
  }

  return res.json();
}

// Token storage — defined before `auth` so refresh can update localStorage.
export const tokens = {
  set(data: TokenData) {
    if (typeof window === "undefined") return;
    localStorage.setItem("access_token", data.access_token);
    if (data.refresh_token) {
      localStorage.setItem("refresh_token", data.refresh_token);
    }
  },
  clear() {
    if (typeof window === "undefined") return;
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_role");
  },
  getAccess(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access_token");
  },
};

// Auth
export const auth = {
  login: (email: string, password: string) =>
    request<TokenData>("/auth/jwt/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (data: SignupPayload) =>
    request<TokenData>("/auth/jwt/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  /**
   * Uses the HttpOnly refresh cookie; stores the new access token in localStorage.
   * Use after Google OAuth redirect or to renew an expired access token.
   */
  refresh: async () => {
    const res = await request<TokenData>("/auth/refresh", { method: "POST" });
    if (res.data?.access_token) {
      tokens.set({ access_token: res.data.access_token });
    }
    return res;
  },
  // Magic link: posts the email; backend mails the user a link containing the token.
  requestMagicLink: (email: string) =>
    request<VerificationTokenData>("/auth/magic-link/login", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  verifyMagicLink: (verification_token: string) =>
    request<TokenData>(
      `/auth/magic-link/verify?verification_token=${encodeURIComponent(verification_token)}`,
      { method: "POST" }
    ),
  // Reset password 3-step flow: request OTP → validate OTP → set new password.
  requestPasswordOtp: (email: string) =>
    request<ResetPasswordData>("/auth/reset-password/otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  validatePasswordOtp: (email: string, otp: string) =>
    request<ResetPasswordData>("/auth/reset-password/validate-otp", {
      method: "POST",
      body: JSON.stringify({ email, OTP: otp }),
    }),
  /** Final step: uses reset_token from validatePasswordOtp (not the raw OTP). */
  resetPassword: (email: string, password: string, reset_token: string) =>
    request<ResetPasswordData>("/auth/reset-password", {
      method: "PATCH",
      body: JSON.stringify({ email, password, reset_token }),
    }),
  googleRedirectUrl: () =>
    request<GoogleRedirectData>("/auth/google/redirect-url", { method: "GET" }),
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
