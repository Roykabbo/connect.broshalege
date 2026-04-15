"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useMyInstitution, useUpdateStructure } from "@/hooks/use-institutions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Plus, X, Network } from "lucide-react";
import type {
  InstitutionStructure,
  Faculty,
  Department,
  Grade,
} from "shared/src/types";

export default function StructurePage() {
  const { data: institution, isLoading } = useMyInstitution();
  const updateStructure = useUpdateStructure();

  const [structure, setStructure] = useState<InstitutionStructure>({});
  const [newItemName, setNewItemName] = useState("");

  useEffect(() => {
    if (institution?.structure) {
      setStructure(
        JSON.parse(JSON.stringify(institution.structure)) as InstitutionStructure
      );
    }
  }, [institution]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-center text-muted-foreground">
            <Network className="mb-3 h-10 w-10" />
            <p className="font-medium">No institution set up yet</p>
            <p className="mt-1 text-sm">
              Go to the Dashboard to create your institution first.
            </p>
            <Button asChild className="mt-4" size="sm">
              <Link href="/institution/dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const type = institution.type;

  function handleSave() {
    updateStructure.mutate({ id: institution!.id, structure });
  }

  // ---- UNIVERSITY: Faculty > Department > Program ----
  if (type === "UNIVERSITY") {
    const faculties = structure.faculties || [];

    function addFaculty() {
      if (!newItemName.trim()) return;
      setStructure({
        ...structure,
        faculties: [...faculties, { name: newItemName.trim(), departments: [] }],
      });
      setNewItemName("");
    }

    function removeFaculty(idx: number) {
      setStructure({
        ...structure,
        faculties: faculties.filter((_, i) => i !== idx),
      });
    }

    function addDepartment(fIdx: number, name: string) {
      if (!name.trim()) return;
      const updated = [...faculties];
      updated[fIdx] = {
        ...updated[fIdx],
        departments: [...updated[fIdx].departments, { name: name.trim(), programs: [] }],
      };
      setStructure({ ...structure, faculties: updated });
    }

    function removeDepartment(fIdx: number, dIdx: number) {
      const updated = [...faculties];
      updated[fIdx] = {
        ...updated[fIdx],
        departments: updated[fIdx].departments.filter((_, i) => i !== dIdx),
      };
      setStructure({ ...structure, faculties: updated });
    }

    function addProgram(fIdx: number, dIdx: number, name: string) {
      if (!name.trim()) return;
      const updated = [...faculties];
      const dept = { ...updated[fIdx].departments[dIdx] };
      dept.programs = [...dept.programs, name.trim()];
      updated[fIdx] = {
        ...updated[fIdx],
        departments: updated[fIdx].departments.map((d, i) => (i === dIdx ? dept : d)),
      };
      setStructure({ ...structure, faculties: updated });
    }

    function removeProgram(fIdx: number, dIdx: number, pIdx: number) {
      const updated = [...faculties];
      const dept = { ...updated[fIdx].departments[dIdx] };
      dept.programs = dept.programs.filter((_, i) => i !== pIdx);
      updated[fIdx] = {
        ...updated[fIdx],
        departments: updated[fIdx].departments.map((d, i) => (i === dIdx ? dept : d)),
      };
      setStructure({ ...structure, faculties: updated });
    }

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>University Structure</CardTitle>
            <CardDescription>
              Define faculties, departments, and programs
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent className="pt-6 space-y-6">
            {/* Add Faculty */}
            <div className="flex gap-2">
              <Input
                placeholder="New faculty name"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addFaculty()}
              />
              <Button onClick={addFaculty} size="sm">
                <Plus className="mr-1 h-4 w-4" /> Faculty
              </Button>
            </div>

            {faculties.length === 0 && (
              <EmptyState message="No faculties yet. Add one above." />
            )}

            {faculties.map((faculty, fIdx) => (
              <FacultyBlock
                key={fIdx}
                faculty={faculty}
                onRemove={() => removeFaculty(fIdx)}
                onAddDepartment={(name) => addDepartment(fIdx, name)}
                onRemoveDepartment={(dIdx) => removeDepartment(fIdx, dIdx)}
                onAddProgram={(dIdx, name) => addProgram(fIdx, dIdx, name)}
                onRemoveProgram={(dIdx, pIdx) => removeProgram(fIdx, dIdx, pIdx)}
              />
            ))}

            <Button onClick={handleSave} disabled={updateStructure.isPending}>
              {updateStructure.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---- COLLEGE: Department > Program ----
  if (type === "COLLEGE") {
    const departments = structure.departments || [];

    function addDepartment() {
      if (!newItemName.trim()) return;
      setStructure({
        ...structure,
        departments: [...departments, { name: newItemName.trim(), programs: [] }],
      });
      setNewItemName("");
    }

    function removeDepartment(idx: number) {
      setStructure({
        ...structure,
        departments: departments.filter((_, i) => i !== idx),
      });
    }

    function addProgram(dIdx: number, name: string) {
      if (!name.trim()) return;
      const updated = [...departments];
      updated[dIdx] = {
        ...updated[dIdx],
        programs: [...updated[dIdx].programs, name.trim()],
      };
      setStructure({ ...structure, departments: updated });
    }

    function removeProgram(dIdx: number, pIdx: number) {
      const updated = [...departments];
      updated[dIdx] = {
        ...updated[dIdx],
        programs: updated[dIdx].programs.filter((_, i) => i !== pIdx),
      };
      setStructure({ ...structure, departments: updated });
    }

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>College Structure</CardTitle>
            <CardDescription>
              Define departments and programs
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent className="pt-6 space-y-6">
            <div className="flex gap-2">
              <Input
                placeholder="New department name"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addDepartment()}
              />
              <Button onClick={addDepartment} size="sm">
                <Plus className="mr-1 h-4 w-4" /> Department
              </Button>
            </div>

            {departments.length === 0 && (
              <EmptyState message="No departments yet. Add one above." />
            )}

            {departments.map((dept, dIdx) => (
              <DepartmentBlock
                key={dIdx}
                department={dept}
                onRemove={() => removeDepartment(dIdx)}
                onAddProgram={(name) => addProgram(dIdx, name)}
                onRemoveProgram={(pIdx) => removeProgram(dIdx, pIdx)}
              />
            ))}

            <Button onClick={handleSave} disabled={updateStructure.isPending}>
              {updateStructure.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---- SCHOOL: Grade > Section ----
  if (type === "SCHOOL") {
    const grades = structure.grades || [];

    function addGrade() {
      if (!newItemName.trim()) return;
      setStructure({
        ...structure,
        grades: [...grades, { name: newItemName.trim(), sections: [] }],
      });
      setNewItemName("");
    }

    function removeGrade(idx: number) {
      setStructure({
        ...structure,
        grades: grades.filter((_, i) => i !== idx),
      });
    }

    function addSection(gIdx: number, name: string) {
      if (!name.trim()) return;
      const updated = [...grades];
      updated[gIdx] = {
        ...updated[gIdx],
        sections: [...updated[gIdx].sections, name.trim()],
      };
      setStructure({ ...structure, grades: updated });
    }

    function removeSection(gIdx: number, sIdx: number) {
      const updated = [...grades];
      updated[gIdx] = {
        ...updated[gIdx],
        sections: updated[gIdx].sections.filter((_, i) => i !== sIdx),
      };
      setStructure({ ...structure, grades: updated });
    }

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>School Structure</CardTitle>
            <CardDescription>Define grades and sections</CardDescription>
          </CardHeader>
          <Separator />
          <CardContent className="pt-6 space-y-6">
            <div className="flex gap-2">
              <Input
                placeholder="New grade name"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addGrade()}
              />
              <Button onClick={addGrade} size="sm">
                <Plus className="mr-1 h-4 w-4" /> Grade
              </Button>
            </div>

            {grades.length === 0 && (
              <EmptyState message="No grades yet. Add one above." />
            )}

            {grades.map((grade, gIdx) => (
              <div
                key={gIdx}
                className="rounded-lg border p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{grade.name}</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeGrade(gIdx)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <InlineAddList
                  items={grade.sections}
                  placeholder="Add section"
                  onAdd={(name) => addSection(gIdx, name)}
                  onRemove={(sIdx) => removeSection(gIdx, sIdx)}
                />
              </div>
            ))}

            <Button onClick={handleSave} disabled={updateStructure.isPending}>
              {updateStructure.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---- OTHER type: show basic info ----
  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Structure</CardTitle>
          <CardDescription>
            Structure management is not available for this institution type.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState message="Structure configuration is only available for universities, colleges, and schools." />
        </CardContent>
      </Card>
    </div>
  );
}

// ---- Helper components ----

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
      <Network className="mb-3 h-10 w-10" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

function InlineAddList({
  items,
  placeholder,
  onAdd,
  onRemove,
}: {
  items: string[];
  placeholder: string;
  onAdd: (name: string) => void;
  onRemove: (idx: number) => void;
}) {
  const [value, setValue] = useState("");

  function handleAdd() {
    if (!value.trim()) return;
    onAdd(value.trim());
    setValue("");
  }

  return (
    <div className="space-y-2 pl-4">
      <div className="flex flex-wrap gap-2">
        {items.map((item, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 rounded-md bg-muted px-2.5 py-1 text-sm"
          >
            {item}
            <button
              onClick={() => onRemove(idx)}
              className="ml-1 text-muted-foreground hover:text-destructive"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          className="h-8 text-sm"
        />
        <Button onClick={handleAdd} variant="outline" size="sm" className="h-8">
          <Plus className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

function DepartmentBlock({
  department,
  onRemove,
  onAddProgram,
  onRemoveProgram,
}: {
  department: Department;
  onRemove: () => void;
  onAddProgram: (name: string) => void;
  onRemoveProgram: (pIdx: number) => void;
}) {
  return (
    <div className="rounded-lg border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{department.name}</h3>
        <Button variant="ghost" size="sm" onClick={onRemove}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground uppercase">
          Programs
        </p>
        <InlineAddList
          items={department.programs}
          placeholder="Add program"
          onAdd={onAddProgram}
          onRemove={onRemoveProgram}
        />
      </div>
    </div>
  );
}

function FacultyBlock({
  faculty,
  onRemove,
  onAddDepartment,
  onRemoveDepartment,
  onAddProgram,
  onRemoveProgram,
}: {
  faculty: Faculty;
  onRemove: () => void;
  onAddDepartment: (name: string) => void;
  onRemoveDepartment: (dIdx: number) => void;
  onAddProgram: (dIdx: number, name: string) => void;
  onRemoveProgram: (dIdx: number, pIdx: number) => void;
}) {
  const [deptName, setDeptName] = useState("");

  function handleAddDept() {
    if (!deptName.trim()) return;
    onAddDepartment(deptName.trim());
    setDeptName("");
  }

  return (
    <div className="rounded-lg border p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{faculty.name}</h3>
        <Button variant="ghost" size="sm" onClick={onRemove}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="pl-4 space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder="Add department"
            value={deptName}
            onChange={(e) => setDeptName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddDept()}
            className="h-8 text-sm"
          />
          <Button onClick={handleAddDept} variant="outline" size="sm" className="h-8">
            <Plus className="h-3 w-3" />
          </Button>
        </div>

        {faculty.departments.map((dept, dIdx) => (
          <div key={dIdx} className="rounded border p-3 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">{dept.name}</h4>
              <button
                onClick={() => onRemoveDepartment(dIdx)}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <p className="text-xs font-medium text-muted-foreground uppercase">
              Programs
            </p>
            <InlineAddList
              items={dept.programs}
              placeholder="Add program"
              onAdd={(name) => onAddProgram(dIdx, name)}
              onRemove={(pIdx) => onRemoveProgram(dIdx, pIdx)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
