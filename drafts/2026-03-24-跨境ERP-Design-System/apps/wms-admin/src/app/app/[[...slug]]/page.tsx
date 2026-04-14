import { notFound, redirect } from "next/navigation";

import { NoPermissionState } from "@/components/page/feedback-states";
import { PageRenderer } from "@/components/page/page-renderer";
import { getServerSession } from "@/lib/auth";
import { hasPermission } from "@/lib/navigation";
import { resolvePageDefinition } from "@/lib/page-definitions";

export default async function AppPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;

  if (!slug?.length) {
    redirect("/app/inventory/current");
  }

  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const schema = resolvePageDefinition(slug);
  if (!schema) {
    notFound();
  }

  if (!hasPermission(schema.permission, session.role)) {
    return <NoPermissionState />;
  }

  return <PageRenderer _schema={schema} />;
}
