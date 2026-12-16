import { ProgramEditRoute } from "@/components/admin/entity-edit-routes";

export default async function ProgramEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProgramEditRoute id={id} />;
}
