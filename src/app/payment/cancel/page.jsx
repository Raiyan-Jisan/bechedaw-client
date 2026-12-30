import PaymentCancelClient from "./PaymentCancelClient";

export const dynamic = "force-dynamic";

export default async function PaymentCancelPage({ searchParams }) {
  const params = await searchParams;
  const orderId = Array.isArray(params?.orderId) ? params.orderId[0] : params?.orderId || "";
  return <PaymentCancelClient orderId={orderId} />;
}
