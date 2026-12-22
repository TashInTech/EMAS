import type { Listing, ListingCategory } from "@/lib/marketplace/types";

const image = (categoryFolder: string, fileName: string) =>
  `/listingImages/${categoryFolder}/${encodeURIComponent(fileName)}`;

export const listings: Listing[] = [
  { id: "toyota-prado", title: "Toyota Land Cruiser Prado", category: "cars", image: image("cars", "Toyota Landcruiser prado.jpeg"), imageAlt: "White Toyota Land Cruiser Prado shown outside a showroom", summary: "A spacious SUV suited to family trips and long-distance travel.", priceUGX: 135000000, originLabel: "Japan" },
  { id: "mercedes-gle", title: "Mercedes-Benz GLE", category: "cars", image: image("cars", "Mercedes Benz GLE.jpeg"), imageAlt: "Black Mercedes-Benz GLE SUV", summary: "A premium SUV with a distinctive modern profile.", priceUGX: 280000000, originLabel: "Germany" },
  { id: "toyota-hilux-double-cabin", title: "Toyota Hilux Double Cabin", category: "cars", image: image("cars", "Toyota Hilux Double Cabin.jpeg"), imageAlt: "Silver Toyota Hilux double-cabin pickup truck", summary: "A double-cabin pickup for work and everyday driving.", priceUGX: 125000000, originLabel: "Japan" },
  { id: "bmw-x5", title: "BMW X5", category: "cars", image: image("cars", "BMW-X5.jpeg"), imageAlt: "Silver BMW X5 SUV", summary: "A versatile luxury SUV with a bold road presence.", priceUGX: 155000000, originLabel: "Germany" },
  { id: "bajaj-boxer", title: "Bajaj Boxer", category: "motorcycles", image: image("motocycles", "Bajaj Boxer.jpeg"), imageAlt: "Black Bajaj Boxer commuter motorcycle", summary: "A practical commuter motorcycle for everyday journeys.", priceUGX: 5500000, originLabel: "India" },
  { id: "yamaha-sport-motorcycle", title: "Yamaha Sport Motorcycle", category: "motorcycles", image: image("motocycles", "Yamaha Sport Mortocycle.jpeg"), imageAlt: "Yamaha sport motorcycle beside a red wall", summary: "A sporty motorcycle with a sharp, athletic design.", priceUGX: 12500000, originLabel: "Japan" },
  { id: "honda-commuter-motorcycle", title: "Honda Commuter Motorcycle", category: "motorcycles", image: image("motocycles", "Honda Commuter Motorcycle.jpeg"), imageAlt: "Black Honda commuter motorcycle", summary: "A commuter motorcycle designed for nimble city travel.", priceUGX: 6800000, originLabel: "Japan" },
  { id: "tvs-apache", title: "TVS Apache", category: "motorcycles", image: image("motocycles", "TVS Apache.jpeg"), imageAlt: "Red TVS Apache sport motorcycle", summary: "A red sport motorcycle with an energetic street look.", priceUGX: 11500000, originLabel: "India" },
  { id: "mountain-bike", title: "Mountain Bike", category: "bicycles", image: image("bicycles", "Mountain Bikes.jpeg"), imageAlt: "Black mountain bicycle with knobby tyres", summary: "A mountain bicycle built for trails and varied terrain.", priceUGX: 850000, originLabel: "Popular" },
  { id: "road-bicycle", title: "Road Bicycle", category: "bicycles", image: image("bicycles", "ROAD Bicycle.jpeg"), imageAlt: "Red road bicycle with drop handlebars", summary: "A lightweight road-style bicycle with drop handlebars.", priceUGX: 1200000, originLabel: "Road ready" },
  { id: "bmx-bicycle", title: "BMX Bicycle", category: "bicycles", image: image("bicycles", "Bmx Bicycle.jpeg"), imageAlt: "Black BMX bicycle with thick tyres", summary: "A compact BMX bicycle with a sturdy frame and wide tyres.", priceUGX: 650000, originLabel: "Great find" },
  { id: "electric-bicycle", title: "Electric Bicycle", category: "bicycles", image: image("bicycles", "Electric Bicycle.jpeg"), imageAlt: "Electric bicycle with a battery and city-style frame", summary: "An electric bicycle for comfortable city commuting.", priceUGX: 4800000, originLabel: "City ready" },
  { id: "bajaj-re-passenger-tuktuk", title: "Passenger Tuk-tuk", category: "tuktuks", image: image("tuktuk", "Bajaj RE Passenger Tuk-tuk.jpeg"), imageAlt: "Yellow passenger auto rickshaw shown on a plain background", summary: "A three-wheeled passenger vehicle for local transport.", priceUGX: 22000000, originLabel: "India" },
  { id: "piaggio-ape", title: "Light Blue Passenger Tuk-tuk", category: "tuktuks", image: image("tuktuk", "Piaggio Ape.jpeg"), imageAlt: "Three-wheeled passenger vehicle shown on a plain background", summary: "A compact three-wheeled vehicle for passenger journeys.", priceUGX: 19500000, originLabel: "Italy" },
  { id: "bajaj-cargo-tuktuk", title: "Cargo Tuk-tuk", category: "tuktuks", image: image("tuktuk", "Bajaj Cargo Tuk-tuk.jpeg"), imageAlt: "Blue three-wheeled cargo vehicle with an open rear bed", summary: "A three-wheeled cargo vehicle with a practical open bed.", priceUGX: 21000000 },
  { id: "passenger-auto-rickshaw", title: "Passenger Auto Rickshaw", category: "tuktuks", image: image("tuktuk", "Passenger Auto Rickshow.jpeg"), imageAlt: "Green passenger auto rickshaw parked outdoors", summary: "A passenger auto rickshaw suited to short local trips.", priceUGX: 18500000 },
  { id: "complete-car-engine", title: "Complete Car Engine", category: "spareparts", image: image("spareparts", "Complete Car ENGINE.jpeg"), imageAlt: "Automotive engine assembly on a white background", summary: "A complete automotive engine assembly.", priceUGX: 8500000, originLabel: "Popular" },
  { id: "brake-discs-and-pads", title: "Brake Discs and Pads", category: "spareparts", image: image("spareparts", "Brake Discs And Pads.jpeg"), imageAlt: "Brake discs and pads arranged together", summary: "Brake discs and pads for vehicle maintenance.", priceUGX: 650000 },
  { id: "alloy-wheels-and-tyres", title: "Alloy Wheels and Tyres", category: "spareparts", image: image("spareparts", "Alloy Wheels and Tyres.jpeg"), imageAlt: "Silver alloy wheel fitted with a black tyre", summary: "An alloy wheel and tyre for a vehicle upgrade or replacement.", priceUGX: 2400000 },
  { id: "automotive-headlights", title: "Automotive Headlights", category: "spareparts", image: image("spareparts", "Automative Headlights.jpeg"), imageAlt: "Automotive headlight assembly on a white background", summary: "Automotive headlight assemblies for vehicle lighting.", priceUGX: 900000 },
];

export function getListings(category?: ListingCategory) {
  return category ? listings.filter((listing) => listing.category === category) : listings;
}

export function getListing(id: string) {
  return listings.find((listing) => listing.id === id);
}
