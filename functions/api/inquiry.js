import { handleInquiryApi } from "../_lib/inquiry-api.js";

export async function onRequest(context) {
  const response = await handleInquiryApi(context.request, context.env);
  return response || new Response(JSON.stringify({ error: "not_found" }), {
    status: 404,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
