"use client";

import React, { useState, useEffect } from "react";
import { Scale, CheckCircle2, AlertTriangle, HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

export function InterraterCard() {
  const [kappaScore, setKappaScore] = useState<number>(0.0);
  const [agreementLevel, setAgreementLevel] = useState<string>("No Evaluated Data");
  const [procedureReliability, setProcedureReliability] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    async function fetchKappaData() {
      try {
        const [stats, discrepancies] = await Promise.all([
          apiClient.getKappaStats().catch(() => null),
          apiClient.getDiscrepancies().catch(() => [])
        ]);

        if (isMounted && stats) {
          setKappaScore(stats.cohens_kappa ?? 0.0);
          setAgreementLevel(stats.agreement_level || "No Evaluated Data");
        }

        if (isMounted && discrepancies) {
          setProcedureReliability(discrepancies);
        }
      } catch (err) {
        console.warn("Failed to fetch Kappa stats from backend API:", err);
      }
    }
    fetchKappaData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Card className="glass-card border-border/60">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-2">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Scale className="w-4 h-4 text-cyan-400" />
              <span>Inter-rater Reliability Engine (Cohen's Kappa $\kappa$)</span>
            </CardTitle>
            <Badge variant="outline" className="text-[10px] border-cyan-300 dark:border-cyan-500/30 text-cyan-800 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/40">
              RFP Initial Release Mandate
            </Badge>
          </div>
          <CardDescription className="text-xs text-muted-foreground mt-1">
            Statistical measurement comparing student self-evaluations against faculty evaluations on identical encounters.
          </CardDescription>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-xs px-2.5 py-1 font-mono">
            Overall $\kappa = {kappaScore}$ ({agreementLevel})
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Procedure Breakdown Table - Driven Directly from Backend /calibration/discrepancies Endpoint */}
        <div className="overflow-x-auto rounded-xl border border-border/50 bg-background/50">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-muted-foreground uppercase tracking-wider font-semibold border-b border-border/50">
              <tr>
                <th className="px-4 py-2.5">Procedure & CDT Code</th>
                <th className="px-4 py-2.5">Total Evals</th>
                <th className="px-4 py-2.5">Exact Matches</th>
                <th className="px-4 py-2.5">Variance Rate</th>
                <th className="px-4 py-2.5">Reliability Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {procedureReliability.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground text-xs">
                    No paired evaluation procedures logged yet for inter-rater reliability analysis.
                  </td>
                </tr>
              ) : (
                procedureReliability.map((item, index) => (
                  <tr key={index} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{item.procedure}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.total_evals}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.exact_matches}</td>
                    <td className="px-4 py-3 font-mono text-foreground">{item.variance_rate}</td>
                    <td className="px-4 py-3">
                      {item.status === "Calibration Needed" ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded text-[11px] font-medium border border-amber-500/20">
                          <AlertTriangle className="w-3 h-3" /> {item.status}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-[11px] font-medium border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> {item.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Explainability note for RFP auditors */}
        <div className="p-3 rounded-lg bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800 text-xs text-cyan-900 dark:text-cyan-200 flex items-start gap-2">
          <HelpCircle className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">How Cohen's Kappa is calculated:</span> Computed dynamically via backend SQLAlchemy queries on <code>encounter_procedures.student_eval</code> and <code>encounter_procedures.instructor_eval</code>.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
