"use client";

import React, { useState } from "react";
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  ArrowRight, 
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

interface LoginPageProps {
  onLoginSuccess: (user: { name: string; role: "student" | "instructor"; email: string }) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [selectedRole, setSelectedRole] = useState<"student" | "instructor">("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (role: "student" | "instructor") => {
    setSelectedRole(role);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your institutional email and password.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      // Direct API authentication call to FastAPI POST /auth/login
      const authData = await apiClient.login(email, password);
      
      onLoginSuccess({
        name: authData.full_name || authData.email,
        role: authData.role,
        email: authData.email
      });
    } catch (err: any) {
      // Display authentic API error response
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Dynamic Background Accents */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full z-10 space-y-6">
        {/* Branding Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-white mx-auto shadow-xl shadow-indigo-500/25 ring-1 ring-white/20">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Skagit Valley College
          </h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Dental Therapy Program — Clinical & Preclinical Assessment Portal
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <Badge variant="outline" className="bg-indigo-950/60 border-indigo-500/30 text-indigo-300 text-[10px]">
              FastAPI REST Backend Connected
            </Badge>
          </div>
        </div>

        {/* Card Form */}
        <Card className="glass-card border-slate-800 bg-slate-900/80 backdrop-blur-xl text-slate-100 shadow-2xl p-2">
          <CardHeader className="pb-3 text-center">
            <CardTitle className="text-base font-bold">
              Institutional User Authentication
            </CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Enter your institutional credentials to authenticate with the backend API.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Role Switch Buttons */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1.5">Select User Role Target</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRoleSelect("student")}
                    className={`p-2.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedRole === "student"
                        ? "bg-indigo-600/30 border-indigo-500 text-white shadow-md shadow-indigo-500/20"
                        : "bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Student Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleSelect("instructor")}
                    className={`p-2.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedRole === "instructor"
                        ? "bg-cyan-600/30 border-cyan-500 text-white shadow-md shadow-cyan-500/20"
                        : "bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Faculty Portal
                  </button>
                </div>
              </div>

              {/* Email Input */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-300">Institutional Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-slate-950/80 border-slate-800 pl-9 text-xs h-10 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500"
                    placeholder="user@skagit.edu"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-300">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-950/80 border-slate-800 pl-9 text-xs h-10 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500"
                    placeholder="••••••••••••"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-medium text-xs gap-2 shadow-lg shadow-indigo-500/20"
              >
                {loading ? "Authenticating..." : <>Access Portal <ArrowRight className="w-4 h-4" /></>}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer Note */}
        <div className="text-center text-[11px] text-slate-500 space-y-1">
          <p>Confidentiality protected under FERPA & SVC Security Guidelines.</p>
          <p>© Skagit Valley College Dental Therapy Program</p>
        </div>
      </div>
    </div>
  );
}
