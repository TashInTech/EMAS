import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { configureMongoDns } from "../mongodb-dns.js";
import { CartModel } from "@/models/Cart";

declare global {
  var authMongoCache: {
    client: MongoClient | null;
    promise: Promise<MongoClient> | null;
  } | undefined;
}

const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("Missing MONGO_URI environment variable");
}

configureMongoDns();

const cached = globalThis.authMongoCache ?? { client: null, promise: null };
globalThis.authMongoCache = cached;

if (!cached.promise) {
  cached.promise = (async () => {
    const c = new MongoClient(mongoUri);
    await c.connect();
    return c;
  })().catch((error) => {
    cached.promise = null;
    throw error;
  });
}

const client = await cached.promise;

export const auth = betterAuth({
  database: mongodbAdapter(client.db(), { client }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
    nextCookies(),
  ],
  user: {
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        await CartModel.deleteMany({ userId: user.id });
      },
    },
  },
});