import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/auth";
import { configureMongoDns } from "@/lib/mongodb-dns.js";

const handlers = toNextJsHandler(auth);

export function GET(request: Request) {
	configureMongoDns();
	return handlers.GET(request);
}

export function POST(request: Request) {
	configureMongoDns();
	return handlers.POST(request);
}
