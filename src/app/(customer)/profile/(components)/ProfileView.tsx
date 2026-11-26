"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Bell,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Mail,
  Phone,
  PoundSterling,
  ShoppingBag,
  Star,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { ErrorState } from "@/components/shared/ErrorState";
import { InputField } from "@/components/shared/InputField";
import { NotificationPreferencesFields } from "@/components/shared/NotificationPreferencesFields";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { publicRoutes } from "@/lib/routes/routes";
import { scrollToFirstError } from "@/lib/utils";
import {
  changePasswordSchema,
  deleteAccountSchema,
  updateProfileSchema,
  type ChangePasswordFormData,
  type DeleteAccountFormData,
  type UpdateProfileFormData,
} from "@/modules/zod/profile.model";
import { useChangePassword } from "@/services/auth/mutations";
import {
  useDeleteAccount,
  useUpdateUserPreferences,
  useUpdateUserProfile,
} from "@/services/user/mutations";
import {
  useGetUserPreferences,
  useGetUserProfile,
  useGetUserStats,
} from "@/services/user/queries";
import type { IUserProfile } from "@/services/user/types";

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-24 w-full rounded-lg" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-72 w-full rounded-lg" />
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    </div>
  );
}

function ProfileDetailsForm({ profile }: { profile: IUserProfile }) {
  const updateProfileMutation = useUpdateUserProfile();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    mode: "onChange",
    defaultValues: {
      name: profile.name,
      phone: profile.phone ?? "",
    },
  });

  const isPending = isSubmitting || updateProfileMutation.isPending;

  const onSubmit = (data: UpdateProfileFormData) => {
    updateProfileMutation.mutate({
      name: data.name.trim(),
      phone: data.phone?.trim() ?? "",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Personal Information</CardTitle>
            <CardDescription>
              Update your display name and contact phone number.
            </CardDescription>
          </div>
          {profile.isEmailVerified ? (
            <Badge variant="success">Verified Email</Badge>
          ) : (
            <Badge variant="warning">Unverified</Badge>
          )}
        </div>
      </CardHeader>

      <form
        id="profile-details-form"
        onSubmit={handleSubmit(onSubmit, () =>
          scrollToFirstError("profile-details-form"),
        )}
      >
        <CardContent className="space-y-4">
          <InputField
            id="profile-email"
            label="Email Address"
            value={profile.email}
            disabled
            leftIcon={<Mail className="size-4" />}
            hint="Email address cannot be changed."
          />

          <InputField
            id="profile-name"
            label="Full Name *"
            placeholder="Your full name"
            maxLength={100}
            disabled={isPending}
            leftIcon={<UserIcon className="size-4" />}
            error={errors.name?.message}
            {...register("name")}
          />

          <InputField
            id="profile-phone"
            type="tel"
            label="Phone Number"
            placeholder="+44 7700 900077"
            maxLength={20}
            disabled={isPending}
            leftIcon={<Phone className="size-4" />}
            error={errors.phone?.message}
            {...register("phone")}
          />
        </CardContent>

        <CardFooter className="border-t border-border pt-4">
          <Button
            type="submit"
            variant="cta"
            disabled={isPending || !isDirty}
          >
            {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
            Save Changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function ChangePasswordCard() {
  const changePasswordMutation = useChangePassword();
  const [showCurrent, setShowCurrent] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const isPending = isSubmitting || changePasswordMutation.isPending;

  const onSubmit = (data: ChangePasswordFormData) => {
    changePasswordMutation.mutate(
      {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      },
      {
        onSuccess: () => {
          reset();
        },
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-primary" />
          <div>
            <CardTitle className="text-base">Change Password</CardTitle>
            <CardDescription>
              Use a strong password between 8 and 72 characters.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <form
        id="change-password-form"
        onSubmit={handleSubmit(onSubmit, () =>
          scrollToFirstError("change-password-form"),
        )}
      >
        <CardContent className="space-y-4">
          <InputField
            id="current-password"
            type={showCurrent ? "text" : "password"}
            label="Current Password *"
            autoComplete="current-password"
            disabled={isPending}
            error={errors.currentPassword?.message}
            rightIcon={
              <button
                type="button"
                aria-label={showCurrent ? "Hide password" : "Show password"}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
                onClick={() => setShowCurrent((prev) => !prev)}
              >
                {showCurrent ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
            {...register("currentPassword")}
          />

          <InputField
            id="new-password"
            type={showNew ? "text" : "password"}
            label="New Password *"
            autoComplete="new-password"
            disabled={isPending}
            error={errors.newPassword?.message}
            rightIcon={
              <button
                type="button"
                aria-label={showNew ? "Hide password" : "Show password"}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
                onClick={() => setShowNew((prev) => !prev)}
              >
                {showNew ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
            {...register("newPassword")}
          />

          <InputField
            id="confirm-new-password"
            type={showNew ? "text" : "password"}
            label="Confirm New Password *"
            autoComplete="new-password"
            disabled={isPending}
            error={errors.confirmNewPassword?.message}
            {...register("confirmNewPassword")}
          />
        </CardContent>

        <CardFooter className="border-t border-border pt-4">
          <Button type="submit" variant="outline" disabled={isPending}>
            {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
            Update Password
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function DeleteAccountDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const deleteAccountMutation = useDeleteAccount();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DeleteAccountFormData>({
    resolver: zodResolver(deleteAccountSchema),
    mode: "onChange",
    defaultValues: { confirmText: "" },
  });

  const isPending = isSubmitting || deleteAccountMutation.isPending;

  const onSubmit = () => {
    deleteAccountMutation.mutate(undefined, {
      onSuccess: () => {
        reset();
        onOpenChange(false);
        router.replace(publicRoutes.login);
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-5" />
            Delete Your Account?
          </DialogTitle>
          <DialogDescription>
            This permanently anonymizes your profile, clears your saved addresses
            and cart, and signs you out. Past order records remain for
            accounting compliance.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <InputField
            id="delete-confirm-text"
            label='Type "DELETE" to confirm'
            placeholder="DELETE"
            disabled={isPending}
            error={errors.confirmText?.message}
            {...register("confirmText")}
          />

          <DialogFooter className="bg-modal-footer -mx-6 -mb-6 mt-2 rounded-b-lg border-t border-border px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : null}
              Delete Account
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ProfileView() {
  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
    error: profileErrObj,
    refetch: refetchProfile,
  } = useGetUserProfile(true);
  const { data: stats } = useGetUserStats(true);
  const { data: prefs, isLoading: prefsLoading } = useGetUserPreferences(true);

  const updatePrefsMutation = useUpdateUserPreferences();
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  return (
    <main className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your contact details, password, notification preferences, and account settings."
      />

      {profileLoading ? (
        <ProfileSkeleton />
      ) : profileError || !profile ? (
        <ErrorState
          title="Could not load profile"
          message={profileErrObj?.message ?? "Unable to load your account."}
          onRetry={() => refetchProfile()}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Total Orders</CardDescription>
                  <ShoppingBag className="size-4 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  {stats?.totalOrders ?? profile.totalOrders}
                </CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Total Spent</CardDescription>
                  <PoundSterling className="size-4 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  £{stats?.totalSpent ?? profile.totalSpent}
                </CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Avg Review Rating</CardDescription>
                  <Star className="size-4 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  {stats && stats.avgRating > 0
                    ? `${stats.avgRating.toFixed(1)} / 5`
                    : "—"}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ProfileDetailsForm key={profile.updatedAt} profile={profile} />
            <ChangePasswordCard />
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="size-4 text-primary" />
                <div>
                  <CardTitle className="text-base">
                    Notification Preferences
                  </CardTitle>
                  <CardDescription>
                    Control how you receive order updates and alerts.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <NotificationPreferencesFields
                preferences={prefs}
                isLoading={prefsLoading}
                isPending={updatePrefsMutation.isPending}
                onUpdate={(payload) => updatePrefsMutation.mutate(payload)}
              />
            </CardContent>
          </Card>

          <Card className="border-destructive/30">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base text-destructive">
                  Delete Account
                </CardTitle>
                <CardDescription>
                  Permanently deactivate and anonymize your customer account.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="size-4" />
                Delete Account
              </Button>
            </CardHeader>
          </Card>

          <DeleteAccountDialog open={deleteOpen} onOpenChange={setDeleteOpen} />
        </div>
      )}
    </main>
  );
}
