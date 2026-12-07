// অর্ডারের জন্য bKash পেমেন্ট শুরু করে এবং bKash পেজে পাঠিয়ে দেয়
export const startBkashPayment = async (orderId) => {
  const token = localStorage.getItem("token");

  const response = await fetch("http://localhost:3000/api/payment/bkash/create", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ orderId }),
  });

  const data = await response.json();

  if (!response.ok || !data.bkashURL) {
    throw new Error(data.error || data.message || "bKash payment failed");
  }

  window.location.href = data.bkashURL;
};
