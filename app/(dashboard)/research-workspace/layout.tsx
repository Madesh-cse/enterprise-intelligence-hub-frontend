
import ResearchSidebar from "@/components/rag/ResearchSidebar";
import ResearchHeader from "@/components/rag/ResearchHeader";

export default function ResearchWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-50">
      <ResearchSidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ResearchHeader />
        <main className="min-h-0 flex-1 overflow-y-auto p-5">
          {children}
        </main>
      </div>
    </div>
  );
}
