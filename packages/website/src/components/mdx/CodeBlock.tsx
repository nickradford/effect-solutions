"use client";

import { useEffect, useMemo, useState } from "react";
import { codeToHtml } from "shiki";
import { transformerAnnotations } from "@/lib/shiki-transformer-annotations";
import { CodeCopyButton } from "./CodeCopyButton";

interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
}

export function CodeBlock({
  code,
  language = "typescript",
  className,
}: CodeBlockProps) {
  const [html, setHtml] = useState<string>("");
  const normalizedCode = useMemo(() => code.trim(), [code]);

  useEffect(() => {
    async function highlight() {
      const result = await codeToHtml(normalizedCode, {
        lang: language,
        themes: {
          light: "github-light-default",
          dark: "github-dark-default",
        },
        defaultColor: "light",
        transformers: [transformerAnnotations()],
      });
      const sanitizedHtml = result
        .replace(/background-color:[^;"]*;?/gi, "")
        .replace(/\s*tabindex="[^"]*"/gi, "");
      setHtml(sanitizedHtml);
    }
    highlight();
  }, [language, normalizedCode]);

  if (!html) {
    return (
      <div
        className={`group relative not-prose my-6 border border-stone-200 bg-stone-100 dark:border-neutral-800 dark:bg-neutral-950 ${className || ""}`}
      >
        <CodeCopyButton value={normalizedCode} />
        <pre className="overflow-x-auto px-6 py-4 text-sm text-stone-800 dark:text-foreground/90">
          <code>{normalizedCode}</code>
        </pre>
      </div>
    );
  }

  return (
    <div
      className={`group relative not-prose my-6 border border-stone-200 bg-stone-100 dark:border-neutral-800 dark:bg-neutral-950 ${className || ""}`}
    >
      <CodeCopyButton value={normalizedCode} />
      <div
        className="overflow-x-auto"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized via Shiki and stripped styles
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
