import ResearchSidebar from "@/components/rag/ResearchSidebar";
import ResearchHeader from "@/components/rag/ResearchHeader";

export default function ResearchWorkspaceLayout({ children,}: { children: React.ReactNode;}) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-50">
      <ResearchSidebar />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0">
          <ResearchHeader />
        </div>

        <main className="min-h-0 flex-1 overflow-hidden p-5">
          {children}
        </main>
      </div>
    </div>
  );
}
