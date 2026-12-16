"use client";

import { useState } from "react";
import type { BlogSummary } from "@/lib/api/types";
import { InsightCard } from "@/components/website/insights/InsightCard/InsightCard";
import styles from "./InsightsList.module.css";

type Props = { initialPosts: BlogSummary[]; initialTotalPages: number; pageSize: number };

// Published articles only: the endpoint is the public blog API, which never returns drafts or archived posts.
// Later pages load on request, so the browser never holds more than the pages the visitor asked for.
export function InsightsLoadMore({ initialPosts, initialTotalPages, pageSize }: Props) {
  const [posts, setPosts] = useState(initialPosts);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function loadMore() {
    setStatus("loading");
    try {
      const res = await fetch(`/api/blogs?page=${page + 1}&limit=${pageSize}`, { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const body = (await res.json()) as { data: BlogSummary[]; pagination?: { totalPages: number } };
      setPosts((current) => {
        const seen = new Set(current.map((post) => post.id));
        return [...current, ...body.data.filter((post) => !seen.has(post.id))];
      });
      setPage((p) => p + 1);
      setTotalPages(body.pagination?.totalPages ?? totalPages);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <ul className={styles.grid}>
        {posts.map((post) => (
          <li key={post.id}>
            <InsightCard post={post} variant="overlay" />
          </li>
        ))}
      </ul>
      {page < totalPages ? (
        <div className={styles.more}>
          <button type="button" className={styles.moreButton} onClick={loadMore} disabled={status === "loading"}>
            {status === "loading" ? "Loading…" : "Load more"}
          </button>
          {status === "error" ? (
            <p role="alert" className={styles.moreError}>
              Could not load more articles. Try again.
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
