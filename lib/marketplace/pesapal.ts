import "server-only";

const DEFAULT_SANDBOX_URL = "https://cybqa.pesapal.com/pesapalv3";

function baseUrl() {
  return (process.env.PESAPAL_BASE_URL || DEFAULT_SANDBOX_URL).replace(/\/$/, "");
}

export async function getPesapalToken() {
  const consumerKey = process.env.PESAPAL_CONSUMER_KEY;
  const consumerSecret = process.env.PESAPAL_CONSUMER_SECRET;
  if (!consumerKey || !consumerSecret) throw new Error("Payment service is not configured.");

  const response = await fetch(`${baseUrl()}/api/Auth/RequestToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ consumer_key: consumerKey, consumer_secret: consumerSecret }),
    cache: "no-store",
  });
  const data = await response.json() as { token?: string; message?: string };
  if (!response.ok || !data.token) throw new Error(data.message || "Could not connect to the payment service.");
  return data.token;
}

export async function getPesapalIpnId(token: string) {
  const configuredId = process.env.PESAPAL_IPN_ID;
  if (configuredId) return configuredId;

  const ipnUrl = process.env.PESAPAL_IPN_URL || `${process.env.APP_URL?.replace(/\/$/, "")}/api/payments/pesapal/ipn`;
  if (!ipnUrl.startsWith("https://")) throw new Error("Set a public HTTPS payment notification URL.");

  const response = await fetch(`${baseUrl()}/api/URLSetup/RegisterIPN`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ url: ipnUrl, ipn_notification_type: "GET" }),
    cache: "no-store",
  });
  const data = await response.json() as { ipn_id?: string; message?: string };
  if (!response.ok || !data.ipn_id) throw new Error(data.message || "Could not register the payment notification URL.");
  return data.ipn_id;
}

export function getPesapalBaseUrl() {
  return baseUrl();
}
