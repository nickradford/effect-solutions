"use client";

import { cn } from "@/lib/cn";

interface ContextEntry {
  key: string;
  service: string;
  description?: string;
}

interface ContextMapCompactProps {
  entries: ContextEntry[];
  title?: string;
  className?: string;
}

export function ContextMapCompact({
  entries,
  title = "Context",
  className,
}: ContextMapCompactProps) {
  return (
    <div
      className={cn(
        "not-prose my-8 overflow-hidden border border-stone-200 bg-white/90 dark:border-neutral-800 dark:bg-neutral-950",
        className,
      )}
    >
      <div className="border-b border-stone-200 bg-stone-100 px-4 py-2.5 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium text-stone-700 dark:text-neutral-300">
            {title}
          </span>
          <span className="text-xs text-stone-500 font-mono dark:text-neutral-600">
            {entries.length === 0 ? "empty" : `${entries.length} services`}
          </span>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="p-6 text-center">
          <div className="text-xs text-stone-500 font-mono dark:text-neutral-600">
            Context.empty()
          </div>
        </div>
      ) : (
        <div className="divide-y divide-stone-200 dark:divide-neutral-800">
          {entries.map((entry) => (
            <div
              key={entry.key}
              className="px-4 py-2.5 hover:bg-stone-100 dark:hover:bg-neutral-900/50"
            >
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-xs font-mono text-blue-500 dark:text-blue-400">
                  {entry.key}
                </span>
                <span className="text-stone-500 dark:text-neutral-600">→</span>
                <span className="text-xs font-mono text-green-600 dark:text-green-400">
                  {entry.service}
                </span>
              </div>
              {entry.description && (
                <div className="text-xs text-stone-600 pl-0 dark:text-neutral-500">
                  {entry.description}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
