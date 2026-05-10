"use client";

import { useCallback, useEffect, useState } from "react";
import { getHealth } from "@/lib/api";
import { AnalyticsPanel } from "@/components/analytics/AnalyticsPanel";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { DocumentsPanel } from "@/components/documents/DocumentsPanel";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

const DEFAULT_EMAIL = "user@advatix.com";

export function AppShell() {
  const [activePanel, setActivePanel] = useState("chat");
  const [userEmail, setUserEmail] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_EMAIL;
    return window.localStorage.getItem("acs-user-email") || DEFAULT_EMAIL;
  });
  const [health, setHealth] = useState({ status: "checking", detail: "" });

  useEffect(() => {
    window.localStorage.setItem("acs-user-email", userEmail);
  }, [userEmail]);

  const refreshHealth = useCallback(async ({ markChecking = true } = {}) => {
    if (markChecking) {
      setHealth({ status: "checking", detail: "" });
    }
    try {
      const result = await getHealth();
      setHealth({
        status: "connected",
        detail: result?.status || result?.message || "Backend connected",
      });
    } catch (error) {
      setHealth({
        status: "disconnected",
        detail: error.message || "Backend unavailable",
      });
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    getHealth()
      .then((result) => {
        if (!ignore) {
          setHealth({
            status: "connected",
            detail: result?.status || result?.message || "Backend connected",
          });
        }
      })
      .catch((error) => {
        if (!ignore) {
          setHealth({
            status: "disconnected",
            detail: error.message || "Backend unavailable",
          });
        }
      });

    const intervalId = window.setInterval(
      () => refreshHealth({ markChecking: false }),
      30000,
    );
    return () => {
      ignore = true;
      window.clearInterval(intervalId);
    };
  }, [refreshHealth]);

  return (
    <main className="flex h-screen min-h-0 bg-[#f7f7f4] text-[#171717]">
      <Sidebar activePanel={activePanel} onPanelChange={setActivePanel} />
      <section className="flex min-w-0 flex-1 flex-col">
        <Header
          activePanel={activePanel}
          health={health}
          userEmail={userEmail}
          onEmailChange={setUserEmail}
          onRefreshHealth={refreshHealth}
        />
        <div className="min-h-0 flex-1 overflow-hidden">
          {activePanel === "chat" && <ChatPanel userEmail={userEmail} />}
          {activePanel === "documents" && <DocumentsPanel userEmail={userEmail} />}
          {activePanel === "analytics" && <AnalyticsPanel />}
        </div>
      </section>
    </main>
  );
}
