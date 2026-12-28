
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
  const components: Components = {
    h1: ({ children }) => (
      <h1 className="mb-4 mt-6 text-xl font-bold text-zinc-900">
        {children}
      </h1>
    ),

    h2: ({ children }) => (
      <h2 className="mb-3 mt-5 text-lg font-semibold text-zinc-900">
        {children}
      </h2>
    ),

    h3: ({ children }) => (
      <h3 className="mb-2 mt-4 text-base font-semibold text-zinc-900">
        {children}
      </h3>
    ),

    p: ({ children }) => (
      <p className="mb-3 text-sm leading-7 text-zinc-700">
        {children}
      </p>
    ),

    ul: ({ children }) => (
      <ul className="mb-4 ml-5 list-disc space-y-2 text-sm text-zinc-700">
        {children}
      </ul>
    ),

    ol: ({ children }) => (
      <ol className="mb-4 ml-5 list-decimal space-y-2 text-sm text-zinc-700">
        {children}
      </ol>
    ),

    li: ({ children }) => (
      <li className="pl-1 leading-7">{children}</li>
    ),

    strong: ({ children }) => (
      <strong className="font-semibold text-zinc-900">
        {children}
      </strong>
    ),

    blockquote: ({ children }) => (
      <blockquote className="my-4 border-l-4 border-zinc-300 bg-zinc-50 py-2 pl-4 text-sm text-zinc-600">
        {children}
      </blockquote>
    ),

    code: ({ children, className }) => (
      <code
        className={`${className ?? ""} rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-800`}
      >
        {children}
      </code>
    ),

    pre: ({ children }) => (
      <pre className="my-4 overflow-x-auto rounded-xl bg-zinc-950 p-4 text-xs leading-6 text-zinc-100">
        {children}
      </pre>
    ),

    table: ({ children }) => (
      <div className="my-4 overflow-x-auto rounded-lg border border-zinc-200">
        <table className="w-full border-collapse text-left text-sm">
          {children}
        </table>
      </div>
    ),

    th: ({ children }) => (
      <th className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 font-semibold text-zinc-800">
        {children}
      </th>
    ),

    td: ({ children }) => (
      <td className="border-b border-zinc-100 px-3 py-2 text-zinc-700">
        {children}
      </td>
    ),

    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
      >
        {children}
      </a>
    ),
  };

  const renderTextWithCitations = (text: string) => {
    const citationRegex = /\[Source\s+(\d+)\]/gi;

    const parts = text.split(citationRegex);

    return parts.map((part, index) => {
      if (index % 2 === 1) {
        const sourceIndex = Number(part) - 1;
        const source = sources?.[sourceIndex];

        if (!source) {
          return (
            <span key={index} className="text-zinc-500">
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
            className="mx-0.5 inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-100 disabled:cursor-default"
          >
            [Source {part}]
          </button>
        );
      }

      return part;
    });
  };

  const citationComponents: Components = {
    ...components,

    p: ({ children }) => (
      <p className="mb-3 text-sm leading-7 text-zinc-700">
        {Children.map(children, (child) => {
          if (typeof child === "string") {
            return renderTextWithCitations(child);
          }

          return child;
        })}
      </p>
    ),

    li: ({ children }) => (
      <li className="pl-1 leading-7">
        {Children.map(children, (child) => {
          if (typeof child === "string") {
            return renderTextWithCitations(child);
          }

          return child;
        })}
      </li>
    ),
  };

  return (
    <div className="max-w-none wrap-break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={citationComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
