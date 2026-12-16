import { ReportDetailRoute } from "@/components/reports/report-detail-route";

interface Props { params: Promise<{ id: string }> }

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  return <ReportDetailRoute id={id} role="student" />;
}
