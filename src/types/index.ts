export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string | null;
  category: string;
  instructor_name: string;
  total_lessons: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  title: string;
  description: string;
  type: "video" | "pdf";
  file_url: string;
  duration_seconds: number | null;
  page_count: number | null;
  price_per_unit: number;
  order: number;
}

export interface Transaction {
  id: string;
  user_id: string;
  lesson_id: string;
  lesson_title: string;
  type: "video_watch" | "pdf_read" | "chat_message";
  amount_usdc: number;
  units_consumed: number;
  tx_hash: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  cost_usdc: number | null;
  created_at: string;
}

export interface WalletInfo {
  wallet_id: string;
  balance_usdc: number;
  total_spent: number;
  transaction_count: number;
}

export interface UsageSummary {
  total_spent: number;
  video_spent: number;
  pdf_spent: number;
  chat_spent: number;
  total_transactions: number;
  minutes_watched: number;
  pages_read: number;
  messages_sent: number;
}

export interface ApiResponse<T> {
  message: string;
  status_code: number;
  data: T | null;
}
