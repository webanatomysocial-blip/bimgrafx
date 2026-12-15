"use client";

import { useState } from "react";
import { Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActivity } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { EmptyState, ErrorState, ListPagination, LoadingRows, PageHeader } from "./common";

/** Prefixes match the action names the API writes (for example "blog.published"). */
const AREA_LABELS = {
  all: "All activity",
  blog: "Blogs",
  project: "Portfolio",
  media: "Media",
  taxonomy: "Categories, tags and services",
  user: "Users",
  settings: "Settings",
  auth: "Sign-in",
};

export function ActivityPage() {
  const [area, setArea] = useState<keyof typeof AREA_LABELS>("all");
  const [page, setPage] = useState(1);
  const list = useActivity({ page, limit: 25, action: area === "all" ? undefined : area });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Activity" description="A record of changes made in the admin, newest first." />
      <Select value={area} onValueChange={(v) => { setArea((v ?? "all") as typeof area); setPage(1); }} items={AREA_LABELS}>
        <SelectTrigger aria-label="Filter activity" className="w-full sm:w-64">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(AREA_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.isPending ? (
        <LoadingRows />
      ) : (list.data?.data ?? []).length === 0 ? (
        <EmptyState icon={Activity} title="No activity yet" />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">When</TableHead>
                    <TableHead>Who</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead className="hidden md:table-cell">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(list.data?.data ?? []).map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(entry.createdAt, true)}</TableCell>
                      <TableCell>{entry.userName ?? "System"}</TableCell>
                      <TableCell className="font-mono text-xs">{entry.action}</TableCell>
                      <TableCell className="hidden md:table-cell">{entry.summary ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
      <ListPagination pagination={list.data?.pagination} onPageChange={setPage} />
    </div>
  );
}
