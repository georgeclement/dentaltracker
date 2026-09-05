"use client";

import React, { useState, useEffect } from "react";
import { Award, CheckCircle2, AlertCircle, Sparkles, BookOpen, Layers, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

interface EPAMatrixProps {
  onOpenCreateEpa?: () => void;
  onEditEpa?: (epa: any) => void;
  onOpenCoachingPlan?: () => void;
  userRole?: "student" | "instructor";
  refreshTrigger?: number;
}

export function EPAMatrix({ onOpenCreateEpa, onEditEpa, onOpenCoachingPlan, userRole = "student", refreshTrigger = 0 }: EPAMatrixProps) {
  const [fetchedEpas, setFetchedEpas] = useState<any[]>([]);
  const [coachingPlans, setCoachingPlans] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [epasRes, plansRes] = await Promise.all([
          apiClient.getEPAs().catch(() => []),
          apiClient.getCoachingPlans().catch(() => [])
        ]);
        if (epasRes) setFetchedEpas(epasRes);
        if (plansRes) setCoachingPlans(plansRes);
      } catch (err) {
        console.warn("Failed to load competency data:", err);
      }
    }
    loadData();
  }, [refreshTrigger]);

  const displayDomains = Array.from(new Set(fetchedEpas.map((e: any) => e.domain || "General Competencies"))).map(domainName => ({
    domain: domainName,
    description: "Official CODA Entrustable Professional Activity competency standard.",
    codaStandard: fetchedEpas.find((e: any) => (e.domain || "General Competencies") === domainName)?.coda_standard || "CODA Standard 2-8",
    epas: fetchedEpas.filter((e: any) => (e.domain || "General Competencies") === domainName).map((item: any) => ({
      id: item.code || `EPA-${item.id}`,
      name: item.name || item.rubric_criteria,
      level: item.target_level || "4 (Proficient)",
      score: 4.2,
      status: "Cleared",
      rawItem: item
    }))
  }));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-card border border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
              CODA Dental Therapy Framework
            </Badge>
            <Badge variant="outline" className="text-xs">
              Live DB Records ({fetchedEpas.length} Active Rules)
            </Badge>
          </div>
          <h2 className="text-xl font-bold tracking-tight">Entrustable Professional Activities (EPAs)</h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
            Tracks student progression from <em>Novice</em> to <em>Expert</em> across Domains of Competency to ensure readiness for preceptorship.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {userRole !== "student" && (
            <>
              <button
                onClick={onOpenCoachingPlan}
                className="px-3 py-2 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 font-medium text-xs flex items-center gap-1.5 transition-all"
              >
                + Issue Coaching Plan
              </button>
              <button
                onClick={onOpenCreateEpa}
                className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-md shadow-purple-500/20 transition-all"
              >
                + Add New EPA Rule
              </button>
            </>
          )}
        </div>
      </div>

      {/* Active Remediation Coaching Plans Section */}
      {coachingPlans.length > 0 && (
        <Card className="glass-card border-amber-500/30 bg-amber-500/5">
          <CardHeader className="pb-3 border-b border-amber-500/20">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold text-amber-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Active Remediation & Coaching Plans ({coachingPlans.length})</span>
              </CardTitle>
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-[10px]">
                Remediation Active
              </Badge>
            </div>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Individualized education action plans issued by faculty mentors.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-3 space-y-2">
            {coachingPlans.map((plan: any, idx: number) => (
              <div key={idx} className="p-3 rounded-xl bg-background/60 border border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px] text-amber-400 border-amber-500/30">
                      {plan.plan_code || `CP-${plan.id}`}
                    </Badge>
                    <span className="font-semibold text-foreground">Target EPA: {plan.epa_code}</span>
                  </div>
                  <p className="text-muted-foreground text-[11px]">
                    <strong className="text-amber-300">Target Goal:</strong> {plan.target_action}
                  </p>
                  {plan.identified_gap && (
                    <p className="text-muted-foreground text-[11px]">
                      <strong className="text-foreground">Identified Gap:</strong> {plan.identified_gap}
                    </p>
                  )}
                </div>
                <Badge className="bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[10px] self-start sm:self-center shrink-0">
                  {plan.status || "Active"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Domain Cards */}
      {fetchedEpas.length === 0 ? (
        <Card className="glass-card border-border/60 p-8 text-center">
          <div className="space-y-3">
            <Layers className="w-10 h-10 text-purple-400 mx-auto" />
            <h3 className="text-base font-bold text-foreground">No EPA Rules in Database</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              No Entrustable Professional Activity rules currently exist in the database. Use "+ Add New EPA Rule" to define CODA accreditation standards.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {displayDomains.map((domain, dIdx) => (
            <Card key={dIdx} className="glass-card border-border/60">
              <CardHeader className="pb-3 border-b border-border/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                      <Layers className="w-4 h-4 text-purple-400" />
                      <span>{domain.domain}</span>
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground mt-1">
                      {domain.description}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-xs border-purple-300 dark:border-purple-500/30 text-purple-800 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/30 self-start sm:self-auto">
                    {domain.codaStandard}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="pt-4 space-y-3">
                {domain.epas.map((epa: any, eIdx: number) => (
                  <div
                    key={eIdx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-background/50 border border-border/40 hover:border-purple-500/30 transition-all gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-purple-700 dark:text-purple-400">{epa.id}</span>
                        <span className="font-medium text-xs text-foreground">{epa.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span>Dreyfus Target Level: <strong className="text-foreground">{epa.level}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {userRole !== "student" ? (
                        <>
                          <button
                            onClick={() => onEditEpa?.(epa.rawItem)}
                            className="px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-xs font-medium transition-all"
                          >
                            Edit Rule ✏️
                          </button>
                          <Badge className="bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 text-xs px-2.5 py-1">
                            Active Rule
                          </Badge>
                        </>
                      ) : epa.status === "Cleared" ? (
                        <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-xs gap-1 px-2.5 py-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Cleared
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-xs gap-1 px-2.5 py-1">
                          <AlertCircle className="w-3.5 h-3.5" /> In Progress
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
