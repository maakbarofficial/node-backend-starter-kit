import { asyncHandler } from "../utils/asyncHandler.js"
import { APIResponse } from "../utils/APIResponse.js"

const healthCheck = asyncHandler(async (req, res) => {
  return APIResponse(res, null, "EMR Backend is working", 200);
});

export { healthCheck };
