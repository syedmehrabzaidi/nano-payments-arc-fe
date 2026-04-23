"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Play, Pause, DollarSign, Clock, Zap } from "lucide-react";
import { formatUSDC, formatDuration } from "@/lib/utils";
import { consumption } from "@/lib/api";

const PRICE_PER_MINUTE = 0.005;
const HEARTBEAT_INTERVAL_SEC = 60;

export default function VideoPlayerPage() {
  const params = useParams();
  const lessonId = params.id as string;
  const videoRef = useRef<HTMLVideoElement>(null);
  const heartbeatRef = useRef<NodeJS.Timeout | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [minutesBilled, setMinutesBilled] = useState(0);
  const [txCount, setTxCount] = useState(0);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [lesson, setLesson] = useState<{ title: string; course_id: string } | null>(null);

  useEffect(() => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    fetch(`${API_BASE}/lessons/${lessonId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token") || ""}`,
      },
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setLesson(res.data);
      })
      .catch(console.error);
  }, [lessonId]);

  const sendHeartbeat = useCallback(async () => {
    try {
      const res = await consumption.recordVideoWatch(lessonId, 1);
      if (res.data) {
        setMinutesBilled((prev) => prev + 1);
        setTotalCost((prev) => prev + PRICE_PER_MINUTE);
        setTxCount((prev) => prev + 1);
        setLastTxHash(res.data.tx_hash);
      }
    } catch (err) {
      console.error("Heartbeat failed:", err);
    }
  }, [lessonId]);

  useEffect(() => {
    if (isPlaying) {
      heartbeatRef.current = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_SEC * 1000);
      sendHeartbeat();
    } else if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
    }
    return () => {
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    };
  }, [isPlaying, sendHeartbeat]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link
        href={lesson?.course_id ? `/courses/${lesson.course_id}` : "/courses"}
        className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Course
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Video Player */}
        <div className="lg:col-span-2">
          <div className="bg-black rounded-2xl overflow-hidden relative">
            <video
              ref={videoRef}
              className="w-full aspect-video"
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              src={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/static/lessons/${lessonId}.mp4`}
            />

            {/* Custom Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              {/* Progress bar */}
              <div className="w-full h-1 bg-white/20 rounded-full mb-3 cursor-pointer">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 text-white" />
                    ) : (
                      <Play className="w-5 h-5 text-white ml-0.5" />
                    )}
                  </button>
                  <span className="text-white text-sm font-mono">
                    {formatDuration(Math.floor(currentTime))} /{" "}
                    {formatDuration(Math.floor(duration))}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-white text-sm">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span className="font-mono">{formatUSDC(totalCost)}</span>
                </div>
              </div>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mt-6">
            {lesson?.title || "Loading..."}
          </h1>
        </div>

        {/* Billing Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-blue-600" />
              Live Billing
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Rate</span>
                <span className="text-sm font-medium text-gray-900">
                  $0.005 / minute
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Minutes Billed</span>
                <span className="text-sm font-medium text-gray-900">
                  {minutesBilled}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Transactions</span>
                <span className="text-sm font-medium text-gray-900">
                  {txCount}
                </span>
              </div>
              <hr className="border-gray-100" />
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-gray-900">
                  Total Cost
                </span>
                <span className="text-lg font-bold text-blue-600">
                  {formatUSDC(totalCost)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-2xl p-6">
            <h4 className="font-medium text-blue-900 text-sm mb-2">
              How billing works
            </h4>
            <p className="text-blue-700 text-xs leading-relaxed">
              You are charged $0.005 USDC per minute of video watched.
              Each minute triggers a nanopayment on Arc with sub-second
              finality. Pause anytime — you only pay for what you watch.
            </p>
          </div>

          {lastTxHash && (
            <div className="bg-emerald-50 rounded-2xl p-4">
              <p className="text-xs text-emerald-700 font-medium mb-1">
                Latest Transaction
              </p>
              <p className="text-xs text-emerald-600 font-mono break-all">
                {lastTxHash}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
