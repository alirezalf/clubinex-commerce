/**
 * LiveChatWidget — ویجت چت زنده شناور برای صفحه اصلی
 * مهمان‌ها می‌توانند نام، تلفن، ایمیل بدهند و چت کنند
 */
import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { MessageSquare, Send, X, Minimize2, Phone, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/** دریافت IP بازدیدکننده از سرویس رایگان */
async function getVisitorIP(): Promise<string> {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    return data.ip || "";
  } catch {
    return "";
  }
}

export function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [visitorIP, setVisitorIP] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sendMessage = useMutation(api.messages.sendGuest);

  // شناسه جلسه مهمان (ذخیره در localStorage)
  const sessionId = useRef(
    typeof window !== "undefined"
      ? localStorage.getItem("chat-session-id") ||
          (() => {
            const id = `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
            localStorage.setItem("chat-session-id", id);
            return id;
          })()
      : "guest-init"
  );

  // ذخیره نام در localStorage برای دفعات بعد
  useEffect(() => {
    const savedName = localStorage.getItem("chat-guest-name");
    const savedPhone = localStorage.getItem("chat-guest-phone");
    const savedEmail = localStorage.getItem("chat-guest-email");
    if (savedName) setName(savedName);
    if (savedPhone) setPhone(savedPhone);
    if (savedEmail) setEmail(savedEmail);
  }, []);

  // دریافت IP بازدیدکننده
  useEffect(() => {
    getVisitorIP().then(setVisitorIP);
  }, []);

  // پیام‌ها — Real-time با Convex
  const messages = useQuery(
    api.messages.listBySession,
    started ? { sessionId: sessionId.current } : "skip"
  );

  // اسکرول خودکار
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  // شروع مکالمه
  const handleStart = () => {
    if (!name.trim()) {
      toast.error("لطفاً نام خود را وارد کنید.");
      return;
    }
    // ذخیره در localStorage
    localStorage.setItem("chat-guest-name", name.trim());
    if (phone.trim()) localStorage.setItem("chat-guest-phone", phone.trim());
    if (email.trim()) localStorage.setItem("chat-guest-email", email.trim());
    setStarted(true);
  };

  // ارسال پیام
  const handleSend = async () => {
    if (!message.trim()) return;
    try {
      await sendMessage({
        sessionId: sessionId.current,
        body: message.trim(),
        senderName: name.trim(),
        senderEmail: email.trim() || undefined,
        senderPhone: phone.trim() || undefined,
        ipAddress: visitorIP || undefined,
      });
      setMessage("");
    } catch {
      toast.error("خطا در ارسال پیام.");
    }
  };

  // شمارش پیام‌های خوانده‌نشده از ادمین
  const unreadCount = messages?.filter(
    (m: any) => !m.senderId.startsWith("guest-") && m.createdAt > (messages[messages.length - 1]?.createdAt || 0) - 1000
  ).length || 0;

  return (
    <>
      {/* ── دکمه شناور ── */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 left-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all"
          >
            <MessageSquare className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── پنجره چت ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 left-6 z-50 w-[370px] max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col"
            style={{ height: "500px" }}
          >
            {/* ── هدر ── */}
            <div className="bg-gradient-to-r from-primary to-accent p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold">پشتیبانی زنده</p>
                  <p className="text-[10px] text-white/70">
                    {started ? `${name} عزیز، خوش آمدید` : "آنلاین و آماده پاسخگویی"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* ── بدنه ── */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {!started ? (
                /* ── فرم شروع ── */
                <div className="flex-1 p-5 space-y-3 overflow-y-auto">
                  <div className="text-center mb-3">
                    <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                      <MessageSquare className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm">
                      شروع مکالمه
                    </h3>
                    <p className="text-[11px] text-gray-500 mt-1">
                      اطلاعات خود را وارد کنید تا بتوانیم پاسخ دهیم.
                    </p>
                  </div>

                  <div>
                    <label className="text-[11px] text-gray-500 mb-1 block font-medium">
                      نام و نام خانوادگی *
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: علی رضایی"
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors bg-white dark:bg-gray-800"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-gray-500 mb-1 block font-medium">
                      شماره تلفن *
                    </label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="09123456789"
                        dir="ltr"
                        className="w-full rounded-xl border border-gray-200 dark:border-gray-700 pr-10 pl-4 py-2.5 text-sm outline-none focus:border-primary transition-colors bg-white dark:bg-gray-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-gray-500 mb-1 block font-medium">
                      ایمیل (اختیاری)
                    </label>
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      dir="ltr"
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors bg-white dark:bg-gray-800"
                    />
                  </div>

                  <button
                    onClick={handleStart}
                    disabled={!name.trim() || !phone.trim()}
                    className="w-full rounded-xl bg-primary text-white py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    شروع چت
                  </button>
                </div>
              ) : (
                <>
                  {/* ── پیام‌ها ── */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50 dark:bg-gray-800/50">
                    {/* پیام خوش‌آمدگویی */}
                    <div className="flex justify-start">
                      <div className="max-w-[80%] bg-white dark:bg-gray-800 rounded-2xl rounded-bl-md p-3 shadow-sm border border-gray-100 dark:border-gray-700">
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          سلام {name}! 👋 خوش آمدید.
                          <br />
                          چطور می‌توانیم کمکتان کنیم?
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1">همین الان</p>
                      </div>
                    </div>

                    {/* پیام‌های واقعی */}
                    {messages?.map((msg: any) => {
                      const isGuest = msg.senderId === sessionId.current;
                      return (
                        <div
                          key={msg._id}
                          className={`flex ${isGuest ? "justify-end" : "justify-start"}`}
                        >
                          <div className="max-w-[80%]">
                            {/* نام فرستنده */}
                            {!isGuest && (
                              <p className="text-[10px] text-gray-400 mb-1 flex items-center gap-1">
                                <User className="h-2.5 w-2.5" />
                                اپراتور پشتیبانی
                              </p>
                            )}
                            <div
                              className={`p-3 rounded-2xl ${
                                isGuest
                                  ? "bg-primary text-white rounded-br-md"
                                  : "bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-bl-md"
                              }`}
                            >
                              <p className="text-xs whitespace-pre-wrap">{msg.body}</p>
                              <p
                                className={`text-[10px] mt-1 ${
                                  isGuest ? "text-white/70" : "text-gray-400"
                                }`}
                              >
                                {new Date(msg.createdAt).toLocaleTimeString("fa-IR", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* ── ورودی پیام ── */}
                  <div className="border-t dark:border-gray-700 p-3 bg-white dark:bg-gray-900">
                    <div className="flex gap-2">
                      <input
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                        placeholder="پیام خود را بنویسید..."
                        className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors bg-white dark:bg-gray-800"
                      />
                      <button
                        onClick={handleSend}
                        disabled={!message.trim()}
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
