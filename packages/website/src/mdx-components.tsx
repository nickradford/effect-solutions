import { AsteriskIcon, PencilIcon } from "@phosphor-icons/react/dist/ssr";
import type { MDXComponents } from "mdx/types";
import {
  Children,
  type HTMLAttributes,
  isValidElement,
  type ReactNode,
} from "react";
import { codeToHtml } from "shiki";
import { CodeCopyButton } from "@/components/mdx/CodeCopyButton";
import { DocTopicsList } from "@/components/mdx/DocTopicsList";
import { DraftNote } from "@/components/mdx/DraftNote";
import { FootnoteDefinitions } from "@/components/mdx/FootnoteDefinitions";
import { FootnoteReference } from "@/components/mdx/FootnoteReference";
import { LLMInstructionsButton } from "@/components/mdx/LLMInstructionsButton";
import { MarginAside } from "@/components/mdx/MarginAside";
import { MDXLink } from "@/components/mdx/MDXLink";
import { TerminalDemo } from "@/components/mdx/Terminal";
import { cn } from "@/lib/cn";
import { transformerAnnotations } from "@/lib/shiki-transformer-annotations";

type FootnoteRefElementProps = {
  id?: string;
  href?: string;
  "aria-describedby"?: string;
  children?: ReactNode;
  "data-footnote-ref"?: string | number | boolean;
};

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/--+/g, "-");

const headingIdFromChildren = (
  id: unknown,
  children: ReactNode,
): string | undefined => {
  if (typeof id === "string" && id.length > 0) return id;

  const text = Children.toArray(children)
    .map((child) => {
      if (typeof child === "string") return child;
      if (isValidElement<{ children?: ReactNode }>(child)) {
        const childChildren = child.props.children;
        if (typeof childChildren === "string") return childChildren;
      }
      return "";
    })
    .join(" ")
    .trim();

  return text ? slugify(text) : undefined;
};

async function CodeBlock({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  if (!className?.startsWith("language-")) {
    return (
      <span className="font-mono bg-stone-200 px-1 text-stone-800 dark:bg-neutral-800 dark:text-foreground/80">
        {children}
      </span>
    );
  }

  const language = className.replace("language-", "");
  const trimmed = children.trim();

  try {
    const html = await codeToHtml(trimmed, {
      lang: language,
      themes: {
        light: "github-light-default",
        dark: "github-dark-default",
      },
      defaultColor: "light",
      transformers: [transformerAnnotations()],
    });
    const sanitizedHtml = html
      .replace(/background-color:[^;"]*;?/gi, "")
      .replace(/\s*tabindex="[^"]*"/gi, "");

    return (
      <div className="not-prose group relative my-6 border border-stone-200 bg-stone-100 dark:border-neutral-800 dark:bg-neutral-950">
        <CodeCopyButton value={trimmed} />
        <div
          className="overflow-x-auto"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized via Shiki and inline styles stripped
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
      </div>
    );
  } catch {
    return (
      <div className="not-prose group relative my-6 border border-stone-200 bg-stone-100 dark:border-neutral-800 dark:bg-neutral-950">
        <CodeCopyButton value={trimmed} />
        <pre className="overflow-x-auto p-6 font-mono text-stone-800 dark:text-foreground">
          <code>{trimmed}</code>
        </pre>
      </div>
    );
  }
}

export function useMDXComponents(
  components: MDXComponents & { instructions?: string },
): MDXComponents {
  const { instructions, ...restComponents } = components;

  return {
    h1: ({ children, className, ...props }) => (
      <h1
        className={cn(
          "text-3xl font-semibold uppercase tracking-[0.3em] text-stone-700 first:mt-0 mx-6 dark:text-neutral-400",
          className,
        )}
        {...props}
      >
        {children}
      </h1>
    ),
    h2: ({ children, className, id, ...props }) => {
      const headingId = headingIdFromChildren(id, children);

      // Extract text to check for "Worked Example:" prefix
      const text = Children.toArray(children)
        .map((child) => {
          if (typeof child === "string") return child;
          if (isValidElement<{ children?: ReactNode }>(child)) {
            const c = child.props.children;
            if (typeof c === "string") return c;
          }
          return "";
        })
        .join("")
        .trim();

      const WORKED_EXAMPLE_PREFIX = "Worked Example:";
      const isWorkedExample = text.startsWith(WORKED_EXAMPLE_PREFIX);
      const displayTitle = isWorkedExample
        ? text.slice(WORKED_EXAMPLE_PREFIX.length).trim()
        : null;

      return (
        <h2
          id={headingId}
          className={cn(
            "text-xl font-semibold leading-snug text-stone-900 tracking-wide flex flex-col gap-6 scroll-mt-[128px] dark:text-neutral-100",
            className,
          )}
          {...props}
        >
          <span
            className="w-full h-6 border-y border-stone-200 block [--stripe-color:rgba(0,0,0,0.1)] dark:border-neutral-800 dark:[--stripe-color:rgb(38,38,38)]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, transparent, transparent 8px, var(--stripe-color) 8px, var(--stripe-color) 9px)",
            }}
          />
          <a
            className="group/anchor flex items-center gap-3 px-6 text-inherit no-underline hover:opacity-90 cursor-default"
            href={headingId ? `#${headingId}` : undefined}
            aria-label={headingId ? `Link to section ${headingId}` : undefined}
          >
            {isWorkedExample ? (
              <div className="flex flex-col gap-1">
                <span className="flex items-center gap-2 text-sm text-stone-500 uppercase tracking-wider dark:text-neutral-500">
                  <PencilIcon size={16} weight="fill" />
                  Example
                </span>
                <span>{displayTitle}</span>
              </div>
            ) : (
              <>
                <AsteriskIcon
                  size={18}
                  weight="bold"
                  className="shrink-0 text-stone-500 dark:text-neutral-500"
                />
                <span className="underline-offset-4 decoration-stone-400 dark:decoration-neutral-700">
                  {children}
                </span>
              </>
            )}
          </a>
        </h2>
      );
    },
    h3: ({ children, className, id, ...props }) => (
      <h3
        id={headingIdFromChildren(id, children)}
        className={cn(
          "text-lg font-semibold leading-snug text-stone-900 mx-6 dark:text-neutral-200",
          className,
        )}
        {...props}
      >
        {children}
      </h3>
    ),
    p: ({ children, className, ...props }) => (
      <p
        className={cn(
          "text-[1.05rem] leading-relaxed text-stone-700 mx-6 dark:text-neutral-300",
          className,
        )}
        {...props}
      >
        {children}
      </p>
    ),
    ul: ({ children, className, ...props }) => (
      <ul
        className={cn(
          "space-y-2 text-[1.05rem] text-stone-700 mx-6 list-[square] list-inside marker:text-stone-400 dark:text-neutral-300 dark:marker:text-neutral-600",
          className,
        )}
        {...props}
      >
        {children}
      </ul>
    ),
    ol: ({ children, className, ...props }) => (
      <ol
        className={cn(
          "space-y-3 text-[1.05rem] text-stone-700 mx-6 list-decimal list-inside dark:text-neutral-300",
          className,
        )}
        {...props}
      >
        {children}
      </ol>
    ),
    li: ({ children, className, ...props }) => (
      <li className={cn("pl-2 text-stone-700 dark:text-neutral-300", className)} {...props}>
        {children}
      </li>
    ),
    a: MDXLink,
    MarginAside,
    DraftNote,
    DocTopicsList,
    TerminalDemo,
    LLMInstructionsButton: instructions
      ? () => <LLMInstructionsButton instructions={instructions} />
      : LLMInstructionsButton,
    code: CodeBlock,
    pre: ({ children }) => (
      <div className="not-prose text-red-500">{children}</div>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mx-6 mb-6 border border-stone-200 rounded-none py-5 text-[1.05rem] text-stone-800 bg-stone-100 dark:border-neutral-700/70 dark:text-neutral-200 dark:bg-neutral-900/50">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="border-t border-stone-200 my-6 dark:border-neutral-800" />,
    sup: ({ children }: { children: ReactNode }) => {
      const childArray = Children.toArray(children);
      if (childArray.length === 1) {
        const child = childArray[0];
        if (
          isValidElement<FootnoteRefElementProps>(child) &&
          child.props["data-footnote-ref"]
        ) {
          const anchorId =
            typeof child.props.id === "string" ? child.props.id : undefined;
          const href =
            typeof child.props.href === "string" ? child.props.href : "";
          const ariaDescribedBy =
            typeof child.props["aria-describedby"] === "string"
              ? child.props["aria-describedby"]
              : undefined;

          const deriveId = (raw?: string) => {
            if (!raw) return undefined;
            const normalized = raw
              .replace(/^#/, "")
              .replace(/^user-content-/, "");
            const match =
              normalized.match(/^fnref[:-]?(.+)$/i) ??
              normalized.match(/^fn[:-]?(.+)$/i);
            return match?.[1];
          };

          const footnoteId = deriveId(anchorId) ?? deriveId(href) ?? undefined;

          if (footnoteId) {
            return (
              <FootnoteReference
                footnoteId={footnoteId}
                {...(anchorId !== undefined ? { anchorId } : {})}
                href={href || `#fn-${footnoteId}`}
                {...(ariaDescribedBy !== undefined ? { ariaDescribedBy } : {})}
              >
                {child.props.children}
              </FootnoteReference>
            );
          }
        }
      }
      return <sup>{children}</sup>;
    },
    section: (
      props: HTMLAttributes<HTMLElement> & {
        "data-footnotes"?: boolean;
        children: ReactNode;
      },
    ) => {
      if (props["data-footnotes"] !== undefined) {
        return <FootnoteDefinitions {...props} />;
      }
      return <section {...props} />;
    },
    aside: ({ children, ...props }) => (
      <MarginAside {...props}>{children}</MarginAside>
    ),
    table: ({ children, className, ...props }) => (
      <div className="my-6 border-y border-stone-200 overflow-x-auto dark:border-neutral-800">
        <table
          className={cn("w-full text-[1.05rem] text-stone-700 dark:text-neutral-300", className)}
          {...props}
        >
          {children}
        </table>
      </div>
    ),
    thead: ({ children, ...props }) => (
      <thead
        className="border-b border-stone-200 bg-stone-100 text-stone-900 dark:border-neutral-800 dark:bg-neutral-900/30 dark:text-neutral-100"
        {...props}
      >
        {children}
      </thead>
    ),
    tbody: ({ children, ...props }) => <tbody {...props}>{children}</tbody>,
    tr: ({ children, ...props }) => (
      <tr className="border-b border-stone-200 last:border-b-0 dark:border-neutral-800" {...props}>
        {children}
      </tr>
    ),
    th: ({ children, className, ...props }) => (
      <th
        className={cn(
          "px-6 py-3 text-left font-semibold text-stone-900 border-r border-stone-200 last:border-r-0 dark:text-neutral-100 dark:border-neutral-800",
          className,
        )}
        {...props}
      >
        {children}
      </th>
    ),
    td: ({ children, className, ...props }) => (
      <td
        className={cn(
          "px-6 py-3 border-r border-stone-200 last:border-r-0 dark:border-neutral-800",
          className,
        )}
        {...props}
      >
        {children}
      </td>
    ),

    ...restComponents,
  };
}
