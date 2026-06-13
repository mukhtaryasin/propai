"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AnalysesTable } from "@/components/property/analyses-table";
import { AnalysisWizardDialog } from "@/components/property/analysis-wizard-dialog";
import { MiniAnalysisReport } from "@/components/property/mini-analysis-report";
import {
  propertyToFormValues,
  type SavedAnalysis,
} from "@/lib/property/saved-analysis";
import { calculatePropertyAnalysis } from "@/lib/calculations/property";
import type { PropertyFormValues } from "@/lib/validations/schemas";
import { propertyReportSchema, type PropertyReportContent } from "@/lib/validations/schemas";
import { Button } from "@/components/ui/button";
import { Loader2, Plus } from "lucide-react";

function buildReportPayload(
  values: PropertyFormValues,
  results: ReturnType<typeof calculatePropertyAnalysis>,
  editingAnalysis?: SavedAnalysis | null
) {
  return {
    propertyTitle: values.title,
    suburb: values.suburb,
    state: values.state,
    purchasePrice: values.purchasePrice,
    depositAmount: values.depositAmount,
    interestRate: values.interestRate,
    loanTermYears: values.loanTermYears,
    weeklyRent: values.weeklyRent,
    grossYield: results.grossYield,
    netYield: results.netYield,
    monthlyCashFlow: results.monthlyCashFlow,
    annualCashFlow: results.annualCashFlow,
    monthlyRepayment: results.monthlyRepayment,
    notes: values.notes,
    latitude: values.latitude,
    longitude: values.longitude,
    address: values.address,
    bedrooms: values.bedrooms,
    bathrooms: values.bathrooms,
    carSpaces: values.carSpaces,
    propertyUrl: values.propertyUrl || undefined,
    councilRatesAnnual: values.councilRatesAnnual,
    strataAnnual: values.strataAnnual,
    ...(editingAnalysis
      ? {
          propertyId: editingAnalysis.property_id,
          analysisId: editingAnalysis.id,
        }
      : {}),
  };
}

export default function AnalyzerPage() {
  const router = useRouter();
  const supabase = createClient();

  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardMode, setWizardMode] = useState<"create" | "edit">("create");
  const [editingAnalysis, setEditingAnalysis] = useState<SavedAnalysis | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [reportContent, setReportContent] = useState<PropertyReportContent | null>(null);

  const loadAnalyses = useCallback(async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: rows, error } = await supabase
        .from("property_analyses")
        .select("*, properties(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const propertyIds = (rows ?? []).map((r) => r.property_id);
      const reportByProperty = new Map<string, string>();

      if (propertyIds.length > 0) {
        const { data: reports } = await supabase
          .from("ai_reports")
          .select("id, property_id, created_at")
          .eq("user_id", user.id)
          .in("property_id", propertyIds)
          .order("created_at", { ascending: false });

        for (const report of reports ?? []) {
          if (report.property_id && !reportByProperty.has(report.property_id)) {
            reportByProperty.set(report.property_id, report.id);
          }
        }
      }

      const mapped: SavedAnalysis[] = (rows ?? []).map((row) => ({
        ...row,
        properties: row.properties as SavedAnalysis["properties"],
        reportId: reportByProperty.get(row.property_id) ?? null,
      }));

      setAnalyses(mapped);
    } catch {
      setMessage("Failed to load analyses.");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadAnalyses();
  }, [loadAnalyses]);

  const selected = useMemo(
    () => analyses.find((a) => a.id === selectedId) ?? null,
    [analyses, selectedId]
  );

  useEffect(() => {
    async function loadReportContent() {
      if (!selected?.reportId) {
        setReportContent(null);
        return;
      }

      const { data } = await supabase
        .from("ai_reports")
        .select("content")
        .eq("id", selected.reportId)
        .maybeSingle();

      if (!data?.content) {
        setReportContent(null);
        return;
      }

      const parsed = propertyReportSchema.safeParse(data.content);
      setReportContent(parsed.success ? parsed.data : null);
    }

    void loadReportContent();
  }, [selected?.reportId, supabase]);

  function openCreateWizard() {
    setWizardMode("create");
    setEditingAnalysis(null);
    setWizardOpen(true);
    setMessage(null);
  }

  function openEditWizard(analysis: SavedAnalysis) {
    setWizardMode("edit");
    setEditingAnalysis(analysis);
    setWizardOpen(true);
    setMessage(null);
  }

  function viewFullReport(reportId: string) {
    router.push(`/reports/${reportId}?from=analyzer`);
  }

  async function selectAnalysisAfterSave(propertyId: string) {
    const { data: analysisRow } = await supabase
      .from("property_analyses")
      .select("id")
      .eq("property_id", propertyId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (analysisRow?.id) setSelectedId(analysisRow.id);
  }

  async function submitAnalysis(
    values: PropertyFormValues,
    results: ReturnType<typeof calculatePropertyAnalysis>
  ) {
    const res = await fetch("/api/ai/property-report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildReportPayload(values, results, editingAnalysis)),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Failed to save analysis");
    }

    const data = await res.json();
    await loadAnalyses();

    if (data.report?.property_id) {
      await selectAnalysisAfterSave(data.report.property_id as string);
    } else if (editingAnalysis?.id) {
      setSelectedId(editingAnalysis.id);
    }

    setMessage(
      wizardMode === "edit"
        ? "Analysis updated — mini report refreshed below."
        : "Analysis created — see mini report below."
    );
    router.refresh();
  }

  async function handleRerun(analysis: SavedAnalysis) {
    setBusyId(analysis.id);
    setMessage(null);
    try {
      const values = propertyToFormValues(analysis.properties);
      const results = calculatePropertyAnalysis({
        purchasePrice: values.purchasePrice,
        depositAmount: values.depositAmount,
        interestRate: values.interestRate,
        loanTermYears: values.loanTermYears,
        weeklyRent: values.weeklyRent,
        councilRatesAnnual: values.councilRatesAnnual,
        insuranceAnnual: values.insuranceAnnual,
        strataAnnual: values.strataAnnual,
        maintenanceAnnual: values.maintenanceAnnual,
      });

      const res = await fetch("/api/ai/property-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildReportPayload(values, results, analysis)),
      });

      if (!res.ok) throw new Error("Rerun failed");

      const data = await res.json();
      await loadAnalyses();

      if (data.report?.property_id) {
        await selectAnalysisAfterSave(data.report.property_id as string);
      } else {
        setSelectedId(analysis.id);
      }

      setMessage("Analysis rerun — mini report updated.");
      router.refresh();
    } catch {
      setMessage("Failed to rerun analysis.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(analysis: SavedAnalysis) {
    if (!confirm(`Delete analysis for "${analysis.properties.title}"?`)) return;

    setBusyId(analysis.id);
    setMessage(null);
    try {
      await supabase.from("ai_reports").delete().eq("property_id", analysis.property_id);
      await supabase.from("property_analyses").delete().eq("id", analysis.id);
      await supabase.from("properties").delete().eq("id", analysis.property_id);

      if (selectedId === analysis.id) setSelectedId(null);
      await loadAnalyses();
      setMessage("Analysis deleted.");
    } catch {
      setMessage("Failed to delete analysis.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Property Analyzer</h1>
          <p className="text-muted-foreground">
            Click a row for the mini report, or use the report icon for the full detailed report
          </p>
        </div>
        <Button onClick={openCreateWizard}>
          <Plus className="mr-2 h-4 w-4" />
          Create analysis
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading analyses…
        </div>
      ) : (
        <AnalysesTable
          analyses={analyses}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdate={openEditWizard}
          onRerun={handleRerun}
          onDelete={handleDelete}
          onViewReport={viewFullReport}
          busyId={busyId}
        />
      )}

      {selected && (
        <MiniAnalysisReport
          analysis={selected}
          reportContent={reportContent}
          onViewFullReport={viewFullReport}
        />
      )}

      {message && <p className="text-sm text-muted-foreground">{message}</p>}

      <AnalysisWizardDialog
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        mode={wizardMode}
        initialAnalysis={editingAnalysis}
        onSubmit={submitAnalysis}
      />
    </div>
  );
}
