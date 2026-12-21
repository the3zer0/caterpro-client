import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

const handleAuthRequest = async (request: Request) =>
  (await getAuth()).handler(request);

export const { GET, POST, PATCH, PUT, DELETE } =
  toNextJsHandler(handleAuthRequest);
