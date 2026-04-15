"use client";

import { useRef, useState } from "react";
import { useMyInstitution, useUpdateInstitution, useUpdateInstitutionLogo } from "@/hooks/use-institutions";
import { useLogout, useChangePassword, useCurrentUser } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFileUrl } from "@/lib/utils/get-file-url";
import { Loader2, Building2, Camera, KeyRound, LogOut, Mail, ShieldCheck, ShieldAlert, Globe } from "lucide-react";

export default function InstitutionSettingsPage() {
  const { data: institution, isLoading: instLoading } = useMyInstitution();
  const { data: user } = useCurrentUser();
  const updateInstitution = useUpdateInstitution();
  const updateLogo = useUpdateInstitutionLogo();
  const logout = useLogout();
  const changePassword = useChangePassword();
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Institution info form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [infoInitialized, setInfoInitialized] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwError, setPwError] = useState("");

  // Initialize institution form once data arrives
  if (institution && !infoInitialized) {
    setName(institution.name ?? "");
    setDescription((institution as any).description ?? "");
    setWebsite((institution as any).website ?? "");
    setCity((institution as any).city ?? "");
    setCountry((institution as any).country ?? "");
    setContactEmail((institution as any).contact_email ?? "");
    setInfoInitialized(true);
  }

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !institution) return;
    updateLogo.mutate({ id: institution.id, file });
    e.target.value = "";
  }

  function handleInfoSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!institution) return;
    updateInstitution.mutate({
      id: institution.id,
      name: name.trim() || undefined,
      description: description.trim() || undefined,
      website: website.trim() || undefined,
      city: city.trim() || undefined,
      country: country.trim() || undefined,
      contact_email: contactEmail.trim() || undefined,
    });
  }

  function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError("");
    if (newPassword.length < 8) { setPwError("New password must be at least 8 characters"); return; }
    if (newPassword !== confirmPassword) { setPwError("Passwords do not match"); return; }
    changePassword.mutate(
      { current_password: currentPassword, new_password: newPassword },
      {
        onSuccess: () => {
          setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
        },
      }
    );
  }

  if (instLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Institution Profile */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-stone-400" />
            <CardTitle className="text-base">Institution Profile</CardTitle>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-5 space-y-5">
          {/* Logo upload */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                disabled={updateLogo.isPending}
                className="group relative h-16 w-16 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Avatar className="h-16 w-16 rounded-xl">
                  <AvatarImage src={getFileUrl((institution as any)?.logo)} className="rounded-xl object-cover" />
                  <AvatarFallback className="rounded-xl bg-amber-100 text-amber-700 text-xl font-bold">
                    {institution?.name?.charAt(0).toUpperCase() ?? <Building2 className="h-6 w-6" />}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 hidden items-center justify-center rounded-xl bg-black/40 group-hover:flex transition-opacity">
                  {updateLogo.isPending
                    ? <Loader2 className="h-5 w-5 animate-spin text-white" />
                    : <Camera className="h-5 w-5 text-white" />
                  }
                </div>
              </button>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleLogoChange}
                className="hidden"
              />
            </div>
            <div>
              <p className="text-sm font-medium text-stone-700">Institution Logo</p>
              <p className="text-xs text-stone-400 mt-0.5">Click to upload · JPEG, PNG, WebP</p>
            </div>
          </div>

          {/* Info form */}
          <form onSubmit={handleInfoSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Institution name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} disabled={updateInstitution.isPending} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Contact email</label>
                <Input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} disabled={updateInstitution.isPending} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">City</label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} disabled={updateInstitution.isPending} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Country</label>
                <Input value={country} onChange={(e) => setCountry(e.target.value)} disabled={updateInstitution.isPending} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-stone-700">Website</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <Input className="pl-9" placeholder="https://..." value={website} onChange={(e) => setWebsite(e.target.value)} disabled={updateInstitution.isPending} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-stone-700">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={updateInstitution.isPending}
                rows={3}
                className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Describe your institution…"
              />
            </div>
            <button
              type="submit"
              disabled={updateInstitution.isPending}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {updateInstitution.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save changes
            </button>
          </form>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Mail className="h-4 w-4 shrink-0 text-stone-400" />
              <div className="min-w-0">
                <p className="text-xs text-stone-400">Email address</p>
                <p className="text-sm font-medium text-stone-800 truncate">{user?.email}</p>
              </div>
            </div>
            {user?.is_email_verified ? (
              <span className="shrink-0 flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified
              </span>
            ) : (
              <span className="shrink-0 flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                <ShieldAlert className="h-3.5 w-3.5" />
                Unverified
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-stone-400" />
            <CardTitle className="text-base">Change Password</CardTitle>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-5">
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-stone-700">Current password</label>
              <Input type="password" placeholder="Enter current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} disabled={changePassword.isPending} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-stone-700">New password</label>
              <Input type="password" placeholder="At least 8 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} disabled={changePassword.isPending} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-stone-700">Confirm new password</label>
              <Input type="password" placeholder="Repeat new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={changePassword.isPending} />
            </div>
            {pwError && <p className="text-sm text-red-500">{pwError}</p>}
            <button
              type="submit"
              disabled={changePassword.isPending || !currentPassword || !newPassword || !confirmPassword}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {changePassword.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Update password
            </button>
          </form>
        </CardContent>
      </Card>

      {/* Sign Out */}
      <Card>
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-stone-800">Sign out</p>
              <p className="text-xs text-stone-400 mt-0.5">Sign out of your account on this device</p>
            </div>
            <button
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 disabled:opacity-50 transition-colors"
            >
              {logout.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
              Sign out
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
