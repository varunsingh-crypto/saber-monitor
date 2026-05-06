const crypto = require("crypto");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  const API_KEY = process.env.SABER_API_KEY;
  const API_SECRET = process.env.SABER_API_SECRET;

  if (!API_KEY || !API_SECRET) {
    return res
      .status(500)
      .json({ success: false, message: "Missing SABER_API_KEY or SABER_API_SECRET env vars" });
  }

  const { from_currency = "USDT", to_currency = "INR", from_amount = "100" } = req.query;

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const requestId = crypto.randomUUID();
  const signature = crypto
    .createHmac("sha256", API_SECRET)
    .update(API_KEY + timestamp)
    .digest("hex")
    .toUpperCase();

  try {
    const url = new URL("https://api.saber.money/api/v2/wallet/s/quote");
    url.searchParams.set("from_currency", from_currency);
    url.searchParams.set("to_currency", to_currency);
    url.searchParams.set("from_amount", from_amount);

    const response = await fetch(url.toString(), {
      headers: {
        "X-Api-Key": API_KEY,
        "X-Request-Id": requestId,
        "X-Signature": signature,
        "X-Timestamp": timestamp,
        accept: "application/json",
      },
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
