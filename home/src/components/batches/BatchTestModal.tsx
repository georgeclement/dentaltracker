"use client";

import React, { useState, useEffect } from "react";
import { X, Users, BookOpen, Plus, Check, Calendar, Award, AlertCircle, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { apiClient } from "@/lib/api-client";

interface BatchTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  userRole: "student" | "instructor";
}

export function BatchTestModal({ isOpen, onClose, userRole }: BatchTestModalProps) {
  const [batches, setBatches] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"tests" | "create_test" | "batches" | "create_batch">("tests");

  // New Test Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [codaStandard, setCodaStandard] = useState("CODA Standard 2-8: Restorative Care");
  const [dueDate, setDueDate] = useState("2026-09-30");
  const [selectedBatchIds, setSelectedBatchIds] = useState<number[]>([]);

  // New Batch Form State
  const [batchName, setBatchName] = useState("");
  const [batchCode, setBatchCode] = useState("");
  const [batchDesc, setBatchDesc] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  async function loadData() {
    setLoading(true);
    try {
      const [bList, tList] = await Promise.all([
        apiClient.getBatches().catch(() => []),
        apiClient.getTests().catch(() => [])
      ]);
      setBatches(bList);
      setTests(tList);
      if (bList.length > 0 && selectedBatchIds.length === 0) {
        setSelectedBatchIds(bList.map((b: any) => b.id)); // Select all by default
      }
    } catch (err) {
      console.warn("Failed to load batch data:", err);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  const toggleBatchSelection = (id: number) => {
    if (selectedBatchIds.includes(id)) {
      setSelectedBatchIds(selectedBatchIds.filter(bId => bId !== id));
    } else {
      setSelectedBatchIds([...selectedBatchIds, id]);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a test title.");
      return;
    }
    if (selectedBatchIds.length === 0) {
      setError("Please select at least 1 batch for this test.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccessMsg("");

    try {
      await apiClient.createTest({
        title,
        description,
        coda_standard: codaStandard,
        due_date: dueDate,
        batch_ids: selectedBatchIds
      });
      setSuccessMsg("Test created and assigned to selected batches!");
      setTitle("");
      setDescription("");
      await loadData();
      setTimeout(() => {
        setSuccessMsg("");
        setActiveSubTab("tests");
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Failed to create test.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchName.trim() || !batchCode.trim()) {
      setError("Please enter batch name and batch code.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccessMsg("");

    try {
      await apiClient.createBatch({
        name: batchName,
        code: batchCode,
        description: batchDesc
      });
      setSuccessMsg("New Student Batch created successfully!");
      setBatchName("");
      setBatchCode("");
      setBatchDesc("");
      await loadData();
      setTimeout(() => {
        setSuccessMsg("");
        setActiveSubTab("batches");
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Failed to create batch.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto no-scrollbar">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-2xl shadow-2xl my-auto">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 p-6 text-white border-b border-border/50 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
                Batch & Test Management
              </Badge>
              <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-xs">
                {userRole === "instructor" ? "Faculty Controls" : "Student View"}
              </Badge>
            </div>
            <h2 className="text-xl font-bold tracking-tight">Student Batches & Multi-Batch Tests</h2>
            <p className="text-xs text-slate-300 mt-1">
              {userRole === "instructor"
                ? "Organize students into batches and assign practical tests across 1 or more cohorts."
                : "View upcoming practical tests and assessments assigned to your cohort batch."}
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

        {/* Tab Navigation Controls */}
        <div className="flex border-b border-border px-6 pt-4 gap-2 bg-muted/20 text-xs">
          <button
            onClick={() => setActiveSubTab("tests")}
            className={`pb-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeSubTab === "tests"
                ? "border-cyan-500 text-cyan-600 dark:text-cyan-400"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpen className="w-4 h-4" /> Practical Tests ({tests.length})
          </button>

          {userRole === "instructor" && (
            <>
              <button
                onClick={() => setActiveSubTab("create_test")}
                className={`pb-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeSubTab === "create_test"
                    ? "border-cyan-500 text-cyan-600 dark:text-cyan-400"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Plus className="w-4 h-4" /> Create Test for Batches
              </button>

              <button
                onClick={() => setActiveSubTab("create_batch")}
                className={`pb-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeSubTab === "create_batch"
                    ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Plus className="w-4 h-4" /> Create New Batch
              </button>
            </>
          )}

          <button
            onClick={() => setActiveSubTab("batches")}
            className={`pb-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeSubTab === "batches"
                ? "border-cyan-500 text-cyan-600 dark:text-cyan-400"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="w-4 h-4" /> Student Batches ({batches.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {/* SubTab 1: Practical Tests List */}
          {activeSubTab === "tests" && (
            <div className="space-y-3">
              {tests.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground text-xs border border-dashed border-border rounded-xl">
                  No active practical tests assigned yet.
                </div>
              ) : (
                tests.map((t) => (
                  <Card key={t.id} className="glass-card border-border/80">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
                            <span>{t.title}</span>
                          </CardTitle>
                          <CardDescription className="text-xs text-muted-foreground mt-1">
                            {t.description || "No description provided."}
                          </CardDescription>
                        </div>
                        <Badge variant="outline" className="text-[10px] border-indigo-500/30 text-indigo-400 bg-indigo-500/10">
                          Due: {t.due_date || "N/A"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/40">
                        <span className="text-[11px] font-semibold text-muted-foreground mr-1">Applicable Batches:</span>
                        {t.batches && t.batches.map((b: any) => (
                          <Badge key={b.id} className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-[10px]">
                            <Users className="w-3 h-3 mr-1" /> {b.name} ({b.code})
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* SubTab 2: Create Test Assigned to Batches (Instructor Only) */}
          {activeSubTab === "create_test" && (
            <form onSubmit={handleCreateTest} className="space-y-4 text-xs">
              {error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {successMsg && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Test / Practical Exam Title</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Class II Amalgam & Typodont Preparation Exam"
                  className="bg-background border-border text-xs h-9"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Description & Instructions</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Enter exam guidelines, required instruments, or scoring criteria..."
                  className="w-full rounded-xl bg-background border border-border p-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">CODA Standard</label>
                  <Input
                    value={codaStandard}
                    onChange={(e) => setCodaStandard(e.target.value)}
                    className="bg-background border-border text-xs h-9"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Due Date</label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="bg-background border-border text-xs h-9"
                  />
                </div>
              </div>

              {/* Batch Selector (Applicable to 1 or More Batches) */}
              <div className="space-y-2 pt-2 border-t border-border">
                <label className="block text-xs font-bold text-foreground">
                  Select Applicable Batches (Check 1 or more):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {batches.map((b) => {
                    const isSelected = selectedBatchIds.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        onClick={() => toggleBatchSelection(b.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? "bg-cyan-500/10 border-cyan-500 text-cyan-300"
                            : "bg-background border-border text-muted-foreground hover:border-border/80"
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-xs text-foreground">{b.name}</div>
                          <div className="text-[10px] text-muted-foreground">{b.code} ({b.student_count} Students)</div>
                        </div>
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${isSelected ? "bg-cyan-500 border-cyan-500 text-white" : "border-border"}`}>
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose} className="h-9 text-xs">
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting} className="h-9 bg-cyan-600 hover:bg-cyan-500 text-white text-xs gap-1.5">
                  {submitting ? "Saving Test..." : "Create & Assign Test"}
                </Button>
              </div>
            </form>
          )}

          {/* SubTab: Create New Student Batch (Instructor Only) */}
          {activeSubTab === "create_batch" && (
            <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
              {error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {successMsg && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Batch / Cohort Name</label>
                <Input
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  placeholder="e.g. Dental Therapy Cohort 4-A"
                  className="bg-background border-border text-xs h-9"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Batch Code (Unique)</label>
                <Input
                  value={batchCode}
                  onChange={(e) => setBatchCode(e.target.value)}
                  placeholder="e.g. COHORT-4A"
                  className="bg-background border-border text-xs h-9"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Description & Focus Area</label>
                <textarea
                  value={batchDesc}
                  onChange={(e) => setBatchDesc(e.target.value)}
                  rows={3}
                  placeholder="e.g. Pediatric & Preventive Dentistry Rotation Group..."
                  className="w-full rounded-xl bg-background border border-border p-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose} className="h-9 text-xs">
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting} className="h-9 bg-indigo-600 hover:bg-indigo-500 text-white text-xs gap-1.5">
                  {submitting ? "Creating Batch..." : "Create Student Batch"}
                </Button>
              </div>
            </form>
          )}

          {/* SubTab 3: Batches Overview */}
          {activeSubTab === "batches" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {batches.map((b) => (
                  <Card key={b.id} className="glass-card border-border/80">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
                            <Layers className="w-4 h-4 text-cyan-400" />
                            <span>{b.name}</span>
                          </CardTitle>
                          <Badge variant="outline" className="text-[10px] border-cyan-500/30 text-cyan-400 bg-cyan-500/10 mt-1">
                            Code: {b.code}
                          </Badge>
                        </div>
                        <Badge className="bg-indigo-500/10 text-indigo-300 border-indigo-500/20 text-xs font-mono">
                          {b.student_count} Students
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs">
                      <p className="text-muted-foreground text-[11px]">{b.description}</p>
                      <div className="pt-2 border-t border-border/40">
                        <div className="font-semibold text-[11px] text-foreground mb-1">Enrolled Students:</div>
                        <div className="space-y-1">
                          {b.students && b.students.length > 0 ? (
                            b.students.map((s: any) => (
                              <div key={s.id} className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                                <span className="font-medium text-foreground">{s.full_name || s.email}</span>
                                <span className="text-[10px] font-mono">({s.email})</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-[10px] text-muted-foreground">No students enrolled yet.</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
