import { Shell } from "@/presentation/components/layout/Shell";
import { RoleTemplateList } from "@/features/role-templates/presentation/RoleTemplateList";

export default function RoleTemplatesPage() {
  return (
    <Shell>
      <div className="space-y-6">
        <section>
          <h2 className="section-label mb-4">Role templates</h2>
          <RoleTemplateList />
        </section>
      </div>
    </Shell>
  );
}
