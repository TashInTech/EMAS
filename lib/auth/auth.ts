import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { configureMongoDns } from "../mongodb-dns.js";
import connectMONGODB from "../mongodb.js";
import { CartModel } from "@/models/Cart";

const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("Missing MONGO_URI environment variable");
}

configureMongoDns();
const client = new MongoClient(mongoUri);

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
        await connectMONGODB();
        await CartModel.deleteMany({ userId: user.id });
      },
    },
  },
});