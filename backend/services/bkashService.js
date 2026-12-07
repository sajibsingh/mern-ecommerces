let cachedToken = null;
let tokenExpiresAt = 0;

const baseHeaders = () => ({
  "Content-Type": "application/json",
  Accept: "application/json",
});

const parseResponse = async (response, label) => {
  const text = await response.text();
  try {
    return { data: JSON.parse(text), text };
  } catch {
    throw new Error(`bKash returned non-JSON response (${label}): ${text}`);
  }
};

export const grantToken = async () => {
  // আগের token এখনো valid থাকলে সেটাই ফেরত দাও
  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const response = await fetch(
    `${process.env.BKASH_BASE_URL}/checkout/token/grant`,
    {
      method: "POST",
      headers: {
        ...baseHeaders(),
        username: process.env.BKASH_USERNAME,
        password: process.env.BKASH_PASSWORD,
      },
      body: JSON.stringify({
        app_key: process.env.BKASH_APP_KEY,
        app_secret: process.env.BKASH_APP_SECRET,
      }),
    },
  );

  const { data, text } = await parseResponse(response, "grant token");

  if (!data.id_token) {
    throw new Error(`bKash grant token failed: ${text}`);
  }

  cachedToken = data.id_token;
  // expires_in সেকেন্ডে আসে; ১ মিনিট আগেই নতুন নেবো নিরাপদ থাকতে
  tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;

  return cachedToken;
};

// bKash এর authorized request পাঠানোর common helper
const bkashPost = async (path, body, label) => {
  const token = await grantToken();

  const response = await fetch(`${process.env.BKASH_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      ...baseHeaders(),
      Authorization: token,
      "X-APP-Key": process.env.BKASH_APP_KEY,
    },
    body: JSON.stringify(body),
  });

  return parseResponse(response, label);
};

export const createPayment = async ({ amount, orderId, payerReference }) => {
  const { data, text } = await bkashPost(
    "/checkout/create",
    {
      mode: "0011",
      payerReference,
      callbackURL: `${process.env.BACKEND_URL}/api/payment/bkash/callback`,
      amount: Number(amount).toFixed(2),
      currency: "BDT",
      intent: "sale",
      merchantInvoiceNumber: String(orderId),
    },
    "create",
  );

  if (data.statusCode !== "0000" || !data.bkashURL) {
    throw new Error(`bKash create payment failed: ${text}`);
  }

  return data;
};

export const executePayment = async (paymentID) => {
  const { data } = await bkashPost(
    "/checkout/execute",
    { paymentID },
    "execute",
  );
  return data;
};

// পেমেন্টের বর্তমান অবস্থা জানতে (execute আগে হয়ে গেলে এটা দিয়ে verify করা যায়)
export const queryPayment = async (paymentID) => {
  const { data } = await bkashPost(
    "/checkout/payment/status",
    { paymentID },
    "query",
  );
  return data;
};
