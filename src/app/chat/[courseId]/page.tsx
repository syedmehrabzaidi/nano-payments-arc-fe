"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Send,
  Bot,
  User,
  DollarSign,
  Zap,
  Loader2,
} from "lucide-react";
import { chat as chatApi, consumption } from "@/lib/api";
import type { ChatMessage } from "@/types";
import { formatUSDC } from "@/lib/utils";

const PRICE_PER_MESSAGE = 0.003;

export default function ChatPage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [totalCost, setTotalCost] = useState(0);
  const [msgCount, setMsgCount] = useState(0);
  const [courseName, setCourseName] = useState("");

  useEffect(() => {
    const API_BASE =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    fetch(`${API_BASE}/courses/${courseId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token") || ""}`,
      },
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setCourseName(res.data.title);
      })
      .catch(console.error);

    chatApi
      .getHistory(courseId)
      .then((res) => {
        if (res.data) setMessages(res.data);
      })
      .catch(console.error);
  }, [courseId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setLoading(true);

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: userMsg,
      cost_usdc: PRICE_PER_MESSAGE,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      await consumption.recordChatMessage(courseId);
      setTotalCost((prev) => prev + PRICE_PER_MESSAGE);
      setMsgCount((prev) => prev + 1);

      const res = await chatApi.sendMessage(courseId, userMsg);
      if (res.data) {
        setMessages((prev) => [...prev, res.data!]);
      }
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, something went wrong. Please try again.",
        cost_usdc: null,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link
            href={`/courses/${courseId}`}
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-semibold text-gray-900 flex items-center gap-2">
              <Bot className="w-5 h-5 text-purple-600" />
              AI Course Assistant
            </h1>
            <p className="text-xs text-gray-400">{courseName || "Loading..."}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-400">{msgCount} messages</span>
          <span className="flex items-center gap-1 text-purple-600 font-medium">
            <Zap className="w-3.5 h-3.5" />
            {formatUSDC(totalCost)}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-white rounded-2xl border border-gray-200 p-4 space-y-4 mb-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-20">
            <Bot className="w-12 h-12 text-purple-200 mb-4" />
            <h3 className="font-medium text-gray-900 mb-1">
              Ask anything about this course
            </h3>
            <p className="text-sm text-gray-400 max-w-sm">
              The AI has been trained on the course materials. Each message
              costs $0.003 USDC, settled instantly on Arc.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-purple-600" />
              </div>
            )}
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-900"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              {msg.cost_usdc && (
                <p
                  className={`text-[10px] mt-1 ${
                    msg.role === "user" ? "text-blue-200" : "text-gray-400"
                  }`}
                >
                  {formatUSDC(msg.cost_usdc)} USDC
                </p>
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-blue-600" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-purple-600" />
            </div>
            <div className="bg-gray-100 rounded-2xl px-4 py-3">
              <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white rounded-2xl border border-gray-200 p-3 flex items-end gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about the course material..."
          rows={1}
          className="flex-1 resize-none border-0 bg-transparent text-sm focus:outline-none max-h-32 py-1.5 px-2"
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim() || loading}
          className="shrink-0 w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center hover:bg-purple-700 transition-colors disabled:bg-gray-200 disabled:text-gray-400"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      <p className="text-center text-[11px] text-gray-400 mt-2">
        $0.003 USDC per message via Circle Nanopayments on Arc
      </p>
    </div>
  );
}
