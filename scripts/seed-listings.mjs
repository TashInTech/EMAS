import fs from "node:fs";
import path from "node:path";
import dns from "node:dns";
import mongoose from "mongoose";

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, ".env");

if (fs.existsSync(ENV_PATH)) {
  for (const line of fs.readFileSync(ENV_PATH, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=(.*)$/);
    if (!match) continue;
    const key = match[1];
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) throw new Error("Missing MONGO_URI in .env");

const mongoDns = (process.env.MONGO_DNS_SERVERS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
if (mongoDns.length) dns.setServers(mongoDns);

const DEFAULT_SELLER = {
  sellerName: "EMAS Motors Uganda",
  sellerPhone: "+256759258767",
  sellerType: "owner",
};

const catalog = [
  { title: "Toyota Land Cruiser Prado", category: "cars", folder: "cars", file: "Toyota Landcruiser prado.jpeg", imageAlt: "White Toyota Land Cruiser Prado shown outside a showroom", caption: "A spacious SUV suited to family trips and long-distance travel.", priceUGX: 135000000, originLabel: "Japan" },
  { title: "Mercedes-Benz GLE", category: "cars", folder: "cars", file: "Mercedes Benz GLE.jpeg", imageAlt: "Black Mercedes-Benz GLE SUV", caption: "A premium SUV with a distinctive modern profile.", priceUGX: 280000000, originLabel: "Germany" },
  { title: "Toyota Hilux Double Cabin", category: "cars", folder: "cars", file: "Toyota Hilux Double Cabin.jpeg", imageAlt: "Silver Toyota Hilux double-cabin pickup truck", caption: "A double-cabin pickup for work and everyday driving.", priceUGX: 125000000, originLabel: "Japan" },
  { title: "BMW X5", category: "cars", folder: "cars", file: "BMW-X5.jpeg", imageAlt: "Silver BMW X5 SUV", caption: "A versatile luxury SUV with a bold road presence.", priceUGX: 155000000, originLabel: "Germany" },
  { title: "Toyota TX", category: "cars", folder: "cars", file: "Toyota tx.jpeg", imageAlt: "Toyota TX pickup shown against a plain background", caption: "A rugged Toyota pickup ready for work and everyday journeys.", priceUGX: 110000000, originLabel: "Popular" },

  { title: "Bajaj Boxer", category: "motorcycles", folder: "motocycles", file: "Bajaj Boxer.jpeg", imageAlt: "Black Bajaj Boxer commuter motorcycle", caption: "A practical commuter motorcycle for everyday journeys.", priceUGX: 5500000, originLabel: "India" },
  { title: "Yamaha Sport Motorcycle", category: "motorcycles", folder: "motocycles", file: "Yamaha Sport Mortocycle.jpeg", imageAlt: "Yamaha sport motorcycle beside a red wall", caption: "A sporty motorcycle with a sharp, athletic design.", priceUGX: 12500000, originLabel: "Japan" },
  { title: "Honda Commuter Motorcycle", category: "motorcycles", folder: "motocycles", file: "Honda Commuter Motorcycle.jpeg", imageAlt: "Black Honda commuter motorcycle", caption: "A commuter motorcycle designed for nimble city travel.", priceUGX: 6800000, originLabel: "Japan" },
  { title: "TVS Apache", category: "motorcycles", folder: "motocycles", file: "TVS Apache.jpeg", imageAlt: "Red TVS Apache sport motorcycle", caption: "A red sport motorcycle with an energetic street look.", priceUGX: 11500000, originLabel: "India" },

  { title: "Mountain Bike", category: "bicycles", folder: "bicycles", file: "Mountain Bikes.jpeg", imageAlt: "Black mountain bicycle with knobby tyres", caption: "A mountain bicycle built for trails and varied terrain.", priceUGX: 850000, originLabel: "Popular" },
  { title: "Road Bicycle", category: "bicycles", folder: "bicycles", file: "ROAD Bicycle.jpeg", imageAlt: "Red road bicycle with drop handlebars", caption: "A lightweight road-style bicycle with drop handlebars.", priceUGX: 1200000, originLabel: "Road ready" },
  { title: "BMX Bicycle", category: "bicycles", folder: "bicycles", file: "Bmx Bicycle.jpeg", imageAlt: "Black BMX bicycle with thick tyres", caption: "A compact BMX bicycle with a sturdy frame and wide tyres.", priceUGX: 650000, originLabel: "Great find" },
  { title: "Electric Bicycle", category: "bicycles", folder: "bicycles", file: "Electric Bicycle.jpeg", imageAlt: "Electric bicycle with a battery and city-style frame", caption: "An electric bicycle for comfortable city commuting.", priceUGX: 4800000, originLabel: "City ready" },

  { title: "Passenger Tuk-tuk", category: "tuktuks", folder: "tuktuk", file: "Bajaj RE Passenger Tuk-tuk.jpeg", imageAlt: "Yellow passenger auto rickshaw shown on a plain background", caption: "A three-wheeled passenger vehicle for local transport.", priceUGX: 22000000, originLabel: "India" },
  { title: "Light Blue Passenger Tuk-tuk", category: "tuktuks", folder: "tuktuk", file: "Piaggio Ape.jpeg", imageAlt: "Three-wheeled passenger vehicle shown on a plain background", caption: "A compact three-wheeled vehicle for passenger journeys.", priceUGX: 19500000, originLabel: "Italy" },
  { title: "Cargo Tuk-tuk", category: "tuktuks", folder: "tuktuk", file: "Bajaj Cargo Tuk-tuk.jpeg", imageAlt: "Blue three-wheeled cargo vehicle with an open rear bed", caption: "A three-wheeled cargo vehicle with a practical open bed.", priceUGX: 21000000, originLabel: "Cargo ready" },
  { title: "Passenger Auto Rickshaw", category: "tuktuks", folder: "tuktuk", file: "Passenger Auto Rickshow.jpeg", imageAlt: "Green passenger auto rickshaw parked outdoors", caption: "A passenger auto rickshaw suited to short local trips.", priceUGX: 18500000, originLabel: "Popular" },

  { title: "Complete Car Engine", category: "spareparts", folder: "spareparts", file: "Complete Car ENGINE.jpeg", imageAlt: "Automotive engine assembly on a white background", caption: "A complete automotive engine assembly.", priceUGX: 8500000, originLabel: "Popular" },
  { title: "Brake Discs and Pads", category: "spareparts", folder: "spareparts", file: "Brake Discs And Pads.jpeg", imageAlt: "Brake discs and pads arranged together", caption: "Brake discs and pads for vehicle maintenance.", priceUGX: 650000, originLabel: "Maintenance" },
  { title: "Alloy Wheels and Tyres", category: "spareparts", folder: "spareparts", file: "Alloy Wheels and Tyres.jpeg", imageAlt: "Silver alloy wheel fitted with a black tyre", caption: "An alloy wheel and tyre for a vehicle upgrade or replacement.", priceUGX: 2400000, originLabel: "Upgrade" },
  { title: "Automotive Headlights", category: "spareparts", folder: "spareparts", file: "Automative Headlights.jpeg", imageAlt: "Automotive headlight assembly on a white background", caption: "Automotive headlight assemblies for vehicle lighting.", priceUGX: 900000, originLabel: "Lighting" },
];

const imageUrl = (folder, file) => `/listingImages/${folder}/${encodeURIComponent(file)}`;

await mongoose.connect(mongoUri);
const listingsCol = mongoose.connection.db.collection("listings");

const sellerId = "emas-catalog";

let inserted = 0;
let updated = 0;
let skipped = 0;

for (const item of catalog) {
  const localPath = path.join(ROOT, "public", "listingImages", item.folder, item.file);
  if (!fs.existsSync(localPath)) {
    console.warn(`MISSING local file: ${localPath}`);
    skipped += 1;
    continue;
  }

  const url = imageUrl(item.folder, item.file);
  const existing = await listingsCol.findOne({ title: item.title, category: item.category });

  if (existing) {
    await listingsCol.updateOne(
      { _id: existing._id },
      {
        $set: {
          images: [{ url, alt: item.imageAlt }],
          priceUGX: item.priceUGX,
          originLabel: item.originLabel,
          caption: item.caption,
          description: `${item.caption} Contact EMAS on +256 759 258 767 to confirm current availability, inspection details, and delivery options in Uganda.`,
          sellerName: DEFAULT_SELLER.sellerName,
          sellerPhone: DEFAULT_SELLER.sellerPhone,
          sellerType: DEFAULT_SELLER.sellerType,
          status: "active",
          updatedAt: new Date(),
        },
      },
    );
    updated += 1;
    console.log(`UPDATED: ${item.title} -> ${url}`);
  } else {
    await listingsCol.insertOne({
      title: item.title,
      caption: item.caption,
      description: `${item.caption} Contact EMAS on +256 759 258 767 to confirm current availability, inspection details, and delivery options in Uganda.`,
      originLabel: item.originLabel,
      category: item.category,
      priceUGX: item.priceUGX,
      negotiable: true,
      damages: "None disclosed",
      sellerName: DEFAULT_SELLER.sellerName,
      sellerPhone: DEFAULT_SELLER.sellerPhone,
      sellerType: DEFAULT_SELLER.sellerType,
      images: [{ url, alt: item.imageAlt }],
      sellerId,
      status: "active",
      currency: "UGX",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    inserted += 1;
    console.log(`INSERTED: ${item.title} -> ${url}`);
  }
}

const total = await listingsCol.countDocuments();
console.log(`\nDone! inserted=${inserted}, updated=${updated}, skipped=${skipped}, total_in_db=${total}`);
await mongoose.disconnect();