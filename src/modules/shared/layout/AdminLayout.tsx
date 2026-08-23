import { Outlet } from "react-router";
import { useState, useEffect, useCallback, useRef } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { LockScreen } from "@/components/LockScreen";

const LOCK_TIMEOUT_MINUTES = 10;
const CHECK_INTERVAL_MS = 30000;

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const lastActivityRef = useRef(Date.now());

  // Track user activity
  useEffect(() => {
    const handleActivity = () => {
      lastActivityRef.current = Date.now();
    };
    const events = ["mousedown", "keydown", "scroll", "touchstart", "mousemove"];
    events.forEach((e) => document.addEventListener(e, handleActivity, { passive: true }));
    return () => events.forEach((e) => document.removeEventListener(e, handleActivity));
  }, []);

  // Check for idle timeout
  useEffect(() => {
    const timer = setInterval(() => {
      const elapsed = (Date.now() - lastActivityRef.current) / (1000 * 60);
      if (elapsed >= LOCK_TIMEOUT_MINUTES && !isLocked) {
        setIsLocked(true);
      }
    }, CHECK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isLocked]);

  const handleUnlock = useCallback(() => {
    setIsLocked(false);
    lastActivityRef.current = Date.now();
  }, []);

  if (isLocked) {
    return <LockScreen onUnlock={handleUnlock} lockTimeout={LOCK_TIMEOUT_MINUTES} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
