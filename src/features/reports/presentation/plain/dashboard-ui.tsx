"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { AppLoader } from "@/presentation/components/loader";
import { cn } from "@/lib/utils";
import {
  ReportExportButtons,
  ReportPartsProvider,
  ReportSectionTitle,
  useReportFact,
  useReportParts,
} from "../report-export";

export function SummaryCard({ label, value }: { label: string; value: string }) {
  useReportFact(label, value);
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

export function Subsection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-muted">{title}</h4>
      <ReportSectionTitle value={title}>{children}</ReportSectionTitle>
    </div>
  );
}

export function ReportPanel({
  title,
  description,
  isLoading,
  isFetching,
  error,
  onRetry,
  children,
}: {
  title: string;
  description?: string;
  isLoading: boolean;
  isFetching?: boolean;
  error: unknown;
  onRetry: () => void;
  children: React.ReactNode;
}) {
  const showSoftFetch = Boolean(isFetching && !isLoading);
  const parts = useReportParts();

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h3 className="section-label">{title}</h3>
          {description ? <p className="text-sm text-muted">{description}</p> : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
          <ReportExportButtons title={title} parts={parts} disabled={isLoading || Boolean(error)} />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ml-auto sm:ml-0"
            onClick={onRetry}
            disabled={isFetching}
          >
            <RefreshCw className={cn("h-4 w-4", showSoftFetch && "animate-spin")} />
          </Button>
        </div>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <AppLoader fullScreen={false} size="sm" showName={false} />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <p className="text-destructive">Failed to load {title.toLowerCase()}.</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : (
        <div className={cn("space-y-6", showSoftFetch && "opacity-70 transition-opacity")}>
          <ReportPartsProvider value={parts}>{children}</ReportPartsProvider>
        </div>
      )}
    </section>
  );
}
