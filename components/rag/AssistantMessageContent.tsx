
"use client";

import { Children } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { RAGSource } from "@/types/rag";

interface AssistantMessageContentProps {
  content: string;
  sources?: RAGSource[] | null;
  onSourceClick?: (source: RAGSource) => void;
}

export default function AssistantMessageContent({
  content,
  sources = [],
  onSourceClick,
}: AssistantMessageContentProps) {
  // Convert [Source 1] references into interactive source buttons.
  const renderTextWithCitations = (text: string) => {
    const citationRegex = /\[Source\s+(\d+)\]/gi;
    const parts = text.split(citationRegex);

    return parts.map((part, index) => {
      if (index % 2 === 1) {
        const sourceIndex = Number(part) - 1;
        const source = sources?.[sourceIndex];

        if (!source) {
          return (
            <span key={index} className="text-zinc-400">
              [Source {part}]
            </span>
          );
        }

        return (
          <button
            key={index}
            type="button"
            onClick={() => onSourceClick?.(source)}
            disabled={!onSourceClick}
            aria-label={`Open source ${part}: ${source.source_label}`}
            className="mx-0.5 inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 align-baseline text-[11px] font-semibold text-blue-700 transition-all duration-200 hover:border-blue-400 hover:bg-blue-100 hover:text-blue-800 disabled:cursor-default"
          >
            [Source {part}]
          </button>
        );
      }

      return part;
    });
  };

  const renderChildrenWithCitations = (children: React.ReactNode) =>
    Children.map(children, (child) =>
      typeof child === "string"
        ? renderTextWithCitations(child)
        : child
    );

  const components: Components = {
    h1: ({ children }) => (
      <h1 className="mb-4 mt-7 border-b border-zinc-100 pb-3 text-2xl font-bold tracking-tight text-zinc-950 first:mt-0">
        {children}
      </h1>
    ),

    h2: ({ children }) => (
      <h2 className="mb-3 mt-7 text-xl font-bold tracking-tight text-zinc-900 first:mt-0">
        {children}
      </h2>
    ),

    h3: ({ children }) => (
      <h3 className="mb-2 mt-5 text-base font-bold text-zinc-900">
        {children}
      </h3>
    ),

    h4: ({ children }) => (
      <h4 className="mb-2 mt-4 text-sm font-semibold text-zinc-900">
        {children}
      </h4>
    ),

    p: ({ children }) => (
      <p className="mb-4 text-[14px] leading-7 tracking-[0.01em] text-zinc-700 last:mb-0">
        {renderChildrenWithCitations(children)}
      </p>
    ),

    ul: ({ children }) => (
      <ul className="mb-5 ml-1 space-y-2.5 pl-5 text-[14px] leading-7 text-zinc-700 marker:text-zinc-400 [&_ul]:mt-2 [&_ul]:mb-1">
        {children}
      </ul>
    ),

    ol: ({ children }) => (
      <ol className="mb-5 ml-1 list-decimal space-y-2.5 pl-5 text-[14px] leading-7 text-zinc-700 marker:font-semibold marker:text-zinc-500 [&_ol]:mt-2 [&_ol]:mb-1">
        {children}
      </ol>
    ),

    li: ({ children }) => (
      <li className="pl-1">
        {renderChildrenWithCitations(children)}
      </li>
    ),

    strong: ({ children }) => (
      <strong className="font-semibold text-zinc-900">
        {children}
      </strong>
    ),

    em: ({ children }) => (
      <em className="text-zinc-700">
        {children}
      </em>
    ),

    blockquote: ({ children }) => (
      <blockquote className="my-5 rounded-r-lg border-l-[3px] border-zinc-400 bg-zinc-50 px-4 py-3 text-[14px] leading-7 text-zinc-600 [&_p]:mb-2 [&_p:last-child]:mb-0">
        {children}
      </blockquote>
    ),

    code: ({ children, className }) => {
      const isCodeBlock = Boolean(className?.includes("language-"));

      return (
        <code
          className={
            isCodeBlock
              ? "font-mono text-[12px] leading-6 text-zinc-100"
              : "rounded-md border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[12px] text-zinc-800"
          }
        >
          {children}
        </code>
      );
    },

    pre: ({ children }) => (
      <pre className="my-5 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4 shadow-sm">
        {children}
      </pre>
    ),

    table: ({ children }) => (
      <div className="my-5 overflow-x-auto rounded-xl border border-zinc-200">
        <table className="w-full border-collapse text-left text-[13px] leading-6">
          {children}
        </table>
      </div>
    ),

    thead: ({ children }) => (
      <thead className="bg-zinc-50">{children}</thead>
    ),

    th: ({ children }) => (
      <th className="border-b border-zinc-200 px-4 py-3 text-xs font-semibold text-zinc-800">
        {children}
      </th>
    ),

    td: ({ children }) => (
      <td className="border-b border-zinc-100 px-4 py-3 text-zinc-700 last:border-b-0">
        {children}
      </td>
    ),

    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-blue-700 underline decoration-blue-200 underline-offset-4 transition hover:text-blue-900 hover:decoration-blue-500"
      >
        {children}
      </a>
    ),

    hr: () => (
      <hr className="my-6 border-zinc-200" />
    ),

    del: ({ children }) => (
      <del className="text-zinc-400">{children}</del>
    ),
  };

  return (
    <div className="min-w-0 max-w-none wrap-break-words text-zinc-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
