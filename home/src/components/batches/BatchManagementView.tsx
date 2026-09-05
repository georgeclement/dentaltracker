"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  BookOpen, 
  Plus, 
  Check, 
  Calendar, 
  Award, 
  AlertCircle, 
  Layers,
  Search,
  UserCheck,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { apiClient } from "@/lib/api-client";

interface BatchManagementViewProps {
  userRole: "student" | "instructor";
}

export function BatchManagementView({ userRole }: BatchManagementViewProps) {
  const [batches, setBatches] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [unassignedStudents, setUnassignedStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"tests" | "batches" | "create_test" | "create_batch">("tests");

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
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [bList, tList, sList] = await Promise.all([
        apiClient.getBatches().catch(() => []),
        apiClient.getTests().catch(() => []),
        apiClient.getStudents().catch(() => [])
      ]);
      setBatches(bList);
      setTests(tList);
      
      const unassigned = (sList || []).filter((s: any) => !s.batch_id);
      setUnassignedStudents(unassigned);

      if (bList.length > 0 && selectedBatchIds.length === 0) {
        setSelectedBatchIds(bList.map((b: any) => b.id)); // Select all batches by default
      }
    } catch (err) {
      console.warn("Failed to load batch data:", err);
    } finally {
      setLoading(false);
    }
  }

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
      setSuccessMsg("Test created and successfully assigned to selected batches!");
      setTitle("");
      setDescription("");
      await loadData();
      setTimeout(() => {
        setSuccessMsg("");
        setActiveTab("tests");
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Failed to create test.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStudentSelection = (id: number) => {
    if (selectedStudentIds.includes(id)) {
      setSelectedStudentIds(selectedStudentIds.filter((sId) => sId !== id));
    } else {
      setSelectedStudentIds([...selectedStudentIds, id]);
    }
  };

  const handleSelectAllUnassigned = () => {
    if (selectedStudentIds.length === unassignedStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(unassignedStudents.map((s) => s.id));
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
        description: batchDesc,
        student_ids: selectedStudentIds
      });
      setSuccessMsg("New Student Batch created and selected students enrolled successfully!");
      setBatchName("");
      setBatchCode("");
      setBatchDesc("");
      setSelectedStudentIds([]);
      await loadData();
      setTimeout(() => {
        setSuccessMsg("");
        setActiveTab("batches");
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Failed to create batch.");
    } finally {
      setSubmitting(false);
    }
  };

  const totalStudents = batches.reduce((acc, b) => acc + (b.student_count || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 border border-border text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
              {userRole === "instructor" ? "Batch & Test Management" : "My Practical Assessments"}
            </Badge>
            <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-xs">
              {userRole === "instructor" ? "Faculty Controls" : "Enrolled: Cohort 3-A"}
            </Badge>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            {userRole === "instructor" ? "Student Cohorts & Multi-Batch Assessments" : "My Practical Exams & Assessments"}
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            {userRole === "instructor"
              ? "Manage student cohort batches, create practical examinations, and assign assessments across 1 or more student batches."
              : "View practical tests, typodont lab exams, and competency assessments assigned to your batch."}
          </p>
        </div>

        {/* Action Buttons for Faculty */}
        {userRole === "instructor" && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => setActiveTab("create_test")}
              className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" /> Create Test for Batches
            </Button>
            <Button
              onClick={() => setActiveTab("create_batch")}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" /> Create Student Batch
            </Button>
          </div>
        )}
      </div>

      {/* Overview Stat Cards - Only Visible for Instructors */}
      {userRole === "instructor" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="glass-card border-border/70">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-muted-foreground uppercase font-semibold">Active Batches</p>
                <h3 className="text-2xl font-bold text-foreground mt-0.5">{batches.length}</h3>
                <p className="text-[10px] text-cyan-600 dark:text-cyan-400 mt-1">Configured Cohorts</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-500">
                <Layers className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/70">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-muted-foreground uppercase font-semibold">Enrolled Students</p>
                <h3 className="text-2xl font-bold text-foreground mt-0.5">{totalStudents}</h3>
                <p className="text-[10px] text-indigo-600 dark:text-indigo-400 mt-1">Across All Batches</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
                <Users className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/70">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-muted-foreground uppercase font-semibold">Practical Exams</p>
                <h3 className="text-2xl font-bold text-foreground mt-0.5">{tests.length}</h3>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1">Assigned Tests</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                <BookOpen className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab Navigation - Only shown if Instructor */}
      {userRole === "instructor" && (
        <div className="flex border-b border-border gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("tests")}
            className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "tests"
                ? "border-cyan-500 text-cyan-600 dark:text-cyan-400"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpen className="w-4 h-4" /> Practical Tests ({tests.length})
          </button>

          <button
            onClick={() => setActiveTab("batches")}
            className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "batches"
                ? "border-cyan-500 text-cyan-600 dark:text-cyan-400"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="w-4 h-4" /> Student Batches ({batches.length})
          </button>

          <button
            onClick={() => setActiveTab("create_test")}
            className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "create_test"
                ? "border-cyan-500 text-cyan-600 dark:text-cyan-400"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Plus className="w-4 h-4" /> Create Test for Batches
          </button>

          <button
            onClick={() => setActiveTab("create_batch")}
            className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "create_batch"
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Plus className="w-4 h-4" /> Create Student Batch
          </button>
        </div>
      )}

      {/* Tab 1: Practical Tests List */}
      {activeTab === "tests" && (
        <div className="space-y-4">
          {tests.length === 0 ? (
            <Card className="glass-card p-10 text-center text-muted-foreground text-xs">
              No practical tests found. Instructors can create a test assigned to 1 or more batches.
            </Card>
          ) : (
            tests.map((t) => (
              <Card key={t.id} className="glass-card border-border/80">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                    <div>
                      <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-cyan-400" />
                        <span>{t.title}</span>
                      </CardTitle>
                      <CardDescription className="text-xs text-muted-foreground mt-1">
                        {t.description || "No description provided."}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs border-cyan-500/30 text-cyan-400 bg-cyan-500/10">
                        {t.coda_standard || "CODA Standard 2-8"}
                      </Badge>
                      <Badge variant="outline" className="text-xs border-indigo-500/30 text-indigo-400 bg-indigo-500/10">
                        Due: {t.due_date || "N/A"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/50">
                    <span className="text-xs font-semibold text-muted-foreground">Applicable Batches:</span>
                    {t.batches && t.batches.length > 0 ? (
                      t.batches.map((b: any) => (
                        <Badge key={b.id} className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-xs px-2.5 py-1">
                          <Users className="w-3 h-3 mr-1" /> {b.name} ({b.code})
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">Assigned to all batches</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Student Batches List */}
      {activeTab === "batches" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {batches.map((b) => (
            <Card key={b.id} className="glass-card border-border/80">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                      <Layers className="w-5 h-5 text-cyan-400" />
                      <span>{b.name}</span>
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs border-cyan-500/30 text-cyan-400 bg-cyan-500/10">
                        Code: {b.code}
                      </Badge>
                      <Badge variant="outline" className="text-xs border-indigo-500/30 text-indigo-400 bg-indigo-500/10">
                        Year: {b.academic_year || "2026-2027"}
                      </Badge>
                    </div>
                  </div>
                  <Badge className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono">
                    {b.student_count} Enrolled
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <p className="text-muted-foreground text-xs">{b.description}</p>
                <div className="pt-3 border-t border-border/50">
                  <div className="font-semibold text-xs text-foreground mb-2 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Enrolled Students Roster ({b.students ? b.students.length : 0}):</span>
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto no-scrollbar pr-1">
                    {b.students && b.students.length > 0 ? (
                      b.students.map((s: any) => (
                        <div key={s.id} className="p-2 rounded-lg bg-background/60 border border-border/40 flex items-center justify-between text-xs">
                          <span className="font-medium text-foreground">{s.full_name || s.email}</span>
                          <span className="text-[11px] text-muted-foreground font-mono">{s.email}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">No students enrolled yet.</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tab 3: Create Test Assigned to Batches (Faculty Only) */}
      {activeTab === "create_test" && userRole === "instructor" && (
        <Card className="glass-card border-border p-6 max-w-2xl mx-auto">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-lg font-bold">Create Practical Examination / Test</CardTitle>
            <CardDescription className="text-xs">
              Assign a practical exam or typodont simulation test to 1 or more student cohort batches.
            </CardDescription>
          </CardHeader>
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
              <label className="block text-xs font-medium text-muted-foreground mb-1">Test / Exam Title</label>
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
                <label className="block text-xs font-medium text-muted-foreground mb-1">CODA Accreditation Standard</label>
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
              <Button type="button" variant="outline" onClick={() => setActiveTab("tests")} className="h-9 text-xs">
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="h-9 bg-cyan-600 hover:bg-cyan-500 text-white text-xs gap-1.5">
                {submitting ? "Saving Test..." : "Create & Assign Test"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tab 4: Create Student Batch (Faculty Only) */}
      {activeTab === "create_batch" && userRole === "instructor" && (
        <Card className="glass-card border-border p-6 max-w-2xl mx-auto">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-lg font-bold">Create New Student Cohort Batch</CardTitle>
            <CardDescription className="text-xs">
              Add a new academic cohort batch for enrolling students into clinical rotations or simulation labs.
            </CardDescription>
          </CardHeader>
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
              <label className="block text-xs font-medium text-muted-foreground mb-1">Batch Code (Unique Identifier)</label>
              <Input
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                placeholder="e.g. COHORT-4A"
                className="bg-background border-border text-xs h-9"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Description & Rotation Notes</label>
              <textarea
                value={batchDesc}
                onChange={(e) => setBatchDesc(e.target.value)}
                rows={3}
                placeholder="e.g. Pediatric & Preventive Dentistry Rotation Group..."
                className="w-full rounded-xl bg-background border border-border p-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Unassigned Students Selection (Multiselect) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Enrol Unassigned Students to this Batch (Multiselect):</span>
                </label>
                {unassignedStudents.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSelectAllUnassigned}
                    className="text-[11px] text-cyan-400 hover:underline font-medium"
                  >
                    {selectedStudentIds.length === unassignedStudents.length ? "Deselect All" : "Select All Unassigned"}
                  </button>
                )}
              </div>

              {unassignedStudents.length === 0 ? (
                <div className="p-3 rounded-xl bg-muted/40 border border-border text-muted-foreground text-[11px] text-center">
                  All registered students are currently assigned to existing batches.
                </div>
              ) : (
                <div className="border border-border rounded-xl bg-background p-3 max-h-48 overflow-y-auto space-y-2 no-scrollbar">
                  {unassignedStudents.map((student) => {
                    const isSelected = selectedStudentIds.includes(student.id);
                    return (
                      <div
                        key={student.id}
                        onClick={() => toggleStudentSelection(student.id)}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors text-xs border ${
                          isSelected
                            ? "bg-cyan-500/10 border-cyan-500/40 text-foreground"
                            : "bg-card border-border/60 hover:bg-muted/50 text-muted-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="rounded border-border text-cyan-500 focus:ring-cyan-500 w-4 h-4 cursor-pointer"
                          />
                          <div>
                            <div className="font-semibold text-foreground">{student.full_name || "Unnamed Student"}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">{student.email}</div>
                          </div>
                        </div>
                        {isSelected && (
                          <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-[10px]">
                            Selected
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="text-[10px] text-muted-foreground mt-1">
                Only showing students who do not currently belong to any batch.
              </p>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setActiveTab("batches")} className="h-9 text-xs">
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="h-9 bg-indigo-600 hover:bg-indigo-500 text-white text-xs gap-1.5">
                {submitting ? "Creating Batch..." : "Create Student Batch"}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
