import { StudentEditRoute } from "@/components/admin/entity-edit-routes";

interface Props { params: Promise<{ id: string }> }

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <StudentEditRoute id={id} />;
}
