"use client";

import { useMyInstitution, useCreateInstitution } from "@/hooks/use-institutions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";
import { Users, UserCheck, FileText, Activity, Loader2, Building2 } from "lucide-react";
import { useState } from "react";
import type { InstitutionType } from "shared/src/types";

export default function InstitutionDashboardPage() {
  const { data: institution, isLoading } = useMyInstitution();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!institution) {
    return <CreateInstitutionForm />;
  }

  const stats = [
    { label: "Total Members", value: String(institution.member_count ?? 0), icon: Users },
    { label: "Pending Requests", value: String(institution.pending_count ?? 0), icon: UserCheck },
    { label: "Posts", value: "-", icon: FileText },
    { label: "Active Today", value: "-", icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{institution.name}</h2>
        <p className="text-muted-foreground">
          {institution.type} &middot; {institution.city}, {institution.country}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CreateInstitutionForm() {
  const createInstitution = useCreateInstitution();
  const [name, setName] = useState("");
  const [type, setType] = useState<InstitutionType>("UNIVERSITY");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createInstitution.mutate({
      name,
      type,
      country,
      city,
      contact_email: contactEmail,
      website: website || undefined,
      description: description || undefined,
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Set Up Your Institution</CardTitle>
              <CardDescription>
                Create your institution profile to get started. Students will be
                able to find and request membership.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Institution Name *</Label>
              <Input
                id="name"
                className="mt-1"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Addis Ababa University"
                required
              />
            </div>

            <div>
              <Label>Institution Type *</Label>
              <Select value={type} onValueChange={(v) => setType(v as InstitutionType)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UNIVERSITY">University</SelectItem>
                  <SelectItem value="COLLEGE">College</SelectItem>
                  <SelectItem value="SCHOOL">School</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="country">Country *</Label>
                <Input
                  id="country"
                  className="mt-1"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Ethiopia"
                  required
                />
              </div>
              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  className="mt-1"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Addis Ababa"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="contact_email">Contact Email *</Label>
              <Input
                id="contact_email"
                type="email"
                className="mt-1"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="admin@institution.edu"
                required
              />
            </div>

            <div>
              <Label htmlFor="website">Website (optional)</Label>
              <Input
                id="website"
                type="url"
                className="mt-1"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://www.institution.edu"
              />
            </div>

            <div>
              <Label htmlFor="description">Description (optional)</Label>
              <Input
                id="description"
                className="mt-1"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of your institution"
              />
            </div>

            <Button type="submit" disabled={createInstitution.isPending} className="w-full">
              {createInstitution.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create Institution
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
