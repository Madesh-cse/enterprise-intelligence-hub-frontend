
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface AssistantMessageContentProps {
  content: string;
}

export default function AssistantMessageContent({
  content,
}: AssistantMessageContentProps) {
  return (
    <div className="max-w-none wrap-break-words text-sm leading-7 text-zinc-700
      [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-zinc-900
      [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-zinc-900
      [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-zinc-900
      [&_p]:mb-4
      [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6
      [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6
      [&_li]:mb-1
      [&_strong]:font-semibold [&_strong]:text-zinc-900
      [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-zinc-300 [&_blockquote]:bg-zinc-50 [&_blockquote]:px-4 [&_blockquote]:py-2
      [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-900 [&_pre]:p-4 [&_pre]:text-sm [&_pre]:text-zinc-100
      [&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs
      [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit
      [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse
      [&_th]:border [&_th]:border-zinc-200 [&_th]:bg-zinc-50 [&_th]:p-2 [&_th]:text-left [&_th]:font-semibold
      [&_td]:border [&_td]:border-zinc-200 [&_td]:p-2
      [&_a]:font-medium [&_a]:text-blue-600 [&_a]:underline">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
