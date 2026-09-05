"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  UserPlus, 
  Search, 
  Edit3, 
  Trash2, 
  Key, 
  Mail, 
  UserCheck, 
  Check, 
  AlertCircle,
  X,
  Plus,
  RefreshCw,
  ShieldCheck,
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

interface Student {
  id: number;
  full_name: string;
  email: string;
  role: string;
  batch_id: number | null;
  batch_name?: string;
  batch_code?: string;
  is_active: boolean;
  created_at?: string;
}

interface Batch {
  id: number;
  name: string;
  code: string;
}

export function StudentManagementView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>("all");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [batchId, setBatchId] = useState<string>("");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [studentList, batchList] = await Promise.all([
        apiClient.getStudents(),
        apiClient.getBatches()
      ]);
      setStudents(studentList || []);
      setBatches(batchList || []);
    } catch (err: any) {
      console.warn("Error loading students or batches:", err);
      setError("Failed to fetch students roster from backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setFullName("");
    setEmail("");
    setPassword("");
    setBatchId(batches.length > 0 ? batches[0].id.toString() : "");
    setIsActive(true);
    setError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (student: Student) => {
    setEditingStudent(student);
    setFullName(student.full_name || "");
    setEmail(student.email || "");
    setPassword(""); // Leave blank unless updating
    setBatchId(student.batch_id ? student.batch_id.toString() : "");
    setIsActive(student.is_active);
    setError("");
    setIsModalOpen(true);
  };

  const handleSubmitModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    if (!fullName.trim() || !email.trim()) {
      setError("Full Name and Email are required.");
      setSubmitting(false);
      return;
    }

    if (!editingStudent && !password.trim()) {
      setError("Password is required for new student accounts.");
      setSubmitting(false);
      return;
    }

    const payload = {
      full_name: fullName.trim(),
      email: email.trim(),
      password: password.trim() || undefined,
      batch_id: batchId ? parseInt(batchId, 10) : undefined,
      is_active: isActive
    };

    try {
      if (editingStudent) {
        await apiClient.updateStudent(editingStudent.id, payload);
        setSuccessMsg(`Updated profile for ${fullName}`);
      } else {
        await apiClient.createStudent({
          full_name: payload.full_name,
          email: payload.email,
          password: password.trim(),
          batch_id: payload.batch_id
        });
        setSuccessMsg(`Created new student account for ${fullName}`);
      }
      setIsModalOpen(false);
      await fetchData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setError(err.message || "Failed to save student account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteStudent = async (student: Student) => {
    if (confirm(`Are you sure you want to delete student account for ${student.full_name}?`)) {
      try {
        await apiClient.deleteStudent(student.id);
        setSuccessMsg(`Deleted student account ${student.full_name}`);
        await fetchData();
        setTimeout(() => setSuccessMsg(""), 4000);
      } catch (err: any) {
        alert(err.message || "Failed to delete student account.");
      }
    }
  };

  // Filter students based on search and batch dropdown
  const filteredStudents = students.filter((s) => {
    const matchesSearch = 
      (s.full_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.email || "").toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesBatch = 
      selectedBatchFilter === "all" ||
      (selectedBatchFilter === "unassigned" && !s.batch_id) ||
      (s.batch_id && s.batch_id.toString() === selectedBatchFilter);

    return matchesSearch && matchesBatch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 border border-border text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
              Student Directory & Credentials
            </Badge>
            <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-xs">
              Faculty Controls
            </Badge>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Student Roster Management</h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Create student login credentials, assign cohort batches, update passwords, and manage active directory profiles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={fetchData}
            variant="outline"
            size="sm"
            className="h-10 border-white/20 text-white hover:bg-white/10 gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Button
            onClick={handleOpenAddModal}
            size="sm"
            className="h-10 bg-cyan-600 hover:bg-cyan-500 text-white gap-1.5 shadow-lg shadow-cyan-600/30 font-semibold"
          >
            <UserPlus className="w-4 h-4" /> + Create New Student
          </Button>
        </div>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 font-medium">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-card p-4 rounded-2xl border border-border">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by student name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-background border-border text-xs text-foreground h-10"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-xs text-muted-foreground whitespace-nowrap font-medium">Filter Cohort:</label>
          <select
            value={selectedBatchFilter}
            onChange={(e) => setSelectedBatchFilter(e.target.value)}
            className="bg-background border border-border text-xs text-foreground rounded-xl p-2 h-10 focus:outline-none focus:ring-1 focus:ring-primary [&>option]:bg-background [&>option]:text-foreground"
          >
            <option value="all">All Batches & Cohorts</option>
            <option value="unassigned">Unassigned Students</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id.toString()}>
                {b.name} ({b.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Student Roster Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground text-xs flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-cyan-500" />
            <span>Loading registered students roster...</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-xs">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="font-semibold text-foreground">No students found</p>
            <p className="text-muted-foreground mt-1">Try adjusting search query or click "+ Create New Student".</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Email Credential</th>
                  <th className="px-4 py-3">Assigned Batch / Cohort</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3.5 font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                          {(student.full_name || "S").charAt(0)}
                        </div>
                        <div>
                          <div>{student.full_name || "Unnamed Student"}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">ID: #{student.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-foreground font-mono">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span>{student.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {student.batch_name ? (
                        <Badge className="bg-indigo-500/15 text-indigo-400 border-indigo-500/30 text-xs">
                          {student.batch_name} ({student.batch_code})
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground text-xs">
                          Unassigned
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {student.is_active ? (
                        <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-xs">
                          Active User
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          Inactive
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => handleOpenEditModal(student)}
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 text-xs text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Button>
                        <Button
                          onClick={() => handleDeleteStudent(student)}
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto no-scrollbar">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-2xl shadow-2xl my-auto">
            <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 p-6 text-white border-b border-border/50 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
                    {editingStudent ? "Edit Student Profile" : "Create Student Account"}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold tracking-tight">
                  {editingStudent ? `Edit ${editingStudent.full_name}` : "Add New Student"}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitModal} className="p-6 space-y-4 text-xs text-foreground">
              {error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block font-medium mb-1 text-muted-foreground">Student Full Name *</label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="bg-background border-border text-xs text-foreground h-10"
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-1 text-muted-foreground">Email Login Credential *</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. sarah.j@skagit.edu"
                  className="bg-background border-border text-xs text-foreground h-10"
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-1 text-muted-foreground flex items-center justify-between">
                  <span>Password {editingStudent ? "(Leave blank to keep unchanged)" : "*"}</span>
                  <Key className="w-3.5 h-3.5 text-muted-foreground" />
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={editingStudent ? "••••••••" : "Minimum 6 characters"}
                  className="bg-background border-border text-xs text-foreground h-10"
                  required={!editingStudent}
                />
              </div>

              <div>
                <label className="block font-medium mb-1 text-muted-foreground">Assign Cohort Batch</label>
                <select
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                  className="w-full bg-background border border-border text-xs text-foreground rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="">-- Unassigned --</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id.toString()}>
                      {b.name} ({b.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-border bg-background text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                />
                <label htmlFor="activeCheck" className="text-xs text-foreground cursor-pointer font-medium">
                  Active Student Account
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="h-9 px-4 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold gap-1.5"
                >
                  {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4" />}
                  {editingStudent ? "Save Student Changes" : "Create Student Account"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
