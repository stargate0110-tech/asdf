import ProjectBoard from "@/components/ProjectBoard";
import { createClient } from "@/lib/supabase-server";
import type { Project } from "@/lib/types";

export default async function Home() {
  const hasEnv =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  let projects: Project[] = [];
  let userId: string | null = null;
  let userEmail: string | null = null;

  if (hasEnv) {
    const supabase = await createClient();

    const [{ data: userData }, { data: projectData }] = await Promise.all([
      supabase.auth.getUser(),
      supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false })
    ]);

    userId = userData.user?.id ?? null;
    userEmail = userData.user?.email ?? null;
    projects = projectData ?? [];
  }

  return (
    <ProjectBoard
      initialProjects={projects}
      initialUserId={userId}
      initialUserEmail={userEmail}
      isConfigured={hasEnv}
    />
  );
}
