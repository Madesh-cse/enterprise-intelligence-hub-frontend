import DocumentManagement from "@/components/documents/DocumentManagement";
export const instant = false;

interface DocumentsPageProps {
  params: Promise<{
    knowledgeBaseId: string;
  }>;
}

export default async function DocumentsPage({params,}: DocumentsPageProps) {
  const { knowledgeBaseId } = await params;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Documents
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage documents in this knowledge base.
        </p>
      </div>
      <DocumentManagement
        knowledgeBaseId={knowledgeBaseId}
      />
    </div>
  );
}
