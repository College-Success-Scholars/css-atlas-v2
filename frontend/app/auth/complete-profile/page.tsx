import { CompleteProfileForm } from "@/components/auth/complete-profile-form";
import { TutorProfileForm } from "@/components/auth/tutor-profile-form";
import { getTutorInvite } from "@/lib/server/data";
import { getCurrentUser } from "@/lib/server/queries";
import { redirect } from "next/navigation";

export default async function CompleteProfilePage() {
  const me = await getCurrentUser().catch(() => null);

  if (!me?.user?.id) {
    redirect("/auth/login");
  }

  // Prefer realProfile (developers) so an existing account is not stuck on this
  // form when the effective overlay is empty.
  if (me.realProfile ?? me.profile) {
    redirect("/dashboard");
  }

  // A tutor's email is on the tutor list; they confirm their name instead of giving a Scholar ID.
  // A failed lookup falls back to the scholar form rather than blocking sign-up.
  const { tutor } = await getTutorInvite().catch(() => ({ tutor: null }));

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-md">
        {tutor ? (
          <TutorProfileForm firstName={tutor.first_name} lastName={tutor.last_name} />
        ) : (
          <CompleteProfileForm />
        )}
      </div>
    </div>
  );
}
