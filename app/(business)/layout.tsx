import { BusinessProvider } from "@/hooks/useBusiness";
import { TopBar } from "@/components/layout/TopBar";

export default function BusinessLayout({ children }: { children: React.ReactNode }) {
  return (
    <BusinessProvider>
      <TopBar />
      <main className="mx-auto max-w-5xl px-[max(4vw,14px)] pb-36">{children}</main>
    </BusinessProvider>
  );
}
