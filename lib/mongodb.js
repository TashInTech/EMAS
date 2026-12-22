import mongoose from "mongoose";
import { configureMongoDns } from "./mongodb-dns.js";

const cached = globalThis.mongooseCache ?? { conn: null, promise: null };
globalThis.mongooseCache = cached;

const connectMONGODB = async () => {
    configureMongoDns();
    const uri = process.env.MONGO_URI;

    if (!uri) {
        throw new Error("Missing MONGO_URI environment variable");
    }

    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(uri).catch((error) => {
            cached.promise = null;
            throw error;
        });
    }

    cached.conn = await cached.promise;
    return cached.conn;
};

export default connectMONGODB;