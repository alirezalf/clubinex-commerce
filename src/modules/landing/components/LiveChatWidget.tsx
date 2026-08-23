/**
 * LiveChatWidget — ویجت چت زنده شناور برای صفحه اصلی
 * به بازدیدکنندگان اجازه می‌دهد پیام به اپراتور بفرستند
 */
import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { MessageSquare, Send, X, Minimize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sendMessage = useMutation(api.messages.sendGuest);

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
  const messages = useQuery(
    api.messages.listBySession,
    started ? { sessionId: sessionId.current } : "skip"
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  const handleStart = () => {
    if (!name.trim()) {
      toast.error("لطفاً نام خود را وارد کنید.");
      return;
    }
    setStarted(true);
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    try {
      await sendMessage({
        sessionId: sessionId.current,
        body: message.trim(),
        senderName: name.trim(),
        senderEmail: email.trim() || undefined,
      });
      setMessage("");
    } catch {
      toast.error("خطا در ارسال پیام.");
    }
  };

  return (
    <>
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

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 left-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col"
            style={{ height: "480px" }}
          >
            {/* هدر */}
            <div className="bg-gradient-to-r from-primary to-accent p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold">پشتیبانی زنده</p>
                  <p className="text-[10px] text-white/70">آنلاین و آماده پاسخگویی</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-white/20 transition-colors">
                  <Minimize2 className="h-4 w-4" />
                </button>
                <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-white/20 transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* بدنه */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {!started ? (
                <div className="flex-1 p-5 space-y-4">
                  <div className="text-center mb-4">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <MessageSquare className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="font-bold text-gray-800">شروع مکالمه</h3>
                    <p className="text-xs text-gray-500 mt-1">برای شروع چت، اطلاعات خود را وارد کنید.</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">نام *</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام شما" className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">ایمیل (اختیاری)</label>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors" dir="ltr" />
                  </div>
                  <button onClick={handleStart} className="w-full rounded-xl bg-primary text-white py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors">
                    شروع چت
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
                    <div className="flex justify-start">
                      <div className="max-w-[80%] bg-white rounded-2xl rounded-bl-md p-3 shadow-sm border border-gray-100">
                        <p className="text-xs text-gray-600">سلام {name}! 👋 خوش آمدید. چطور می‌توانیم کمکتان کنیم?</p>
                        <p className="text-[10px] text-gray-400 mt-1">همین الان</p>
                      </div>
                    </div>
                    {messages?.map((msg: any) => {
                      const isGuest = msg.senderId === sessionId.current;
                      return (
                        <div key={msg._id} className={`flex ${isGuest ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[80%] p-3 rounded-2xl ${isGuest ? "bg-primary text-white rounded-br-md" : "bg-white border border-gray-100 rounded-bl-md"}`}>
                            <p className="text-xs whitespace-pre-wrap">{msg.body}</p>
                            <p className={`text-[10px] mt-1 ${isGuest ? "text-white/70" : "text-gray-400"}`}>
                              {new Date(msg.createdAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                  <div className="border-t p-3">
                    <div className="flex gap-2">
                      <input
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                        placeholder="پیام خود را بنویسید..."
                        className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors"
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
