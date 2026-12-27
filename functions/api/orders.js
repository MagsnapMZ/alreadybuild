import { handleOrdersApi } from "../_lib/orders-api.js";

export async function onRequest(context) {
  const response = await handleOrdersApi(context.request, context.env);
  return response || new Response(JSON.stringify({ error: "not_found" }), {
    status: 404,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
