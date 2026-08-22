import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { MessageSquare, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ChatPage() {
  const { user } = useAuth();
  const users = useQuery(api.users.list);
  const myChats = useQuery(api.messages.getMyChats);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const sendMessage = useMutation(api.messages.send);

  const otherUsers = users?.filter((u) => u._id !== user?._id) ?? [];
  const chatId = selectedUser ? [user?._id, selectedUser].sort().join("-") : "";
  const messages = useQuery(api.messages.getByChat, chatId ? { chatId } : "skip");

  const handleSend = async () => {
    if (!messageText.trim() || !selectedUser || !chatId) return;
    try {
      await sendMessage({ chatId, receiverId: selectedUser as any, body: messageText.trim() });
      setMessageText("");
    } catch { toast.error("خطا در ارسال پیام."); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">چت و پیام‌رسانی</h1>
        <p className="text-sm text-muted-foreground mt-0.5">گفتگوی زنده با کاربران و اپراتورها</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ height: "calc(100vh - 220px)" }}>
        {/* Users List */}
        <div className="clay-card p-3 overflow-y-auto">
          <h3 className="text-sm font-semibold px-2 mb-2">کاربران</h3>
          <div className="space-y-1">
            {otherUsers.map((u) => (
              <button key={u._id} onClick={() => setSelectedUser(u._id)} className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-right transition-all ${selectedUser === u._id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
                <div className="clay-icon flex h-8 w-8 items-center justify-center bg-muted text-xs font-bold shrink-0">{u.name?.[0] || "؟"}</div>
                <div className="min-w-0"><p className="font-medium truncate">{u.name || "کاربر"}</p><p className="text-[10px] opacity-70 truncate">{u.email || ""}</p></div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3 clay-card flex flex-col overflow-hidden">
          {!selectedUser ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center"><MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" /><p className="text-sm text-muted-foreground">یک کاربر را برای شروع گفتگو انتخاب کنید.</p></div>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages?.map((msg) => {
                  const isMe = msg.senderId === user?._id;
                  return (
                    <motion.div key={msg._id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${isMe ? "bg-primary text-primary-foreground rounded-br-md" : "clay-surface rounded-bl-md"}`}>
                        <p className="text-sm leading-relaxed">{msg.body}</p>
                        <p className={`text-[10px] mt-1 ${isMe ? "opacity-60" : "text-muted-foreground"}`}>{new Date(msg.createdAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                    </motion.div>
                  );
                })}
                {messages?.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">هنوز پیامی رد و بدل نشده.</p>}
              </div>

              {/* Input */}
              <div className="border-t p-3 flex items-center gap-2">
                <input value={messageText} onChange={(e) => setMessageText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()} placeholder="پیام خود را بنویسید..." className="clay-input flex-1 h-10 px-4 text-sm outline-none" />
                <button onClick={handleSend} disabled={!messageText.trim()} className="clay-button h-10 w-10 flex items-center justify-center shrink-0"><Send className="h-4 w-4" /></button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
