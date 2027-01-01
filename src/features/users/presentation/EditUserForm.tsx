"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUser, useUpdateUser } from "@/presentation/hooks/useUsers";
import { useIsOwner } from "@/presentation/hooks/useIsOwner";
import { useCreateUserFormOptions } from "@/presentation/hooks/useCreateUserFormOptions";
import { useToast } from "@/presentation/providers/ToastProvider";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";
import { ImageUploadField } from "@/presentation/components/upload/ImageUploadField";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { AppLoader } from "@/presentation/components/loader";
import {
  optionalText,
  optionalUrl,
  updateUserSchema,
  USER_PREFERRED_LANGUAGES,
  type UpdateUserFormData,
} from "./user-form-schema";

const REDIRECT_DELAY_MS = 1500;

function toPreferredLanguage(
  value?: string | null,
): UpdateUserFormData["preferredLanguage"] {
  const normalized = value?.trim().toUpperCase();
  return normalized === "MY" ? "MY" : "EN";
}

export function EditUserForm({ userId }: { userId: string }) {
  const router = useRouter();
  const { data: user, isLoading, error } = useUser(userId);
  const updateUser = useUpdateUser();
  const { data: options } = useCreateUserFormOptions();
  const toast = useToast();
  const [showSuccess, setShowSuccess] = useState(false);
  const form = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
      phoneNumber: "",
      avatarUrl: "",
      jobTitle: "",
      preferredLanguage: "EN",
      roleId: "",
      branchId: "",
    },
  });
  const isOwner = useIsOwner();
  const { data: session } = useSession();
  const isSelf = Boolean(session?.user?.id) && session?.user?.id === userId;
  const roles = (options?.roles ?? []).filter(
    (r) => (!user?.tenantId || r.tenantId === user.tenantId) && (isOwner || !r.isOwner),
  );
  const branches = (options?.branches ?? []).filter(
    (b) => !user?.tenantId || b.tenantId === user.tenantId,
  );

  useEffect(() => {
    if (!user) return;
    form.reset({
      email: user.email ?? "",
      password: "",
      fullName: user.fullName,
      phoneNumber: user.phoneNumber ?? "",
      avatarUrl: user.avatarUrl ?? "",
      jobTitle: user.jobTitle ?? "",
      preferredLanguage: toPreferredLanguage(user.preferredLanguage),
      roleId: user.roleId ?? "",
      branchId: user.branchId ?? "",
    });
  }, [user, form]);

  const onSubmit = (data: UpdateUserFormData) => {
    setShowSuccess(false);
    const payload = {
      email: optionalText(data.email),
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      avatarUrl: optionalUrl(data.avatarUrl),
      jobTitle: data.jobTitle,
      preferredLanguage: data.preferredLanguage,
      ...(data.password ? { password: data.password } : {}),
      ...(data.roleId &&
      (data.roleId !== (user?.roleId ?? "") || data.branchId !== (user?.branchId ?? ""))
        ? { roleId: data.roleId, branchId: data.branchId || null }
        : {}),
    };
    updateUser.mutate(
      { id: userId, data: payload },
      {
        onSuccess: () => {
          toast.success("User updated.");
          form.reset(form.getValues());
          setShowSuccess(true);
          setTimeout(() => router.push(`/users/${userId}`), REDIRECT_DELAY_MS);
        },
        onError: () => toast.error("Failed to update user."),
      },
    );
  };

  if (isLoading)
    return <AppLoader fullScreen={false} size="sm" message="Loading..." />;
  if (error || !user)
    return (
      <div className="space-y-4">
        <p className="text-red-500">User not found.</p>
        <Link href="/users">
          <Button variant="outline">Back to Users</Button>
        </Link>
      </div>
    );

  if (user.isOwner && !isOwner)
    return (
      <div className="space-y-4">
        <p className="text-muted">Only an Owner can change an Owner account.</p>
        <Link href={`/users/${userId}`}>
          <Button variant="outline">Back to user</Button>
        </Link>
      </div>
    );

  const errors = form.formState.errors;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/users/${userId}`}>
          <Button variant="ghost" size="icon" aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="panel-header text-xl tracking-tight">Edit user</h1>
      </div>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4 max-w-2xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="fullName">Full name *</Label>
            <Input id="fullName" {...form.register("fullName")} />
            {errors.fullName && (
              <p className="text-sm text-red-600">{errors.fullName.message}</p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...form.register("email")} />
            {errors.email && (
              <p className="text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">New password (leave blank to keep the current one)</Label>
            <Input
              id="password"
              type="password"
              {...form.register("password")}
              placeholder="At least 8 characters"
            />
            {errors.password && (
              <p className="text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="phoneNumber">Phone *</Label>
            <Input id="phoneNumber" {...form.register("phoneNumber")} />
            {errors.phoneNumber && (
              <p className="text-sm text-red-600">
                {errors.phoneNumber.message}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="jobTitle">Job title *</Label>
            <Input id="jobTitle" {...form.register("jobTitle")} />
            {errors.jobTitle && (
              <p className="text-sm text-red-600">{errors.jobTitle.message}</p>
            )}
          </div>
        </div>
        <Controller
          control={form.control}
          name="avatarUrl"
          render={({ field }) => (
            <ImageUploadField
              id="avatarUrl"
              label="Avatar"
              value={field.value}
              onChange={field.onChange}
              folder="users"
              error={errors.avatarUrl?.message}
            />
          )}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="roleId">Role</Label>
            <Controller
              control={form.control}
              name="roleId"
              render={({ field }) => (
                <Select value={field.value || undefined} onValueChange={field.onChange} disabled={isSelf}>
                  <SelectTrigger id="roleId">
                    <SelectValue placeholder={user.roleName ?? "Select role"} />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="branchId">Branch</Label>
            <Controller
              control={form.control}
              name="branchId"
              render={({ field }) => (
                <Select
                  value={field.value || "__all__"}
                  onValueChange={(value) => field.onChange(value === "__all__" ? "" : value)}
                  disabled={isSelf}
                >
                  <SelectTrigger id="branchId">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__all__">All branches</SelectItem>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          {isSelf ? (
            <p className="text-xs text-muted sm:col-span-2">
              You can&apos;t change your own role or branch. Ask someone else who can edit users.
            </p>
          ) : null}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="preferredLanguage">Preferred language *</Label>
          <Controller
            control={form.control}
            name="preferredLanguage"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="preferredLanguage">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {USER_PREFERRED_LANGUAGES.map((language) => (
                    <SelectItem key={language} value={language}>
                      {language}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.preferredLanguage && (
            <p className="text-sm text-red-600">
              {errors.preferredLanguage.message}
            </p>
          )}
        </div>
        {showSuccess && (
          <p className="text-sm text-green-600 font-medium">
            User updated successfully. Redirecting...
          </p>
        )}
        {updateUser.isError && (
          <p className="text-sm text-red-600">Failed to update user.</p>
        )}
        <div className="flex gap-2">
          <Button type="submit" disabled={updateUser.isPending}>
            {updateUser.isPending ? "Saving..." : "Save changes"}
          </Button>
          <Link href={`/users/${userId}`}>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
