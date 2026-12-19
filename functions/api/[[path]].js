import seed from "../../data/gaps-seed.json";
import { handleGapApi } from "../_lib/gap-api.js";

export async function onRequest(context) {
  return handleGapApi(context.request, context.env, seed);
}
