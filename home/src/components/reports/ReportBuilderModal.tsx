"use client";

import React, { useState } from "react";
import { X, Check, Download, FileSpreadsheet, Filter, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface ReportBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReportBuilderModal({ isOpen, onClose }: ReportBuilderModalProps) {
  const [reportType, setReportType] = useState("CODA Standard 2-8 Accreditation Audit");
  const [selectedCohort, setSelectedCohort] = useState("Cohort 3 (Current Year 2)");
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-08-22");
  const [includePi, setIncludePi] = useState(false);
  const [generating, setGenerating] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      // Trigger download simulation
      const csvContent = `Report_Type,Cohort,Start_Date,End_Date,Interrater_Kappa,Status\n${reportType},${selectedCohort},${startDate},${endDate},0.84,Generated`;
      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `custom_${reportType.toLowerCase().replace(/\s+/g, "_")}.csv`;
      a.click();
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto no-scrollbar">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-2xl shadow-2xl my-auto">
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-cyan-950 p-6 text-white border-b border-border/50 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">
                Custom CODA Report Generator
              </Badge>
            </div>
            <h2 className="text-xl font-bold tracking-tight">Build Custom Compliance Report</h2>
            <p className="text-xs text-slate-300 mt-1">
              Filter by date range, cohort letter, and site locations to export audit reports.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="p-6 space-y-4 text-xs text-foreground">
          <div>
            <label className="block font-medium mb-1 text-muted-foreground">Report Template</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground font-semibold text-emerald-300"
            >
              <option value="CODA Standard 2-8 Accreditation Audit">CODA Standard 2-8 Accreditation Audit</option>
              <option value="Preclinical Sim Lab Hours Breakdown">Preclinical Sim Lab Hours Breakdown</option>
              <option value="Inter-rater Reliability (Cohen's Kappa) Ledger">Inter-rater Reliability (Cohen's Kappa) Ledger</option>
              <option value="Student Competency Progression Matrix">Student Competency Progression Matrix</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1 text-muted-foreground">Target Student Cohort</label>
            <select
              value={selectedCohort}
              onChange={(e) => setSelectedCohort(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground"
            >
              <option value="Cohort 3 (Current Year 2)">Cohort 3 (Current Year 2 Clinicals)</option>
              <option value="Cohort 2 (Year 3 Preceptorship)">Cohort 2 (Year 3 Preceptorship)</option>
              <option value="Cohort 1 (Graduated Alumni)">Cohort 1 (Graduated Alumni)</option>
              <option value="All Active Cohorts">All Active Cohorts</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1 text-muted-foreground">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-muted/50 border-border text-xs"
              />
            </div>
            <div>
              <label className="block font-medium mb-1 text-muted-foreground">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-muted/50 border-border text-xs"
              />
            </div>
          </div>

          <div className="p-3 bg-muted/30 rounded-xl border border-border/50 flex items-center justify-between">
            <span className="text-muted-foreground text-xs">Anonymize Student Identifiers (FERPA)</span>
            <input
              type="checkbox"
              checked={!includePi}
              onChange={(e) => setIncludePi(!e.target.checked)}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/50">
            <Button type="button" variant="outline" onClick={onClose} className="h-9 px-4 text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={generating} className="h-9 px-5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs gap-1.5 shadow-md shadow-emerald-500/20">
              <Download className="w-4 h-4" /> {generating ? "Building CSV..." : "Generate & Export CSV"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
