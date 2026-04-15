"use client";

import { useState, useEffect } from "react";
import { useSearchInstitutions } from "@/hooks/use-institutions";
import { useCreateMembership } from "@/hooks/use-memberships";
import { institutionService } from "@/services/institution.service";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Search, ArrowLeft, Building2 } from "lucide-react";
import type { InstitutionDetail, InstitutionStructure } from "shared/src/types";

interface AddInstitutionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddInstitutionDialog({ open, onOpenChange }: AddInstitutionDialogProps) {
  const [step, setStep] = useState<"search" | "details">("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionDetail | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Form state
  const [role, setRole] = useState("STUDENT");
  const [department, setDepartment] = useState("");
  const [program, setProgram] = useState("");
  const [batch, setBatch] = useState("");
  const [studentId, setStudentId] = useState("");
  const [enrollmentYear, setEnrollmentYear] = useState("");
  const [graduationYear, setGraduationYear] = useState("");

  const { data: searchResults, isLoading: searching } = useSearchInstitutions(searchQuery);
  const createMembership = useCreateMembership();

  const isStudentOrAlumni = role === "STUDENT" || role === "ALUMNI";

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setStep("search");
      setSearchQuery("");
      setSelectedInstitution(null);
      setRole("STUDENT");
      setDepartment("");
      setProgram("");
      setBatch("");
      setStudentId("");
      setEnrollmentYear("");
      setGraduationYear("");
    }
  }, [open]);

  async function handleSelectInstitution(id: string) {
    setLoadingDetails(true);
    try {
      const details = await institutionService.getById(id);
      setSelectedInstitution(details);
      setStep("details");
    } catch {
      // Error handled by interceptor
    } finally {
      setLoadingDetails(false);
    }
  }

  function canSubmit() {
    if (!selectedInstitution) return false;
    if (isStudentOrAlumni) {
      if (!studentId.trim() || !enrollmentYear) return false;
    }
    return true;
  }

  function handleSubmit() {
    if (!canSubmit()) return;

    createMembership.mutate(
      {
        institution_id: selectedInstitution!.id,
        role,
        department: department || undefined,
        program: program || undefined,
        batch: batch || undefined,
        student_id: studentId || undefined,
        enrollment_year: enrollmentYear ? parseInt(enrollmentYear) : undefined,
        graduation_year: graduationYear ? parseInt(graduationYear) : undefined,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  }

  // Extract departments from structure
  const structure = selectedInstitution?.structure as InstitutionStructure | null;
  let departments: string[] = [];
  let programsForDept: string[] = [];

  if (structure) {
    if (structure.faculties) {
      for (const faculty of structure.faculties) {
        for (const dept of faculty.departments) {
          departments.push(dept.name);
        }
      }
      if (department) {
        for (const faculty of structure.faculties) {
          const found = faculty.departments.find((d) => d.name === department);
          if (found) {
            programsForDept = found.programs;
            break;
          }
        }
      }
    } else if (structure.departments) {
      departments = structure.departments.map((d) => d.name);
      if (department) {
        const found = structure.departments.find((d) => d.name === department);
        if (found) programsForDept = found.programs;
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {step === "search" ? "Find Institution" : "Request Membership"}
          </DialogTitle>
        </DialogHeader>

        {step === "search" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search institutions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                autoFocus
              />
            </div>

            {searching && (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}

            {loadingDetails && (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}

            {searchResults && !loadingDetails && (
              <div className="max-h-64 space-y-1 overflow-y-auto">
                {searchResults.data.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No institutions found
                  </p>
                ) : (
                  searchResults.data.map((inst) => (
                    <button
                      key={inst.id}
                      onClick={() => handleSelectInstitution(inst.id)}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left hover:bg-accent transition-colors"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{inst.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {inst.type} &middot; {inst.city}, {inst.country}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {step === "details" && selectedInstitution && (
          <div className="space-y-4">
            <button
              onClick={() => {
                setStep("search");
                setSelectedInstitution(null);
                setDepartment("");
                setProgram("");
              }}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3 w-3" /> Back to search
            </button>

            <div className="flex items-center gap-3 rounded-md bg-accent/50 p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">{selectedInstitution.name}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedInstitution.type} &middot; {selectedInstitution.city},{" "}
                  {selectedInstitution.country}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label>Role *</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STUDENT">Student</SelectItem>
                    <SelectItem value="ALUMNI">Alumni</SelectItem>
                    <SelectItem value="FACULTY">Faculty</SelectItem>
                    <SelectItem value="STAFF">Staff</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {departments.length > 0 && (
                <div>
                  <Label>Department</Label>
                  <Select value={department} onValueChange={(v) => { setDepartment(v); setProgram(""); }}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {programsForDept.length > 0 && (
                <div>
                  <Label>Program</Label>
                  <Select value={program} onValueChange={setProgram}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                    <SelectContent>
                      {programsForDept.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {departments.length === 0 && (
                <>
                  <div>
                    <Label>Department (optional)</Label>
                    <Input
                      className="mt-1"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Computer Science"
                    />
                  </div>
                  <div>
                    <Label>Program (optional)</Label>
                    <Input
                      className="mt-1"
                      value={program}
                      onChange={(e) => setProgram(e.target.value)}
                      placeholder="e.g. BSc Computer Science"
                    />
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Student ID {isStudentOrAlumni ? "*" : "(optional)"}</Label>
                  <Input
                    className="mt-1"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. STU001"
                    required={isStudentOrAlumni}
                  />
                </div>
                <div>
                  <Label>Batch (optional)</Label>
                  <Input
                    className="mt-1"
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    placeholder="e.g. 2024"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Enrollment Year {isStudentOrAlumni ? "*" : "(optional)"}</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    value={enrollmentYear}
                    onChange={(e) => setEnrollmentYear(e.target.value)}
                    placeholder="e.g. 2024"
                    required={isStudentOrAlumni}
                  />
                </div>
                <div>
                  <Label>Graduation Year (optional)</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    placeholder="e.g. 2028"
                  />
                </div>
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={createMembership.isPending || !canSubmit()}
              className="w-full"
            >
              {createMembership.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Submit Request
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
