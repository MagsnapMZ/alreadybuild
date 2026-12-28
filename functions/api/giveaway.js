import { handleGiveawayApi } from "../_lib/giveaway-api.js";

export async function onRequest(context) {
  const response = await handleGiveawayApi(context.request, context.env);
  return response || new Response(JSON.stringify({ error: "not_found" }), {
    status: 404,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
