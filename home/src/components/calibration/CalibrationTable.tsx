import React, { useState, useEffect } from "react";
import { Sliders, AlertTriangle, CheckCircle2, Search, Filter, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/api-client";

export function CalibrationTable() {
  const [liveEvaluations, setLiveEvaluations] = useState<any[]>([]);
  const [filterQuery, setFilterQuery] = useState("");

  useEffect(() => {
    async function loadCalibrationData() {
      try {
        const res = await apiClient.getEncounters();
        if (res) {
          const mapped = res.map((e: any) => {
            const match = e.student_rating === e.instructor_rating;
            return {
              studentId: `Student-${100 + (e.student_id || e.id)} (Cohort 3)`,
              procedure: e.cdt_code || "D2140 - Amalgam Restorative",
              site: e.site || "Swinomish Dental Clinic",
              date: e.date || "2026-08-21",
              studentEval: e.student_rating || "4 (Proficient)",
              instructorEval: e.instructor_rating || "Pending Review",
              status: match ? "Calibrated Match" : (e.instructor_rating === "Pending Review" ? "Pending Calibration" : "Discrepancy Detected")
            };
          });
          setLiveEvaluations(mapped);
        }
      } catch (err) {
        console.warn("Failed to load live calibration records:", err);
      }
    }
    loadCalibrationData();
  }, []);

  const filteredEvaluations = liveEvaluations.filter(row =>
    row.procedure.toLowerCase().includes(filterQuery.toLowerCase()) ||
    row.studentId.toLowerCase().includes(filterQuery.toLowerCase()) ||
    row.site.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <Card className="glass-card border-border/60">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Faculty Calibration & Rating Variance Matrix</span>
            </CardTitle>
            <Badge variant="outline" className="text-xs border-cyan-300 dark:border-cyan-500/30 text-cyan-800 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/40">
              Inter-rater Engine
            </Badge>
          </div>
          <CardDescription className="text-xs text-muted-foreground mt-1">
            Detect rating discrepancies between student self-assessments and faculty evaluations for continuous calibration.
          </CardDescription>
        </div>

        <div className="flex items-center gap-2">
          <Input
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter by student or procedure..."
            className="w-48 sm:w-64 bg-background/50 border-border text-xs h-9"
          />
        </div>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto rounded-xl border border-border/50 bg-background/40">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-muted-foreground uppercase tracking-wider font-semibold border-b border-border/50">
              <tr>
                <th className="px-4 py-2.5">Student Anonymized ID</th>
                <th className="px-4 py-2.5">Procedure & CDT Code</th>
                <th className="px-4 py-2.5">Site / Lab</th>
                <th className="px-4 py-2.5">Student Rating</th>
                <th className="px-4 py-2.5">Faculty Rating</th>
                <th className="px-4 py-2.5">Calibration Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filteredEvaluations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-xs">
                    No clinical encounters available for calibration rating variance analysis.
                  </td>
                </tr>
              ) : (
                filteredEvaluations.map((row, idx) => (
                  <tr key={idx} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-medium text-foreground">{row.studentId}</td>
                    <td className="px-4 py-3 font-medium text-indigo-700 dark:text-indigo-300">{row.procedure}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.site}</td>
                    <td className="px-4 py-3 text-indigo-700 dark:text-indigo-300 font-semibold">{row.studentEval}</td>
                    <td className="px-4 py-3 text-cyan-700 dark:text-cyan-400 font-semibold">{row.instructorEval}</td>
                    <td className="px-4 py-3">
                      {row.status === "Calibrated Match" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-[11px] font-medium border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Match
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded text-[11px] font-medium border border-amber-500/20">
                          <AlertTriangle className="w-3 h-3" /> {row.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
