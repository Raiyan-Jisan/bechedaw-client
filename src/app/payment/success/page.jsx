import PaymentVerification from "./PaymentVerification";

export const dynamic = "force-dynamic";

export default async function PaymentSuccessPage({ searchParams }) {
  const params = await searchParams;
  const sessionId = Array.isArray(params?.session_id) ? params.session_id[0] : params?.session_id || "";
  return <PaymentVerification sessionId={sessionId} />;
}
