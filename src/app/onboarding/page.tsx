import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOnboardingState } from "@/lib/onboarding";
import { listAcademicSystems, listSubjects } from "@/lib/content";
import { createClient } from "@/utils/supabase/server";
import { OnboardingWizard } from "./onboarding-wizard";

export const metadata: Metadata = { title: "Bienvenue" };

interface GradeOption {
  id: string;
  code: string;
  name: string;
  academic_system_id: string;
}
interface BranchOption {
  id: string;
  code: string;
  name: string;
  grade_id: string;
}

async function listAllGrades(): Promise<GradeOption[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("grades").select("id, code, name, academic_system_id").order("sort_order");
  return data ?? [];
}

async function listAllBranches(): Promise<BranchOption[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("branches").select("id, code, name, grade_id").order("sort_order");
  return data ?? [];
}

export default async function OnboardingPage() {
  const user = await requireUser("/onboarding");
  if (user.profile?.onboardingCompleted) {
    redirect("/dashboard");
  }

  const [state, academicSystems, grades, branches, subjects] = await Promise.all([
    getOnboardingState(user.id),
    listAcademicSystems(),
    listAllGrades(),
    listAllBranches(),
    listSubjects(),
  ]);

  return (
    <OnboardingWizard
      initialState={state}
      academicSystems={academicSystems}
      grades={grades}
      branches={branches}
      subjects={subjects}
      firstName={user.profile?.firstName ?? null}
    />
  );
}
