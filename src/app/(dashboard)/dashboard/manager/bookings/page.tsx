import { ManagerBookingsClient } from "@/components/manager-bookings-client";

type ManagerBookingsPageProps = Readonly<{
  searchParams: Promise<{ booking?: string | string[] }>;
}>;

export default async function ManagerBookingsPage({
  searchParams,
}: ManagerBookingsPageProps) {
  const query = await searchParams;
  const bookingId = Array.isArray(query.booking)
    ? query.booking[0] ?? ""
    : query.booking ?? "";
  return <ManagerBookingsClient initialBookingId={bookingId} key={bookingId} />;
}
