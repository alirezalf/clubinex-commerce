import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect, useRef } from "react";
import { MessageSquare, Search, Send, User, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export default function ChatPage() {
  const { user } = useAuth();
  const messages = useQuery(api.messages.listAll);
  const sendMessage = useMutation(api.messages.send);
  const markRead = useMutation(api.messages.markRead);

  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");

  // Get unique chat partners
  const chatPartners = messages
    ? Array.from(new Set(
        messages
          .filter((m: any) => m.senderId !== user?._id)
          .map((m: any) => m.senderId)
      )).map((partnerId) => {
        const lastMsg = messages.filter((m: any) =>
          (m.senderId === partnerId || m.receiverId === partnerId)
        ).sort((a: any, b: any) => b.createdAt - a.createdAt)[0];
        const unread = messages.filter((m: any) =>
          m.senderId === partnerId && m.receiverId === user?._id && !m.isRead
        ).length;
        return { partnerId, lastMessage: lastMsg, unread };
      })
    : [];

  // Current chat messages
  const chatMessages = selectedChat && messages
    ? messages.filter((m: any) =>
        (m.senderId === selectedChat && m.receiverId === user?._id) ||
        (m.senderId === user?._id && m.receiverId === selectedChat)
      ).sort((a: any, b: any) => a.createdAt - b.createdAt)
    : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length]);

  // Auto-mark as read when opening a chat
  useEffect(() => {
    if (selectedChat && messages) {
      messages
        .filter((m: any) => m.senderId === selectedChat && m.receiverId === user?._id && !m.isRead)
        .forEach((m: any) => markRead({ messageId: m._id }).catch(() => {}));
    }
  }, [selectedChat, messages, user?._id]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedChat) return;
    try {
      await sendMessage({
        receiverId: selectedChat as any,
        body: newMessage.trim(),
      });
      setNewMessage("");
    } catch { toast.error("خطا در ارسال پیام."); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">چت زنده</h1>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ minHeight: "60vh" }}>
        {/* Chat List */}
        <div className="clay-card p-4 space-y-3 overflow-y-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو..."
              className="clay-input w-full pl-9 pr-3 py-2 text-sm outline-none"
            />
          </div>
          {chatPartners.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">هنوز مکالمه‌ای وجود ندارد.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {chatPartners.map(({ partnerId, lastMessage, unread }) => (
                <button
                  key={partnerId}
                  onClick={() => setSelectedChat(partnerId)}
                  className={`w-full p-3 rounded-xl text-right transition-all ${
                    selectedChat === partnerId ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium truncate">{partnerId}</p>
                        {unread > 0 && (
                          <span className="bg-primary text-primary-foreground text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center shrink-0">{unread}</span>
                        )}
                      </div>
                      {lastMessage && (
                        <p className="text-[11px] text-muted-foreground truncate">{lastMessage.body}</p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat Window */}
        <div className="lg:col-span-3 clay-card flex flex-col">
          {!selectedChat ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">یک مکالمه را انتخاب کنید.</p>
              </div>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto min-h-[400px]">
                {chatMessages.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    <p className="text-sm">هنوز پیامی رد و بدل نشده.</p>
                  </div>
                )}
                {chatMessages.map((msg: any) => {
                  const isMine = msg.senderId === user?._id;
                  return (
                    <div key={msg._id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[70%] p-3 rounded-2xl ${
                        isMine
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-muted rounded-bl-md"
                      }`}>
                        <p className="text-sm whitespace-pre-wrap">{msg.body}</p>
                        <p className={`text-[10px] mt-1 ${isMine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                          {new Date(msg.createdAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t p-4 flex gap-2">
                <input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  placeholder="پیام خود را بنویسید..."
                  className="clay-input flex-1 p-3 text-sm outline-none"
                />
                <button
                  onClick={handleSend}
                  disabled={!newMessage.trim()}
                  className="clay-button px-4 py-2 text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" /> ارسال
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
