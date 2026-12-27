import seed from "../../data/gaps-seed.json";
import { handleGapApi } from "../_lib/gap-api.js";
import { handleInquiryApi } from "../_lib/inquiry-api.js";

export async function onRequest(context) {
  const inquiry = await handleInquiryApi(context.request, context.env);
  if (inquiry) return inquiry;
  return handleGapApi(context.request, context.env, seed);
}
