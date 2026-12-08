import axios from "axios";
import Razorpay from "razorpay";
import crypto from "crypto";

/**
 * Execute Payout via RazorpayX or simulate in test mode.
 *
 * When live keys (rzp_live_*) are provided in .env, it calls the live RazorpayX API.
 * In test mode (rzp_test_* or fallback), it handles payouts safely without failure.
 */
export const executeRazorpayPayout = async ({
  amount,
  accountHolderName,
  accountNumber,
  ifscCode,
  upiId,
  mode,
  referenceId,
  contactName,
  contactEmail,
  contactPhone
}) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const accountNumberX = process.env.RAZORPAYX_ACCOUNT_NUMBER;

  const isLiveKey = Boolean(keyId && keyId.startsWith("rzp_live_"));

  // If credentials are completely missing, use test simulation
  if (!keyId || !keySecret || !accountNumberX) {
    return {
      payoutId: `pout_test_${Date.now()}`,
      status: "processed",
      mode: mode || (upiId ? "UPI" : "IMPS"),
      isMock: true
    };
  }

  const isUpi = Boolean(upiId);
  const payoutMode = mode || (isUpi ? "UPI" : "IMPS");

  const contactData = {
    name: (accountHolderName || contactName || "Shop Owner").trim(),
    email: (contactEmail || "support@mapman.com").trim(),
    contact: String(contactPhone || "9876543210").replace(/\D/g, "").slice(-10) || "9876543210",
    type: "vendor"
  };

  const fundAccount = isUpi
    ? {
        account_type: "vpa",
        vpa: {
          address: String(upiId).trim()
        },
        contact: contactData
      }
    : {
        account_type: "bank_account",
        bank_account: {
          name: accountHolderName || "Beneficiary",
          ifsc: String(ifscCode).toUpperCase().trim(),
          account_number: String(accountNumber).trim()
        },
        contact: contactData
      };

  const payload = {
    account_number: accountNumberX,
    amount: Math.round(Number(amount) * 100), // in paise
    currency: "INR",
    mode: payoutMode,
    purpose: "payout",
    fund_account: fundAccount,
    queue_if_low_balance: true,
    reference_id: referenceId ? String(referenceId) : `ref_${Date.now()}`,
    narration: "Mapman Payout"
  };

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  try {
    const response = await axios.post("https://api.razorpay.com/v1/payouts", payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authHeader}`
      },
      timeout: 15000
    });

    return {
      payoutId: response.data.id,
      status: response.data.status,
      mode: response.data.mode || payoutMode,
      isMock: false
    };
  } catch (error) {
    const errorDetails = error.response?.data?.error?.description || error.message;

    // In test mode, fallback gracefully so local testing never breaks
    if (!isLiveKey) {
      console.warn("RazorpayX test mode fallback to simulation:", errorDetails);
      return {
        payoutId: `pout_test_${Date.now()}`,
        status: "processed",
        mode: payoutMode,
        isMock: true,
        note: errorDetails
      };
    }

    // In Live mode, throw the real Razorpay error so money is not deducted on gateway failure
    throw new Error(`Razorpay Live Payout Error: ${errorDetails}`);
  }
};

/**
 * Create a Razorpay Order for collecting payments (e.g. Shop Banner Fee).
 */
export const createRazorpayOrder = async ({
  amount,
  currency = "INR",
  receipt,
  notes = {}
}) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const isLiveKey = Boolean(keyId && keyId.startsWith("rzp_live_"));

  const amountInRupees = Number(amount);
  const amountInPaise = Math.round(amountInRupees * 100);
  if (!amountInPaise || amountInPaise <= 0) {
    throw new Error("Invalid payment amount");
  }

  const safeReceipt = (receipt ? String(receipt) : `rcpt_${Date.now()}`).slice(0, 40);

  if (!keyId || !keySecret) {
    return {
      orderId: `order_test_${Date.now()}`,
      amount: amountInPaise,
      amountInRupees,
      currency,
      receipt: safeReceipt,
      keyId: keyId || null,
      status: "created",
      isMock: true
    };
  }

  const razorpay = new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });

  try {
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt: safeReceipt,
      notes
    });

    return {
      orderId: order.id,
      amount: order.amount,
      amountInRupees,
      currency: order.currency || currency,
      receipt: order.receipt || safeReceipt,
      keyId,
      status: order.status || "created",
      isMock: false
    };
  } catch (error) {
    const errorDetails = error?.error?.description || error.response?.data?.error?.description || error.message;
    if (!isLiveKey) {
      console.warn("Razorpay order creation test mode fallback:", errorDetails);
      return {
        orderId: `order_test_${Date.now()}`,
        amount: amountInPaise,
        amountInRupees,
        currency,
        receipt: safeReceipt,
        keyId,
        status: "created",
        isMock: true,
        note: errorDetails
      };
    }
    throw new Error(`Razorpay Order Error: ${errorDetails}`);
  }
};

/**
 * Verify a Razorpay payment using HMAC-SHA256 signature and/or Razorpay Payments API.
 */
export const verifyRazorpayPayment = async ({
  orderId,
  paymentId,
  signature,
  expectedAmount
}) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const isLiveKey = Boolean(keyId && keyId.startsWith("rzp_live_"));

  if (!paymentId) {
    throw new Error("Razorpay payment ID is required");
  }

  // Test simulation order fallback when credentials were missing/test mode fell back
  if (orderId && String(orderId).startsWith("order_test_") && !isLiveKey) {
    return {
      verified: true,
      orderId,
      paymentId,
      paymentMethod: "razorpay",
      status: "captured",
      isMock: true
    };
  }

  if (signature) {
    if (!orderId) {
      throw new Error("Razorpay order ID is required for signature verification");
    }
    if (!keySecret) {
      if (!isLiveKey) {
        return {
          verified: true,
          orderId,
          paymentId,
          paymentMethod: "razorpay",
          status: "captured",
          isMock: true
        };
      }
      throw new Error("Razorpay secret key is not configured");
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const sigBuf = Buffer.from(String(signature).trim(), "utf8");
    const isValid =
      expectedBuf.length === sigBuf.length &&
      crypto.timingSafeEqual(expectedBuf, sigBuf);

    if (!isValid) {
      throw new Error("Invalid Razorpay payment signature");
    }

    let fetchedMethod = null;
    if (keyId && keySecret) {
      try {
        const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const payment = await razorpay.payments.fetch(paymentId);
        fetchedMethod = payment?.method || null;
      } catch (err) {
        // Signature already verified cryptographically
      }
    }

    return {
      verified: true,
      orderId,
      paymentId,
      paymentMethod: fetchedMethod ? `razorpay:${fetchedMethod}` : "razorpay",
      status: "captured",
      isMock: false
    };
  }

  // Verification without signature: verify directly via Razorpay Payments API
  if (!keyId || !keySecret) {
    if (!isLiveKey && String(paymentId).startsWith("pay_test_")) {
      return {
        verified: true,
        orderId: orderId || null,
        paymentId,
        paymentMethod: "razorpay",
        status: "captured",
        isMock: true
      };
    }
    throw new Error("Razorpay signature or API credentials are required to verify payment");
  }

  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const payment = await razorpay.payments.fetch(paymentId);

    if (payment.status !== "captured" && payment.status !== "authorized") {
      throw new Error(`Razorpay payment not completed (status: ${payment.status})`);
    }

    if (expectedAmount && Number(payment.amount) < Math.round(Number(expectedAmount) * 100)) {
      throw new Error("Paid amount does not match banner charge");
    }

    return {
      verified: true,
      orderId: orderId || payment.order_id || null,
      paymentId: payment.id,
      paymentMethod: payment.method ? `razorpay:${payment.method}` : "razorpay",
      status: payment.status,
      isMock: false
    };
  } catch (error) {
    const errorDetails = error?.error?.description || error.response?.data?.error?.description || error.message;
    throw new Error(`Razorpay Payment Verification Error: ${errorDetails}`);
  }
};
