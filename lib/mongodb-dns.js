import dns from "node:dns";

export function configureMongoDns() {
  const servers = (process.env.MONGO_DNS_SERVERS ?? "")
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean);

  if (servers.length === 0) return;

  dns.setServers(servers);
}