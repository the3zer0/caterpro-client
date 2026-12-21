import { PaymentResultClient } from "@/components/payment-result-client";

type PaymentFailedPageProps = Readonly<{
  searchParams: Promise<{ tx?: string | string[] }>;
}>;

export default async function PaymentFailedPage({
  searchParams,
}: PaymentFailedPageProps) {
  const query = await searchParams;
  const transactionId = Array.isArray(query.tx) ? query.tx[0] ?? "" : query.tx ?? "";
  return <PaymentResultClient transactionId={transactionId} />;
}
