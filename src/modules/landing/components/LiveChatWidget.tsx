/**
 * LiveChatWidget — ویجت چت زنده شناور
 * خواندن رنگ‌ها از تنظیمات دیتابیس + رفع باگ نظرسنجی + تیک خوانده‌شدن
 */
import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { MessageSquare, Send, X, Phone, User, Check, CheckCheck, Star, ChevronDown, HelpCircle, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

async function getVisitorIP(): Promise<string> {
  try { const res = await fetch("https://api.ipify.org?format=json"); const data = await res.json(); return data.ip || ""; }
  catch { return ""; }
}

function DateSep({ timestamp }: { timestamp: number }) {
  const d = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
  let label: string;
  if (d.toDateString() === today.toDateString()) label = "امروز";
  else if (d.toDateString() === yesterday.toDateString()) label = "دیروز";
  else label = d.toLocaleDateString("fa-IR", { weekday: "long", month: "long", day: "numeric" });
  return (
    <div className="flex items-center gap-3 my-3">
      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
      <span className="text-[10px] text-gray-400 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-0.5 rounded-full">{label}</span>
      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
    </div>
  );
}

function fmtTime(ts: number) { return new Date(ts).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }); }
function isDiffDay(a: number, b: number) { return new Date(a).toDateString() !== new Date(b).toDateString(); }

const FALLBACK_FAQ = [
  { q: "ساعت کاری پشتیبانی چقدر است?", a: "پشتیبانی ما از شنبه تا پنجشنبه، ساعت ۹ صبح تا ۶ عصر آماده پاسخگویی است." },
  { q: "شرایط مرجوعی کالا چیست?", a: "تا ۷ روز پس از تحویل، در صورت سالم بودن کالا امکان مرجوع وجود دارد." },
  { q: "هزینه ارسال چقدر است?", a: "ارسال برای سفارش‌های بالای ۵۰۰ هزار تومان رایگان است." },
  { q: "چطور سفارش خود را پیگیری کنم?", a: "از بخش پیگیری سفارش با شماره سفارش یا شماره موبایل می‌توانید وضعیت را ببینید." },
];

/** نظرسنجی */
function RatingWidget({ chatId, sessionId, guestName, guestEmail, onDone }: { chatId: string; sessionId: string; guestName: string; guestEmail?: string; onDone?: () => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const [fb, setFb] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = useMutation(api.messages.submitRating);
  const EMOJIS = [
    { v: 1, e: "😡", l: "خیلی بد" }, { v: 2, e: "😟", l: "بد" }, { v: 3, e: "😐", l: "معمولی" },
    { v: 4, e: "😊", l: "خوب" }, { v: 5, e: "😍", l: "عالی" },
  ];
  const handleSubmit = async () => {
    if (!sel) { toast.error("لطفاً یک امتیاز انتخاب کنید."); return; }
    setLoading(true);
    try { await submit({ chatId, sessionId, rating: sel, feedback: fb.trim() || undefined, guestName, guestEmail }); setDone(true); onDone?.(); }
    catch (e: any) { toast.error(e.message || "خطا"); }
    finally { setLoading(false); }
  };
  if (done) return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-5 px-4">
      <div className="text-3xl mb-2">🙏</div>
      <p className="text-sm font-bold text-gray-800">ممنون از نظر شما!</p>
      <p className="text-[11px] text-gray-500 mt-1">نظر شما به بهبود خدمات کمک می‌کند.</p>
    </motion.div>
  );
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="border-t bg-gray-50 dark:bg-gray-800/50 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Star className="h-4 w-4 text-primary" />
        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">از مکالمه راضی بودید?</p>
      </div>
      <div className="flex justify-center gap-2 mb-3">
        {EMOJIS.map((i) => (
          <button key={i.v} onClick={() => setSel(i.v)} className={`flex flex-col items-center p-2 rounded-xl transition-all ${sel === i.v ? "bg-primary/10 ring-2 ring-primary scale-110" : "hover:bg-gray-100"}`}>
            <span className="text-2xl">{i.e}</span>
            <span className="text-[9px] mt-0.5 text-gray-500">{i.l}</span>
          </button>
        ))}
      </div>
      <textarea value={fb} onChange={(e) => setFb(e.target.value)} placeholder="نظر شما (اختیاری)..."
        className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-xs outline-none min-h-[50px] mb-3" />
      <button onClick={handleSubmit} disabled={!sel || loading}
        className="w-full rounded-xl bg-primary text-white py-2 text-xs font-semibold hover:bg-primary/90 disabled:opacity-50">
        {loading ? "در حال ارسال..." : "ارسال نظر"}
      </button>
    </motion.div>
  );
}

/** FAQ */
function FaqSection() {
  const [exp, setExp] = useState<number | null>(null);
  const faqVal = useQuery(api.settings.get, { key: "chatFaqItems" });
  const items: Array<{ q: string; a: string }> = Array.isArray(faqVal) && faqVal.length > 0 ? faqVal : FALLBACK_FAQ;
  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 p-3">
      <div className="flex items-center gap-1.5 mb-2">
        <HelpCircle className="h-3.5 w-3.5 text-primary" />
        <p className="text-[11px] font-semibold text-gray-500">سؤالات متداول</p>
      </div>
      <div className="space-y-1.5 max-h-[150px] overflow-y-auto">
        {items.map((item, i) => (
          <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
            <button onClick={() => setExp(exp === i ? null : i)} className="w-full flex items-center justify-between p-2 text-right hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <span className="text-[11px] font-medium text-gray-700 dark:text-gray-300 flex-1 pr-1">{item.q}</span>
              <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform shrink-0 ${exp === i ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {exp === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <p className="px-2 pb-2 text-[11px] text-gray-500 bg-gray-50 dark:bg-gray-700/30 rounded-lg m-2 mt-0">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [visitorIP, setVisitorIP] = useState("");
  const [hasRated, setHasRated] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sendMessage = useMutation(api.messages.sendGuest);
  const markAsRead = useMutation(api.messages.markAsRead);

  // خواندن رنگ چت از تنظیمات
  const chatThemeVal = useQuery(api.settings.get, { key: "chatTheme" });
  const chatTheme: Record<string, string> = (chatThemeVal && typeof chatThemeVal === "object" && !Array.isArray(chatThemeVal))
    ? chatThemeVal as Record<string, string>
    : {};
  const chatBg = chatTheme.background || "linear-gradient(135deg, oklch(0.50 0.18 270), oklch(0.70 0.15 320))";
  const chatHeaderBg = chatTheme.headerBg || "";
  const chatTextColor = chatTheme.textColor || "";

  const sessionId = useRef(
    typeof window !== "undefined"
      ? localStorage.getItem("chat-session-id") ||
          (() => { const id = `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; localStorage.setItem("chat-session-id", id); return id; })()
      : "guest-init"
  );

  useEffect(() => {
    const s = localStorage.getItem("chat-guest-name");
    const p = localStorage.getItem("chat-guest-phone");
    const e = localStorage.getItem("chat-guest-email");
    if (s) setName(s); if (p) setPhone(p); if (e) setEmail(e);
  }, []);

  useEffect(() => { getVisitorIP().then(setVisitorIP); }, []);

  const messages = useQuery(api.messages.listBySession, started ? { sessionId: sessionId.current } : "skip");
  const lastMsg = messages && messages.length > 0 ? messages[messages.length - 1] : null;
  const chatEnded = !!lastMsg?.chatEnded;
  const chatId = messages?.[0]?.chatId;
  const chatRating = useQuery(api.messages.getChatRating, chatId ? { chatId } : "skip");

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages?.length]);

  // علامت خوانده شدن — فقط پیام‌های ادمین توسط مهمان (نه پیام‌های خود مهمان)
  useEffect(() => {
    if (started && chatId && messages && messages.length > 0) {
      // فقط اگر پیام خوانده‌نشده از ادمین وجود دارد
      const hasUnreadAdmin = messages.some((m: any) => m.receiverId === sessionId.current && !m.isRead);
      if (hasUnreadAdmin) {
        markAsRead({ chatId }).catch(() => {});
      }
    }
  }, [started, chatId, messages?.length]);

  // ریست خودکار: اگر چت تمام شده و قبلاً نظر داده شده → فرم جدید
  useEffect(() => {
    if (started && chatEnded && chatRating) {
      // چت تمام شده + نظر داده شده → بعد از ۳ ثانیه ریست شود
      const timer = setTimeout(() => {
        setStarted(false);
        setHasRated(false);
        const newId = `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem("chat-session-id", newId);
        sessionId.current = newId;
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [started, chatEnded, chatRating]);

  const handleStart = () => {
    if (!name.trim()) { toast.error("لطفاً نام خود را وارد کنید."); return; }
    localStorage.setItem("chat-guest-name", name.trim());
    if (phone.trim()) localStorage.setItem("chat-guest-phone", phone.trim());
    if (email.trim()) localStorage.setItem("chat-guest-email", email.trim());
    setStarted(true);
    setHasRated(false);
  };

  const handleStartNewChat = () => {
    const newId = `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem("chat-session-id", newId);
    sessionId.current = newId;
    setStarted(true);
    setHasRated(false);
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    try {
      await sendMessage({ sessionId: sessionId.current, body: message.trim(), senderName: name.trim(), senderEmail: email.trim() || undefined, senderPhone: phone.trim() || undefined, ipAddress: visitorIP || undefined });
      setMessage("");
    } catch { toast.error("خطا در ارسال پیام."); }
  };

  const headerStyle: React.CSSProperties = {};
  if (chatHeaderBg) headerStyle.background = chatHeaderBg;

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            style={chatBg.startsWith("linear") ? { background: chatBg } : {}}
            className="fixed bottom-6 left-6 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all">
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
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 left-6 z-50 w-[370px] max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col"
            style={{ height: "520px" }}>
            {/* هدر */}
            <div className="p-4 flex items-center justify-between text-white shrink-0" style={headerStyle || { background: "linear-gradient(135deg, oklch(0.50 0.18 270), oklch(0.70 0.15 320))" }}>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20"><MessageSquare className="h-4 w-4" /></div>
                <div>
                  <p className="text-sm font-bold">پشتیبانی زنده</p>
                  <p className="text-[10px] text-white/70">{chatEnded ? "گفتگو خاتمه یافته" : started ? `${name} عزیز` : "آنلاین و آماده"}</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 flex flex-col overflow-hidden min-h-0">
              {!started ? (
                <div className="flex-1 p-5 space-y-3 overflow-y-auto">
                  <div className="text-center mb-3">
                    <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2"><MessageSquare className="h-7 w-7 text-primary" /></div>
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
                    className="w-full rounded-xl bg-primary text-white py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50">شروع چت</button>
                </div>
              ) : (
                <>
                  {!chatEnded && messages && messages.length <= 2 && <FaqSection />}
                  <div className="flex-1 overflow-y-auto p-4 space-y-1 bg-gray-50/50 dark:bg-gray-800/50 min-h-0">
                    <div className="flex justify-start mb-2">
                      <div className="max-w-[80%] bg-white dark:bg-gray-800 rounded-2xl rounded-bl-md p-3 shadow-sm border border-gray-100 dark:border-gray-700">
                        <p className="text-xs text-gray-600 dark:text-gray-300">سلام {name}! 👋<br />خوش آمدید. چطور می‌توانیم کمکتان کنیم?</p>
                        <p className="text-[10px] text-gray-400 mt-1">{fmtTime(Date.now())}</p>
                      </div>
                    </div>
                    {messages?.map((msg: any, idx: number) => {
                      const isGuest = msg.senderId === sessionId.current;
                      const isSys = msg.chatEnded;
                      const prev = idx > 0 ? messages[idx - 1] : null;
                      const showDate = !prev || isDiffDay(prev.createdAt, msg.createdAt);
                      if (isSys) return (
                        <div key={msg._id} className="flex justify-center my-3">
                          <div className="bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-[11px] px-4 py-2 rounded-full border border-orange-200 dark:border-orange-800">{msg.body}</div>
                        </div>
                      );
                      return (
                        <div key={msg._id}>
                          {showDate && <DateSep timestamp={msg.createdAt} />}
                          <div className={`flex ${isGuest ? "justify-end" : "justify-start"} mb-1`}>
                            <div className="max-w-[80%]">
                              {!isGuest && <p className="text-[10px] text-gray-400 mb-0.5 flex items-center gap-1"><User className="h-2.5 w-2.5" /> اپراتور</p>}
                              <div className={`p-2.5 rounded-2xl ${isGuest ? "bg-primary text-white rounded-br-md" : "bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-bl-md"}`}>
                                <p className="text-xs whitespace-pre-wrap">{msg.body}</p>
                                <div className={`text-[10px] mt-1 flex items-center gap-1 ${isGuest ? "text-white/60 justify-end" : "text-gray-400"}`}>
                                  {fmtTime(msg.createdAt)}
                                  {isGuest && (msg.isRead ? <CheckCheck className="h-3 w-3 text-blue-300" /> : <Check className="h-3 w-3 text-white/40" />)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                  {/* نظرسنجی بعد از خاتمه — فقط اگر چت تمام شده و نظر داده نشده */}
                  {chatEnded && chatId && !chatRating && !hasRated && (
                    <RatingWidget
                      chatId={chatId}
                      sessionId={sessionId.current}
                      guestName={name}
                      guestEmail={email || undefined}
                      onDone={() => setHasRated(true)}
                    />
                  )}
                  {/* نظر ثبت‌شده + دکمه چت جدید */}
                  {chatEnded && (chatRating || hasRated) && (
                    <div className="border-t bg-emerald-50 dark:bg-emerald-900/30 p-3">
                      <div className="text-center mb-2">
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-300">نظر شما ثبت شد: {["⭐","⭐⭐","⭐⭐⭐","⭐⭐⭐⭐","⭐⭐⭐⭐⭐"][(chatRating?.rating || 4) - 1]}</p>
                      </div>
                      <button onClick={handleStartNewChat}
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-white py-2 text-xs font-semibold hover:bg-primary/90 transition-colors">
                        <RotateCcw className="h-3.5 w-3.5" /> شروع چت جدید
                      </button>
                    </div>
                  )}
                  {/* ورودی پیام */}
                  {!chatEnded && (
                    <div className="border-t dark:border-gray-700 p-3 bg-white dark:bg-gray-900 shrink-0">
                      <div className="flex gap-2">
                        <input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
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
