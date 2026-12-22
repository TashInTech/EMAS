import { getApprovedListings } from "@/lib/marketplace/database";
import { categoryLabels, type Listing } from "@/lib/marketplace/types";
import { getCurrentSession } from "@/lib/auth/authorization";
import connectMONGODB from "@/lib/mongodb.js";
import { OrderModel } from "@/models/Order";

function summarizeListings(listings: Listing[]) {
  return listings.slice(0, 30).map((listing) => ({
    id: listing.id,
    title: listing.title,
    category: categoryLabels[listing.category],
    price: listing.priceUGX,
    caption: listing.summary,
    seller: listing.sellerName,
    contact: listing.sellerPhone,
  }));
}

function summarizeOrders(orders: Array<{
  _id: string;
  paymentStatus: string;
  orderStatus: string;
  totalUGX: number;
  createdAt: string;
  buyer: { name: string; phone: string };
  items: Array<{ title: string; quantity: number }>;
}>) {
  return orders.map((order) => ({
    id: order._id,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    totalUGX: order.totalUGX,
    createdAt: order.createdAt,
    buyer: order.buyer,
    itemCount: order.items.length,
    items: order.items.map((i) => i.title),
  }));
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 100) ?? "";
  if (!query) return Response.json({ listings: [], categories: [], contacts: [] });

  const all = await getApprovedListings();
  const normalizedQuery = query.toLocaleLowerCase("en-US");
  const terms = normalizedQuery.split(/\s+/).filter((term) => term.length > 1);
  const matches = all.filter((listing) => {
    const haystack = `${listing.title} ${listing.summary} ${categoryLabels[listing.category]} ${listing.originLabel ?? ""} ${listing.sellerName ?? ""} ${listing.sellerPhone ?? ""}`.toLocaleLowerCase("en-US");
    return haystack.includes(normalizedQuery) || terms.some((term) => haystack.includes(term));
  }).slice(0, 6);
  const categories = [...new Set(all.filter((listing) => {
    const label = categoryLabels[listing.category].toLocaleLowerCase("en-US");
    return label.includes(normalizedQuery) || terms.some((term) => label.includes(term));
  }).map((listing) => listing.category))];

  const seenPhones = new Set<string>();
  const contacts: Array<{ name: string; phone: string }> = [];
  for (const listing of matches) {
    const phone = listing.sellerPhone?.trim();
    if (!phone || seenPhones.has(phone)) continue;
    seenPhones.add(phone);
    contacts.push({ name: listing.sellerName || "EMAS seller", phone });
    if (contacts.length >= 4) break;
  }
  if (contacts.length === 0 && /contact|call|whatsapp|phone|help|support|emas/i.test(query)) {
    contacts.push({ name: "EMAS support", phone: "+256759258767" });
  }

  return Response.json({ listings: matches, categories, contacts }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  const role = session ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (role !== "admin") return Response.json({ error: "Admin access required." }, { status: 403 });

  const { question } = await request.json() as { question?: string };
  const prompt = String(question ?? "").trim().slice(0, 600);
  if (!prompt) return Response.json({ error: "Type a question first." }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "Search help is not configured right now." }, { status: 503 });

  await connectMONGODB();
  const listings = await getApprovedListings();
  const orders = await OrderModel.find({}).sort({ createdAt: -1 }).limit(200).lean().exec();

  const inventory = summarizeListings(listings);
  const orderSummary = summarizeOrders(orders as Array<{
    _id: string;
    paymentStatus: string;
    orderStatus: string;
    totalUGX: number;
    createdAt: string;
    buyer: { name: string; phone: string };
    items: Array<{ title: string; quantity: number }>;
  }>);

  const paidCount = orderSummary.filter((o) => o.paymentStatus === "paid").length;
  const pendingCount = orderSummary.filter((o) => o.paymentStatus === "pending").length;
  const totalRevenue = orderSummary.filter((o) => o.paymentStatus === "paid").reduce((sum, o) => sum + o.totalUGX, 0);

  const model = "gemini-3-flash-preview";
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You are EMAS marketplace admin support. Answer concisely using only the supplied live listing and order data. For order questions, you can state exact counts and totals from the order data (e.g. paid count, pending count, total revenue). When recommending products, give their exact title, category, price when present, and seller contact only when the listing contains it. If the data does not answer the question, say so plainly. Do not invent stock, prices, contacts, vehicle condition, provenance, policies, or transaction promises. Never claim payment is completed unless the order data shows paymentStatus as paid." }] },
        contents: [{ role: "user", parts: [{ text: `LIVE MARKETPLACE LISTINGS:\n${JSON.stringify(inventory)}\n\nLIVE ORDERS (last 200):\n${JSON.stringify(orderSummary)}\n\nORDER STATS:\n- Paid orders: ${paidCount}\n- Pending orders: ${pendingCount}\n- Total paid revenue (UGX): ${totalRevenue}\n\nADMIN QUESTION:\n${prompt}` }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1024,
          thinkingConfig: { thinkingLevel: "low" },
        },
      }),
      cache: "no-store",
    });
    const data = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
      error?: { message?: string };
    };
    if (!response.ok) return Response.json({ error: "Search help is temporarily unavailable." }, { status: 502 });
    const answer = data.candidates?.[0]?.content?.parts
      ?.filter((part) => !part.thought && typeof part.text === "string")
      .map((part) => part.text ?? "")
      .join(" ")
      .trim();
    return Response.json({ answer: answer || "I couldn’t find an answer from the current data. Try rephrasing your question." }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ error: "Search help is temporarily unavailable." }, { status: 502 });
  }
}