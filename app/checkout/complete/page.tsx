import { PaymentResult } from "@/components/marketplace/payment-result";

type PageProps = { searchParams: Promise<{ reference?: string }> };

export const instant = false;

export default async function CheckoutCompletePage({ searchParams }: PageProps) {
  const { reference = "" } = await searchParams;
  return <PaymentResult reference={reference} />;
}
