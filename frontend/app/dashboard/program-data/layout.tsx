import { redirect } from "next/navigation";
import { isDeveloperProfile } from "@/lib/auth";
import { getCurrentUser } from "@/lib/server/queries";

/** Program data holds every scholar's self-reported forms: developer-only (real profile, not a view-as overlay). */
export default async function ProgramDataLayout({ children }: { children: React.ReactNode }) {
  const me = await getCurrentUser();
  if (!isDeveloperProfile(me?.realProfile ?? me?.profile ?? null)) {
    redirect("/dashboard");
  }
  return children;
}
