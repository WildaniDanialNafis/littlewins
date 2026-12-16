import { ReportEditRoute } from "@/components/reports/report-edit-route";

interface Props { params: Promise<{ id: string }> }

export default async function ReportEditPage({ params }: Props) {
  const { id } = await params;
  return <ReportEditRoute id={id} role="teacher" />;
}
