import { OrderTracker } from "@/components/shop/OrderTracker";

export const metadata = { title: "Your order", robots: { index: false } };

export default function OrderPage() {
  return <OrderTracker />;
}
