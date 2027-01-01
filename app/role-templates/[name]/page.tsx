import { Suspense } from "react";
import { Shell } from "@/presentation/components/layout/Shell";
import { RoleTemplateEditor } from "@/features/role-templates/presentation/RoleTemplateEditor";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function RoleTemplatePage({ params }: PageProps) {
  const { name } = await params;
  return (
    <Shell>
      <Suspense>
        <RoleTemplateEditor name={decodeURIComponent(name)} />
      </Suspense>
    </Shell>
  );
}
