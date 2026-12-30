import { auth } from "@/server/auth"; // path to your auth file
import { toNextJsHandler } from "better-auth/next-js";

const notConfigured = () => new Response(null, { status: 404 });

export const { POST, GET } = auth
  ? toNextJsHandler(auth)
  : { POST: notConfigured, GET: notConfigured };
