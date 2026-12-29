import { trackOrder } from "@/lib/server/orders";

/** The token is long and random, so knowing it is what proves the order is yours. */
export async function GET(request, { params }) {
  const { token } = await params;
  const order = trackOrder(token);
  return Response.json(order ?? { error: "Not found" }, {
    status: order ? 200 : 404,
    headers: { "Cache-Control": "no-store" },
  });
}
