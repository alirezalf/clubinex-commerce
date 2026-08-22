import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { MessageSquare, Search } from "lucide-react";

export default function ChatPage() {
  const messages: any[] = [];
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">چت زنده</h1>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ minHeight: "60vh" }}>
        <div className="clay-card p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input placeholder="جستجو..." className="clay-input w-full pl-9 pr-3 py-2 text-sm outline-none" />
          </div>
          <div className="text-center text-muted-foreground py-8">
            <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">هنوز مکالمه‌ای وجود ندارد.</p>
          </div>
        </div>
        <div className="lg:col-span-3 clay-card p-6 flex items-center justify-center">
          <p className="text-muted-foreground text-sm">یک مکالمه را انتخاب کنید.</p>
        </div>
      </div>
    </div>
  );
}
