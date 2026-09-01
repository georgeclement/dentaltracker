"use client";

import React, { useState } from "react";
import { X, Check, Save, Stethoscope, Clock, ShieldCheck, UserCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

interface EncounterFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess?: () => void;
  userRole: "student" | "instructor";
}

export function EncounterFormModal({ isOpen, onClose, onSubmitSuccess, userRole }: EncounterFormModalProps) {
  const [site, setSite] = useState("Swinomish Dental Clinic");
  const [encounterType, setEncounterType] = useState("Live Patient");
  const [cdtCode, setCdtCode] = useState("D2140 - Amalgam 1 Surface");
  const [patientType, setPatientType] = useState("Adult");
  const [asaClass, setAsaClass] = useState("ASA II");
  const [durationMins, setDurationMins] = useState("45");
  const [studentScore, setStudentScore] = useState("4"); // Dreyfus scale 1-5
  const [instructorScore, setInstructorScore] = useState("4");
  const [reflection, setReflection] = useState("Patient was comfortable. Prepped cavity margin cleanly under rubber dam isolation.");
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || isSaved) return;
    setLoading(true);
    setError("");

    try {
      await apiClient.createEncounter({
        date: new Date().toISOString().split("T")[0],
        site,
        cdt_code: cdtCode,
        encounter_type: encounterType === "Typodont" ? "Typodont (Sim Lab)" : "Live Patient",
        duration_mins: parseInt(durationMins) || 45,
        asa_classification: asaClass,
        student_rating: `${studentScore} (Proficient)`,
        reflection
      });
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        if (onSubmitSuccess) onSubmitSuccess();
        onClose();
      }, 500);
    } catch (err: any) {
      setError(err.message || "Failed to create encounter on backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto no-scrollbar">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-2xl shadow-2xl my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 p-6 text-white border-b border-border/50 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-xs">
                Log New Encounter
              </Badge>
              <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
                dEF & Preclinical Form
              </Badge>
            </div>
            <h2 className="text-xl font-bold tracking-tight">Clinical Encounter & Evaluation Entry</h2>
            <p className="text-xs text-slate-300 mt-1">
              Document student clinical experiences and preclinical simulation lab procedures.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="p-6 space-y-5 text-xs text-foreground">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Encounter Context */}
          <div className="space-y-3">
            <h3 className="font-semibold text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4" /> 1. Encounter Metadata & Location
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1 text-muted-foreground">Clinical Site / Lab</label>
                <select
                  value={site}
                  onChange={(e) => setSite(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="Swinomish Dental Clinic">Swinomish Dental Clinic</option>
                  <option value="SVC Simulation Laboratory">SVC Simulation Laboratory</option>
                  <option value="Preceptorship Site A - Mount Vernon">Preceptorship Site A - Mount Vernon</option>
                  <option value="Community Rotation - Anacortes">Community Rotation - Anacortes</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1 text-muted-foreground">Encounter / Procedure Type</label>
                <select
                  value={encounterType}
                  onChange={(e) => setEncounterType(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="Live Patient">Live Patient (dEF Model)</option>
                  <option value="Typodont">Typodont (Simulation Lab)</option>
                  <option value="Shadowing">Shadowing / Assisting</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Clinical Details & CDT Code */}
          <div className="space-y-3 pt-2 border-t border-border/50">
            <h3 className="font-semibold text-xs text-cyan-700 dark:text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> 2. Procedure & Patient Demographics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1 text-muted-foreground">CDT Procedure Code</label>
                <select
                  value={cdtCode}
                  onChange={(e) => setCdtCode(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none font-mono [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="D2140 - Amalgam 1 Surface">D2140 - Amalgam - 1 Surface, Primary or Permanent</option>
                  <option value="D2391 - Resin-Based Composite 1 Surface">D2391 - Resin-Based Composite - 1 Surface</option>
                  <option value="D7140 - Extraction Coronal Tooth">D7140 - Extraction, Erupted Tooth or Exposed Root</option>
                  <option value="D1110 - Prophylaxis Adult">D1110 - Prophylaxis - Adult</option>
                  <option value="D0120 - Periodic Oral Evaluation">D0120 - Periodic Oral Evaluation</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1 text-muted-foreground">Duration (Mins)</label>
                <Input
                  type="number"
                  value={durationMins}
                  onChange={(e) => setDurationMins(e.target.value)}
                  className="bg-muted/50 border-border text-xs h-9"
                  placeholder="e.g. 45"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1 text-muted-foreground">Patient Type</label>
                <select
                  value={patientType}
                  onChange={(e) => setPatientType(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="Adult">Adult</option>
                  <option value="Pediatric">Pediatric</option>
                  <option value="Geriatric">Geriatric</option>
                  <option value="Special Needs">Special Needs</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1 text-muted-foreground">ASA Classification</label>
                <select
                  value={asaClass}
                  onChange={(e) => setAsaClass(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="ASA I">ASA I - Normal Healthy Patient</option>
                  <option value="ASA II">ASA II - Mild Systemic Disease</option>
                  <option value="ASA III">ASA III - Severe Systemic Disease</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Dual dEF Scoring Rubrics (Student vs Instructor) */}
          <div className="space-y-3 pt-2 border-t border-border/50">
            <h3 className="font-semibold text-xs text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" /> 3. Dual Evaluation Rubric (Inter-rater Engine)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-muted/30 p-3.5 rounded-xl border border-border/50">
              {/* Student Rating */}
              <div className="space-y-2">
                <label className="block font-semibold text-indigo-700 dark:text-indigo-400 text-xs">
                  Student Self-Assessment (Dreyfus 1-5 Scale)
                </label>
                <select
                  value={studentScore}
                  onChange={(e) => setStudentScore(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg p-2 text-xs font-semibold text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="1">1 - Novice (Requires direct supervision)</option>
                  <option value="2">2 - Advanced Beginner (Needs minor assistance)</option>
                  <option value="3">3 - Competent (Independent performance)</option>
                  <option value="4">4 - Proficient (Efficient & precise)</option>
                  <option value="5">5 - Expert (Mastery level)</option>
                </select>
              </div>

              {/* Instructor Rating */}
              <div className="space-y-2">
                <label className="block font-semibold text-cyan-700 dark:text-cyan-400 text-xs">
                  Faculty / Instructor Evaluation Score
                </label>
                <select
                  value={instructorScore}
                  onChange={(e) => setInstructorScore(e.target.value)}
                  disabled={userRole === "student"}
                  className={`w-full bg-background border border-border rounded-lg p-2 text-xs font-semibold text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground ${
                    userRole === "student" ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  <option value="1">1 - Novice (Needs re-demonstration)</option>
                  <option value="2">2 - Advanced Beginner (Minor guidance)</option>
                  <option value="3">3 - Competent (Satisfies standard)</option>
                  <option value="4">4 - Proficient (Exceeds standard)</option>
                  <option value="5">5 - Expert (Mastery level)</option>
                </select>
                {userRole === "student" && (
                  <p className="text-[10px] text-muted-foreground italic">
                    Faculty score will be filled during clinical debrief.
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block font-medium mb-1 text-muted-foreground">Student Reflection / Clinical Notes</label>
              <textarea
                rows={2}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                placeholder="Describe technique, self-corrections, or accommodations required..."
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>CODA Accreditation Compliant</span>
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={onClose} className="h-9 px-4 text-xs">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || isSaved}
                className="h-9 px-5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-medium text-xs gap-1.5 shadow-md shadow-indigo-500/20"
              >
                {isSaved ? (
                  <>
                    <Check className="w-4 h-4 text-white" /> Saved to Database!
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Encounter
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
