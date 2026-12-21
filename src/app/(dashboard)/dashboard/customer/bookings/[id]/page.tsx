import { CustomerBookingDetailClient } from "@/components/customer-booking-detail-client";

type CustomerBookingPageProps = Readonly<{
  params: Promise<{ id: string }>;
}>;

export default async function CustomerBookingDetailPage({
  params,
}: CustomerBookingPageProps) {
  const { id } = await params;
  return <CustomerBookingDetailClient id={id} />;
}
