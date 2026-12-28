import seed from "../../data/gaps-seed.json" with { type: "json" };
import { handleGapApi } from "../_lib/gap-api.js";
import { handleGiveawayApi } from "../_lib/giveaway-api.js";
import { handleInquiryApi } from "../_lib/inquiry-api.js";
import { handleOrdersApi } from "../_lib/orders-api.js";

export async function onRequest(context) {
  const orders = await handleOrdersApi(context.request, context.env);
  if (orders) return orders;
  const giveaway = await handleGiveawayApi(context.request, context.env);
  if (giveaway) return giveaway;
  const inquiry = await handleInquiryApi(context.request, context.env);
  if (inquiry) return inquiry;
  return handleGapApi(context.request, context.env, seed);
}
