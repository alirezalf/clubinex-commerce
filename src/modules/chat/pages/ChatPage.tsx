import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect, useRef } from "react";
import {
  MessageSquare, Search, Send, User, Ticket, Paperclip, Circle,
  Phone, Mail, Globe, Clock, ChevronLeft, ArrowRight
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/ConfirmDialog";

/** فرمت زمان فارسی */
function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
}

/** فرمت تاریخ فارسی */
function formatDate(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return "امروز";
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "دیروز";
  return d.toLocaleDateString("fa-IR", { month: "short", day: "numeric" });
}

export default function ChatPage() {
  const { user } = useAuth();
  const chatList = useQuery(api.messages.listAll);
  const sendMessage = useMutation(api.messages.send);
  const markRead = useMutation(api.messages.markRead);
  const createTicket = useMutation(api.tickets.create);

  const confirmDialog = useConfirm();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");

  // پیام‌های چت انتخاب‌شده
  const currentChat = chatList?.find((c: any) => c.chatId === selectedChat);
  const chatMessages = useQuery(
    api.messages.getByChat,
    selectedChat ? { chatId: selectedChat } : "skip"
  );

  // اسکرول خودکار به آخرین پیام
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages?.length]);

  // علامت خوانده شدن پیام‌ها هنگام باز کردن چت
  useEffect(() => {
    if (selectedChat && chatMessages && user?._id) {
      chatMessages
        .filter((m: any) => m.receiverId === user._id && !m.isRead)
        .forEach((m: any) => markRead({ messageId: m._id }).catch(() => {}));
    }
  }, [selectedChat, chatMessages, user?._id]);

  // فیلتر چت‌ها بر اساس جستجو
  const filteredChats = chatList?.filter((c: any) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      c.guestName?.toLowerCase().includes(s) ||
      c.guestEmail?.toLowerCase().includes(s) ||
      c.guestPhone?.includes(s) ||
      c.ipAddress?.includes(s) ||
      c.chatId?.includes(s)
    );
  }) || [];

  // ارسال پیام
  const handleSend = async () => {
    if (!newMessage.trim() || !selectedChat) return;
    try {
      const attachments = attachmentUrl ? [attachmentUrl] : undefined;
      await sendMessage({
        receiverId: selectedChat,
        body: newMessage.trim(),
        chatId: selectedChat,
        attachments,
      });
      setNewMessage("");
      setAttachmentUrl("");
    } catch {
      toast.error("خطا در ارسال پیام.");
    }
  };

  // تبدیل به تیکت
  const handleConvertToTicket = async () => {
    if (!currentChat || !await confirmDialog({
      title: "تبدیل به تیکت",
      message: `آیا چت با ${currentChat.guestName} به تیکت پشتیبانی تبدیل شود؟`,
      variant: "info"
    })) return;
    try {
      const body = chatMessages?.map((m: any) => {
        const sender = m.senderId.startsWith("guest-") ? currentChat.guestName : "اپراتور";
        return `[${sender}]: ${m.body}`;
      }).join("\n") || "";
      await createTicket({
        subject: `چت زنده - ${currentChat.guestName}`,
        message: body || "تبدیل خودکار از چت زنده",
        category: "general",
        priority: "medium",
      });
      toast.success("مکالمه به تیکت تبدیل شد.");
    } catch {
      toast.error("خطا در تبدیل به تیکت.");
    }
  };

  const userId = user?._id as unknown as string;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">چت زنده</h1>
        {currentChat && (
          <span className="text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-lg">
            {currentChat.messageCount} پیام
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ minHeight: "65vh" }}>
        {/* ── لیست چت‌ها (سایدبار) ── */}
        <div className="clay-card p-3 space-y-2 overflow-y-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس نام، ایمیل، تلفن، IP..."
              className="clay-input w-full pl-9 pr-3 py-2 text-sm outline-none"
            />
          </div>

          {filteredChats.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-40" />
              <p className="text-sm">مکالمه‌ای یافت نشد.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredChats.map((chat: any) => (
                <button
                  key={chat.chatId}
                  onClick={() => setSelectedChat(chat.chatId)}
                  className={`w-full p-3 rounded-xl text-right transition-all ${
                    selectedChat === chat.chatId
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* آواتار + آنلاین */}
                    <div className="relative h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <User className="h-5 w-5 text-primary" />
                      <Circle
                        className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 border-2 border-background ${
                          chat.isOnline
                            ? "fill-emerald-500 text-emerald-500"
                            : "fill-gray-300 text-gray-300"
                        }`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold truncate">{chat.guestName}</p>
                        {chat.unread > 0 && (
                          <span className="bg-primary text-primary-foreground text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center shrink-0">
                            {chat.unread}
                          </span>
                        )}
                      </div>

                      {/* اطلاعات تماس */}
                      <div className="flex items-center gap-2 mt-0.5">
                        {chat.guestPhone && (
                          <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                            <Phone className="h-2.5 w-2.5" /> {chat.guestPhone}
                          </span>
                        )}
                        {chat.guestEmail && (
                          <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground truncate">
                            <Mail className="h-2.5 w-2.5" /> {chat.guestEmail}
                          </span>
                        )}
                      </div>

                      {/* آخرین پیام + زمان */}
                      <div className="flex items-center justify-between mt-1">
                        {chat.lastMessage && (
                          <p className="text-[11px] text-muted-foreground truncate max-w-[70%]">
                            {chat.lastMessage.body}
                          </p>
                        )}
                        <span className="text-[10px] text-muted-foreground/60 shrink-0">
                          {chat.lastMessage && formatDate(chat.lastMessage.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── پنجره چت ── */}
        <div className="lg:col-span-3 clay-card flex flex-col">
          {!selectedChat || !currentChat ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageSquare className="h-16 w-16 mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium">یک مکالمه را انتخاب کنید</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  پیام‌های جدید مهمان‌ها اینجا نمایش داده می‌شوند
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* ── هدر چت ── */}
              <div className="border-b p-4 flex items-center justify-between bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    {currentChat.isOnline && (
                      <Circle className="absolute -bottom-0.5 -right-0.5 h-3 w-3 fill-emerald-500 text-emerald-500 border-2 border-background" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{currentChat.guestName}</p>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                      <span className={`flex items-center gap-1 ${currentChat.isOnline ? "text-emerald-600" : ""}`}>
                        <Circle className={`h-2 w-2 ${currentChat.isOnline ? "fill-emerald-500" : "fill-gray-300"}`} />
                        {currentChat.isOnline ? "آنلاین" : "آفلاین"}
                      </span>
                      {currentChat.guestPhone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {currentChat.guestPhone}
                        </span>
                      )}
                      {currentChat.guestEmail && (
                        <span className="flex items-center gap-1 truncate max-w-[200px]">
                          <Mail className="h-3 w-3" /> {currentChat.guestEmail}
                        </span>
                      )}
                      {currentChat.ipAddress && (
                        <span className="flex items-center gap-1" title="IP بازدیدکننده">
                          <Globe className="h-3 w-3" /> {currentChat.ipAddress}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleConvertToTicket}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-primary border border-primary/20 rounded-lg hover:bg-primary/5 transition-colors"
                >
                  <Ticket className="h-3.5 w-3.5" /> تبدیل به تیکت
                </button>
              </div>

              {/* ── پیام‌ها ── */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto min-h-[400px] bg-background/50">
                {/* پیام خوش‌آمدگویی */}
                <div className="flex justify-center">
                  <div className="bg-muted/50 text-muted-foreground text-[11px] px-4 py-1.5 rounded-full">
                    شروع مکالمه با {currentChat.guestName}
                    {currentChat.guestPhone && ` (${currentChat.guestPhone})`}
                  </div>
                </div>

                {chatMessages?.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    <p className="text-sm">هنوز پیامی رد و بدل نشده.</p>
                  </div>
                )}

                {chatMessages?.map((msg: any) => {
                  const isMine = msg.senderId === userId;
                  const isGuest = msg.senderId.startsWith("guest-");
                  const senderName = isMine
                    ? "شما"
                    : isGuest
                    ? currentChat.guestName
                    : "اپراتور";

                  return (
                    <div key={msg._id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] ${isMine ? "order-1" : "order-2"}`}>
                        {/* نام فرستنده */}
                        <p className={`text-[10px] font-medium mb-1 ${isMine ? "text-right text-primary/70" : "text-left text-muted-foreground"}`}>
                          {senderName}
                        </p>
                        <div className={`p-3 rounded-2xl ${
                          isMine
                            ? "bg-primary text-primary-foreground rounded-br-md"
                            : "bg-muted rounded-bl-md"
                        }`}>
                          <p className="text-sm whitespace-pre-wrap">{msg.body}</p>
                          {/* پیوست‌ها */}
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/10">
                              <Paperclip className="h-3 w-3" />
                              {msg.attachments.map((a: string, i: number) => (
                                <a
                                  key={i}
                                  href={a}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`text-[10px] underline ${
                                    isMine ? "text-primary-foreground/70" : "text-primary"
                                  }`}
                                >
                                  فایل {i + 1}
                                </a>
                              ))}
                            </div>
                          )}
                          <p className={`text-[10px] mt-1.5 flex items-center gap-1 ${
                            isMine ? "text-primary-foreground/50 justify-end" : "text-muted-foreground/60"
                          }`}>
                            <Clock className="h-2.5 w-2.5" />
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* ── ورودی پیام ── */}
              <div className="border-t p-4 space-y-2 bg-muted/20">
                {attachmentUrl && (
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg">
                    <Paperclip className="h-3 w-3" />
                    <span className="truncate">{attachmentUrl}</span>
                    <button
                      onClick={() => setAttachmentUrl("")}
                      className="text-destructive hover:underline shrink-0"
                    >
                      حذف
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const url = prompt("لینک فایل پیوست را وارد کنید:");
                      if (url) setAttachmentUrl(url);
                    }}
                    className="clay-icon flex h-10 w-10 items-center justify-center rounded-xl bg-muted hover:bg-accent transition-colors shrink-0"
                    title="پیوست فایل"
                  >
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                    placeholder="پاسخ خود را بنویسید..."
                    className="clay-input flex-1 px-4 py-2.5 text-sm outline-none"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!newMessage.trim()}
                    className="clay-button px-5 py-2.5 text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" /> ارسال
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
