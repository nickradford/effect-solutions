import Link from "next/link";
import { getAllDocs } from "@/lib/mdx";
import { DraftNote } from "./DraftNote";

export function DocTopicsList() {
  const allDocs = getAllDocs();
  const publishedDocs = allDocs.filter((doc) => !doc.draft);
  const draftDocs = allDocs.filter((doc) => doc.draft);

  return (
    <>
      {publishedDocs.map((doc) => (
        <div key={doc.slug} className="mx-6">
          <h3 className="text-lg font-semibold leading-snug text-stone-900 mb-2 dark:text-neutral-200">
            <Link
              href={`/${doc.slug}`}
              className="hover:text-stone-700 transition-colors dark:hover:text-neutral-100"
            >
              {doc.title}
            </Link>
          </h3>
          {doc.description && (
            <p className="text-[1.05rem] leading-relaxed text-stone-700 mb-6 dark:text-neutral-300">
              {doc.description}
            </p>
          )}
        </div>
      ))}
      {draftDocs.length > 0 && (
        <DraftNote>
          {draftDocs.map((doc) => (
            <div key={doc.slug} className="mx-6">
              <h3 className="text-lg font-semibold leading-snug text-stone-900 mb-2 dark:text-neutral-200">
                <Link
                  href={`/${doc.slug}`}
                  className="hover:text-stone-700 transition-colors dark:hover:text-neutral-100"
                >
                  {doc.title}
                </Link>
              </h3>
              {doc.description && (
                <p className="text-[1.05rem] leading-relaxed text-stone-700 mb-6 dark:text-neutral-300">
                  {doc.description}
                </p>
              )}
            </div>
          ))}
        </DraftNote>
      )}
    </>
  );
}
