import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect, useRef } from "react";
import {
  MessageSquare, Search, Send, User, Ticket, Paperclip, Circle,
  Phone, Mail, Globe, Clock, Trash2, StopCircle, Star, X
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { ChatReadTicks, UnreadDivider } from "../components/ChatReadTicks";
import { ChatDateSeparator, formatExactTime, isDifferentDay } from "../components/ChatDateSeparator";

export default function ChatPage() {
  const { user } = useAuth();
  const chatList = useQuery(api.messages.listAll);
  const sendMessage = useMutation(api.messages.send);
  const markRead = useMutation(api.messages.markRead);
  const endChat = useMutation(api.messages.endChat);
  const deleteChat = useMutation(api.messages.deleteChat);
  const createTicket = useMutation(api.tickets.create);

  const confirmDialog = useConfirm();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [showRating, setShowRating] = useState(false);

  const currentChat = chatList?.find((c: any) => c.chatId === selectedChat);
  const chatMessages = useQuery(
    api.messages.listByChatId,
    selectedChat ? { chatId: selectedChat } : "skip"
  );

  // اسکرول خودکار
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages?.length]);

  // علامت خوانده شدن
  useEffect(() => {
    if (selectedChat && chatMessages && user?._id) {
      chatMessages
        .filter((m: any) => m.receiverId === user._id && !m.isRead)
        .forEach((m: any) => markRead({ messageId: m._id }).catch(() => {}));
    }
  }, [selectedChat, chatMessages, user?._id]);

  // فیلتر چت‌ها
  const filteredChats = chatList?.filter((c: any) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      c.guestName?.toLowerCase().includes(s) ||
      c.guestEmail?.toLowerCase().includes(s) ||
      c.guestPhone?.includes(s) ||
      c.ipAddress?.includes(s)
    );
  }) || [];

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

  const handleEndChat = async () => {
    if (!selectedChat || !await confirmDialog({
      title: "خاتمه گفتگو",
      message: "آیا از خاتمه این گفتگو اطمینان دارید؟ کاربر نظرسنجی را مشاهده خواهد کرد.",
      variant: "warning"
    })) return;
    try {
      await endChat({ chatId: selectedChat });
      toast.success("گفتگو خاتمه یافت.");
    } catch {
      toast.error("خطا در خاتمه گفتگو.");
    }
  };

  const handleDeleteChat = async () => {
    if (!selectedChat || !await confirmDialog({
      title: "حذف گفتگو",
      message: "⚠️ تمام پیام‌ها و نظرسنجی این گفتگو برای همیشه حذف خواهد شد. آیا مطمئنید؟",
      variant: "danger"
    })) return;
    try {
      await deleteChat({ chatId: selectedChat });
      setSelectedChat(null);
      toast.success("گفتگو حذف شد.");
    } catch {
      toast.error("خطا در حذف گفتگو.");
    }
  };

  const userId = user?._id as unknown as string;

  // محاسبه خط جداکننده خوانده‌نشده
  const firstUnreadIdx = chatMessages?.findIndex(
    (m: any) => m.receiverId === userId && !m.isRead
  ) ?? -1;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">چت زنده</h1>
        {currentChat && (
          <div className="flex items-center gap-2">
            {currentChat.isEnded && (
              <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-1 rounded-lg font-medium">
                خاتمه یافته
              </span>
            )}
            {currentChat.rating && (
              <span className="flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg font-medium">
                <Star className="h-3 w-3" /> {currentChat.rating}/5
              </span>
            )}
            <span className="text-[10px] text-muted-foreground bg-muted px-2 py-1 rounded-lg">
              {currentChat.messageCount} پیام
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ minHeight: "65vh" }}>
        {/* ── لیست چت‌ها ── */}
        <div className="clay-card p-3 space-y-2 overflow-y-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو..."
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
                    <div className="relative h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <User className="h-5 w-5 text-primary" />
                      <Circle className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 border-2 border-background ${
                        chat.isOnline ? "fill-emerald-500 text-emerald-500" : "fill-gray-300 text-gray-300"
                      }`} />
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
                      <div className="flex items-center justify-between mt-1">
                        {chat.lastMessage && (
                          <p className="text-[11px] text-muted-foreground truncate max-w-[60%]">
                            {chat.lastMessage.body}
                          </p>
                        )}
                        <span className="text-[10px] text-muted-foreground/60 shrink-0">
                          {chat.lastMessage && formatExactTime(chat.lastMessage.createdAt)}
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
              </div>
            </div>
          ) : (
            <>
              {/* ── هدر ── */}
              <div className="border-b p-3 flex items-center justify-between bg-muted/30">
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
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className={`flex items-center gap-1 ${currentChat.isOnline ? "text-emerald-600" : ""}`}>
                        <Circle className={`h-2 w-2 ${currentChat.isOnline ? "fill-emerald-500" : "fill-gray-300"}`} />
                        {currentChat.isOnline ? "آنلاین" : "آفلاین"}
                      </span>
                      {currentChat.guestPhone && (
                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {currentChat.guestPhone}</span>
                      )}
                      {currentChat.guestEmail && (
                        <span className="flex items-center gap-1 truncate max-w-[150px]"><Mail className="h-3 w-3" /> {currentChat.guestEmail}</span>
                      )}
                      {currentChat.ipAddress && (
                        <span className="flex items-center gap-1" title="IP"><Globe className="h-3 w-3" /> {currentChat.ipAddress}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setShowRating(!showRating)}
                    className="p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                    title="نظرسنجی"
                  >
                    <Star className="h-4 w-4" />
                  </button>
                  {!currentChat.isEnded && (
                    <button onClick={handleEndChat} className="p-2 rounded-lg hover:bg-orange-50 text-orange-600 transition-colors" title="خاتمه چت">
                      <StopCircle className="h-4 w-4" />
                    </button>
                  )}
                  <button onClick={handleDeleteChat} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors" title="حذف چت">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* ── پنل نظرسنجی ── */}
              {showRating && currentChat.rating && (
                <div className="bg-emerald-50 border-b p-3 flex items-center gap-3">
                  <Star className="h-5 w-5 text-emerald-600" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-800">
                      نظر کاربر: {currentChat.rating} از ۵
                    </p>
                    <p className="text-[10px] text-emerald-600">
                      {[1,2,3,4,5].map(i => i <= currentChat.rating ? "⭐" : "☆").join("")}
                    </p>
                  </div>
                  <button onClick={() => setShowRating(false)} className="mr-auto p-1 text-emerald-400 hover:text-emerald-600">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* ── پیام‌ها ── */}
              <div className="flex-1 p-4 space-y-1 overflow-y-auto min-h-[400px] bg-background/50">
                <div className="flex justify-center mb-3">
                  <div className="bg-muted/50 text-muted-foreground text-[10px] px-3 py-1 rounded-full">
                    شروع مکالمه با {currentChat.guestName}
                  </div>
                </div>

                {chatMessages?.map((msg: any, idx: number) => {
                  const isMine = msg.senderId === userId;
                  const prevMsg = idx > 0 ? chatMessages[idx - 1] : null;
                  const showDate = !prevMsg || isDifferentDay(prevMsg.createdAt, msg.createdAt);

                  return (
                    <div key={msg._id}>
                      {/* جداکننده تاریخ */}
                      {showDate && <ChatDateSeparator timestamp={msg.createdAt} />}

                      {/* خط جداکننده خوانده‌نشده */}
                      {idx === firstUnreadIdx && <UnreadDivider />}

                      {/* پیام */}
                      <div className={`flex ${isMine ? "justify-end" : "justify-start"} mb-1`}>
                        <div className="max-w-[75%]">
                          {!isMine && (
                            <p className="text-[10px] text-muted-foreground mb-0.5 flex items-center gap-1">
                              <User className="h-2.5 w-2.5" />
                              {msg.senderName || "مهمان"}
                            </p>
                          )}
                          <div className={`p-2.5 rounded-2xl ${
                            isMine
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : msg.chatEnded
                              ? "bg-orange-50 text-orange-800 border border-orange-200 rounded-bl-md text-center text-xs"
                              : "bg-muted rounded-bl-md"
                          }`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.body}</p>
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className="flex items-center gap-2 mt-1.5 pt-1.5 border-t border-white/10">
                                <Paperclip className="h-3 w-3" />
                                {msg.attachments.map((a: string, i: number) => (
                                  <a key={i} href={a} target="_blank" rel="noopener noreferrer"
                                    className={`text-[10px] underline ${isMine ? "text-primary-foreground/70" : "text-primary"}`}>
                                    فایل {i + 1}
                                  </a>
                                ))}
                              </div>
                            )}
                            <div className={`text-[10px] mt-1 flex items-center gap-1 ${
                              isMine ? "text-primary-foreground/50 justify-end" : "text-muted-foreground/60"
                            }`}>
                              <Clock className="h-2.5 w-2.5" />
                              {formatExactTime(msg.createdAt)}
                              <ChatReadTicks isRead={msg.isRead} readAt={msg.readAt} createdAt={msg.createdAt} isMine={isMine} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* ── ورودی ── */}
              {!currentChat.isEnded ? (
                <div className="border-t p-4 space-y-2 bg-muted/20">
                  {attachmentUrl && (
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg">
                      <Paperclip className="h-3 w-3" />
                      <span className="truncate">{attachmentUrl}</span>
                      <button onClick={() => setAttachmentUrl("")} className="text-destructive hover:underline shrink-0">حذف</button>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button onClick={() => { const url = prompt("لینک فایل:"); if (url) setAttachmentUrl(url); }}
                      className="clay-icon flex h-10 w-10 items-center justify-center rounded-xl bg-muted hover:bg-accent transition-colors shrink-0">
                      <Paperclip className="h-4 w-4" />
                    </button>
                    <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                      placeholder="پاسخ خود را بنویسید..." className="clay-input flex-1 px-4 py-2.5 text-sm outline-none" />
                    <button onClick={handleSend} disabled={!newMessage.trim()}
                      className="clay-button px-5 py-2.5 text-sm font-semibold flex items-center gap-2 disabled:opacity-50">
                      <Send className="h-4 w-4" /> ارسال
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t p-4 bg-orange-50 text-center">
                  <p className="text-xs text-orange-700 font-medium">گفتگو خاتمه یافته است</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
