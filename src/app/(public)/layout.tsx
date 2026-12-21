import type { ReactNode } from "react";
import { AiChatWidget } from "@/components/ai-chat-widget";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavbar } from "@/components/site-navbar";

export default function PublicLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <>
      <SiteNavbar />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
      <AiChatWidget />
    </>
  );
}
