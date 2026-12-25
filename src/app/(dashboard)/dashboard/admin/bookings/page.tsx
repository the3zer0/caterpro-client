import { AdminBookingsClient } from "@/components/admin-bookings-client";

type AdminBookingsPageProps = Readonly<{
  searchParams: Promise<{ booking?: string | string[] }>;
}>;

export default async function AdminBookingsPage({
  searchParams,
}: AdminBookingsPageProps) {
  const query = await searchParams;
  const bookingId = Array.isArray(query.booking)
    ? query.booking[0] ?? ""
    : query.booking ?? "";
  return <AdminBookingsClient initialBookingId={bookingId} key={bookingId} />;
}
