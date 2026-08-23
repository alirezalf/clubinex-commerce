/**
 * LiveChatWidget — ویجت چت زنده شناور برای صفحه اصلی
 */
import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { MessageSquare, Send, X, Minimize2, Phone, User, Check, CheckCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ChatRating } from "@/modules/chat/components/ChatRating";
import { ChatFaq } from "@/modules/chat/components/ChatFaq";
import { ChatDateSeparator, formatExactTime, isDifferentDay } from "@/modules/chat/components/ChatDateSeparator";

async function getVisitorIP(): Promise<string> {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    return data.ip || "";
  } catch { return ""; }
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

  useEffect(() => {
    const saved = localStorage.getItem("chat-guest-name");
    const savedP = localStorage.getItem("chat-guest-phone");
    const savedE = localStorage.getItem("chat-guest-email");
    if (saved) setName(saved);
    if (savedP) setPhone(savedP);
    if (savedE) setEmail(savedE);
  }, []);

  useEffect(() => { getVisitorIP().then(setVisitorIP); }, []);

  const messages = useQuery(
    api.messages.listBySession,
    started ? { sessionId: sessionId.current } : "skip"
  );

  // بررسی خاتمه چت
  const chatEnded = messages?.some((m: any) => m.chatEnded);
  const endMsg = messages?.find((m: any) => m.chatEnded);

  // بررسی وجود نظرسنجی
  const chatId = messages?.[0]?.chatId;
  const chatRating = useQuery(
    api.messages.getChatRating,
    chatId ? { chatId } : "skip"
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  const handleStart = () => {
    if (!name.trim()) { toast.error("لطفاً نام خود را وارد کنید."); return; }
    localStorage.setItem("chat-guest-name", name.trim());
    if (phone.trim()) localStorage.setItem("chat-guest-phone", phone.trim());
    if (email.trim()) localStorage.setItem("chat-guest-email", email.trim());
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
        senderPhone: phone.trim() || undefined,
        ipAddress: visitorIP || undefined,
      });
      setMessage("");
    } catch { toast.error("خطا در ارسال پیام."); }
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
            className="fixed bottom-6 left-6 z-50 w-[370px] max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col"
            style={{ height: "520px" }}
          >
            {/* ── هدر ── */}
            <div className="bg-gradient-to-r from-primary to-accent p-4 flex items-center justify-between text-white shrink-0">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold">پشتیبانی زنده</p>
                  <p className="text-[10px] text-white/70">
                    {chatEnded ? "گفتگو خاتمه یافته" : started ? `${name} عزیز` : "آنلاین و آماده"}
                  </p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg hover:bg-white/20 transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* ── بدنه ── */}
            <div className="flex-1 flex flex-col overflow-hidden min-h-0">
              {!started ? (
                <div className="flex-1 p-5 space-y-3 overflow-y-auto">
                  <div className="text-center mb-3">
                    <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                      <MessageSquare className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm">شروع مکالمه</h3>
                    <p className="text-[11px] text-gray-500 mt-1">اطلاعات خود را وارد کنید.</p>
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 mb-1 block font-medium">نام و نام خانوادگی *</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: علی رضایی"
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors bg-white dark:bg-gray-800" />
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 mb-1 block font-medium">شماره تلفن *</label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09123456789" dir="ltr"
                        className="w-full rounded-xl border border-gray-200 dark:border-gray-700 pr-10 pl-4 py-2.5 text-sm outline-none focus:border-primary transition-colors bg-white dark:bg-gray-800" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 mb-1 block font-medium">ایمیل (اختیاری)</label>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" dir="ltr"
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors bg-white dark:bg-gray-800" />
                  </div>
                  <button onClick={handleStart} disabled={!name.trim() || !phone.trim()}
                    className="w-full rounded-xl bg-primary text-white py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50">
                    شروع چت
                  </button>
                </div>
              ) : (
                <>
                  {/* ── FAQ ── */}
                  {!chatEnded && messages && messages.length <= 2 && (
                    <ChatFaq />
                  )}

                  {/* ── پیام‌ها ── */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-1 bg-gray-50/50 dark:bg-gray-800/50 min-h-0">
                    {/* خوش‌آمدگویی */}
                    <div className="flex justify-start mb-2">
                      <div className="max-w-[80%] bg-white dark:bg-gray-800 rounded-2xl rounded-bl-md p-3 shadow-sm border border-gray-100 dark:border-gray-700">
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          سلام {name}! 👋<br />خوش آمدید. چطور می‌توانیم کمکتان کنیم?
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1">{formatExactTime(Date.now())}</p>
                      </div>
                    </div>

                    {messages?.map((msg: any, idx: number) => {
                      const isGuest = msg.senderId === sessionId.current;
                      const isSystem = msg.chatEnded;
                      const prevMsg = idx > 0 ? messages[idx - 1] : null;
                      const showDate = !prevMsg || isDifferentDay(prevMsg.createdAt, msg.createdAt);

                      if (isSystem) {
                        return (
                          <div key={msg._id} className="flex justify-center my-3">
                            <div className="bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-[11px] px-4 py-2 rounded-full border border-orange-200 dark:border-orange-800">
                              {msg.body}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div key={msg._id}>
                          {showDate && <ChatDateSeparator timestamp={msg.createdAt} />}
                          <div className={`flex ${isGuest ? "justify-end" : "justify-start"} mb-1`}>
                            <div className="max-w-[80%]">
                              {!isGuest && (
                                <p className="text-[10px] text-gray-400 mb-0.5 flex items-center gap-1">
                                  <User className="h-2.5 w-2.5" /> اپراتور
                                </p>
                              )}
                              <div className={`p-2.5 rounded-2xl ${
                                isGuest
                                  ? "bg-primary text-white rounded-br-md"
                                  : "bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-bl-md"
                              }`}>
                                <p className="text-xs whitespace-pre-wrap">{msg.body}</p>
                                <div className={`text-[10px] mt-1 flex items-center gap-1 ${
                                  isGuest ? "text-white/60 justify-end" : "text-gray-400"
                                }`}>
                                  {formatExactTime(msg.createdAt)}
                                  {isGuest && (
                                    msg.isRead
                                      ? <CheckCheck className="h-3 w-3 text-blue-300" />
                                      : <Check className="h-3 w-3 text-white/40" />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* ── نظرسنجی بعد از خاتمه ── */}
                  {chatEnded && chatId && !chatRating && (
                    <ChatRating
                      chatId={chatId}
                      sessionId={sessionId.current}
                      guestName={name}
                      guestEmail={email || undefined}
                    />
                  )}

                  {/* ── نمایش نظر ثبت‌شده ── */}
                  {chatRating && (
                    <div className="border-t bg-emerald-50 dark:bg-emerald-900/30 p-3 text-center">
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                        نظر شما ثبت شد: {["⭐","⭐⭐","⭐⭐⭐","⭐⭐⭐⭐","⭐⭐⭐⭐⭐"][chatRating.rating - 1]}
                      </p>
                    </div>
                  )}

                  {/* ── ورودی ── */}
                  {!chatEnded && (
                    <div className="border-t dark:border-gray-700 p-3 bg-white dark:bg-gray-900 shrink-0">
                      <div className="flex gap-2">
                        <input value={message} onChange={(e) => setMessage(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                          placeholder="پیام خود را بنویسید..."
                          className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors bg-white dark:bg-gray-800" />
                        <button onClick={handleSend} disabled={!message.trim()}
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0">
                          <Send className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
