import fs from "fs";
import path from "path";
import ejs from "ejs";
import moment from "moment";
import { uploadBufferToR2 } from "./imageResizer.js";

const __dirname = path.resolve();
const TEMPLATE_PATH = path.join(__dirname, "src", "Core", "views", "ui", "bannerInvoice.ejs");
const LOGO_PATHS = [
  path.join(__dirname, "assets", "compressed", "images", "mapmanLogo.png"),
  path.join(__dirname, "assets", "compressed", "images", "logo.png"),
  path.join(__dirname, "mapmanLogo.png"),
];
const ASTRO_LOGO_PATHS = [
  path.join(__dirname, "assets", "compressed", "images", "astropoleLogo.jpeg"),
  path.join(__dirname, "assets", "compressed", "images", "astropoleLogo.jpg"),
  path.join(__dirname, "assets", "compressed", "images", "astropoleLogo.png"),
];
const COMPANY_SEAL_PATHS = [
  path.join(__dirname, "assets", "compressed", "images", "astropoleSeal.jpeg"),
  path.join(__dirname, "assets", "compressed", "images", "astropoleSeal.jpg"),
  path.join(__dirname, "assets", "compressed", "images", "astropoleSeal.png"),
];

const imageDataUriCache = new Map();
const getCachedImageDataUri = (cacheKey, candidatePaths) => {
  if (imageDataUriCache.has(cacheKey)) return imageDataUriCache.get(cacheKey);
  try {
    for (const imgPath of candidatePaths) {
      if (fs.existsSync(imgPath)) {
        const ext = path.extname(imgPath).toLowerCase().replace(".", "") || "png";
        const mime = ext === "jpg" ? "jpeg" : ext;
        const b64 = fs.readFileSync(imgPath).toString("base64");
        const dataUri = `data:image/${mime};base64,${b64}`;
        imageDataUriCache.set(cacheKey, dataUri);
        return dataUri;
      }
    }
  } catch (err) {
    console.warn(`Could not load ${cacheKey} for invoice:`, err.message);
  }
  return null;
};

// Serialize PDF generation so concurrent requests never spawn multiple Chromium instances
let pdfQueue = Promise.resolve();
const enqueuePdfJob = (job) => {
  const run = pdfQueue.then(job, job);
  pdfQueue = run.catch(() => {});
  return run;
};

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const getFinancialYear = (dateObj) => {
  const d = new Date(dateObj || Date.now());
  const year = d.getFullYear();
  const month = d.getMonth(); // 0 = Jan, 3 = Apr
  const startYear = month >= 3 ? year : year - 1;
  const endYear = startYear + 1;
  return {
    full: `${startYear} - ${endYear}`,
    short: `${String(startYear).slice(-2)}-${String(endYear).slice(-2)}`,
  };
};

const parseScheduleRange = (bannerSchedule, paidAt, days) => {
  const fallbackStart = moment(paidAt || new Date());
  const fallbackEnd = moment(fallbackStart).add(Math.max(1, Number(days) || 1) - 1, "days");

  if (!bannerSchedule) {
    return {
      startDate: fallbackStart.format("DD MMMM YYYY"),
      endDate: fallbackEnd.format("DD MMMM YYYY"),
    };
  }

  try {
    let arr = typeof bannerSchedule === "string" ? JSON.parse(bannerSchedule) : bannerSchedule;
    if (typeof arr === "string") arr = JSON.parse(arr);
    if (!Array.isArray(arr) || arr.length === 0) {
      return {
        startDate: fallbackStart.format("DD MMMM YYYY"),
        endDate: fallbackEnd.format("DD MMMM YYYY"),
      };
    }

    const validDates = arr
      .map((d) => moment(String(d).trim()))
      .filter((m) => m.isValid())
      .sort((a, b) => a.valueOf() - b.valueOf());

    if (validDates.length === 0) {
      return {
        startDate: fallbackStart.format("DD MMMM YYYY"),
        endDate: fallbackEnd.format("DD MMMM YYYY"),
      };
    }

    return {
      startDate: validDates[0].format("DD MMMM YYYY"),
      endDate: validDates[validDates.length - 1].format("DD MMMM YYYY"),
    };
  } catch {
    return {
      startDate: fallbackStart.format("DD MMMM YYYY"),
      endDate: fallbackEnd.format("DD MMMM YYYY"),
    };
  }
};

const toIndianWords = async (amount) => {
  try {
    const { ToWords } = await import("to-words");
    const converter = new ToWords({
      localeCode: "en-IN",
      converterOptions: {
        currency: true,
        ignoreDecimal: false,
        ignoreZeroCurrency: false,
      },
    });
    return converter.convert(Number(amount) || 0, { currency: true });
  } catch {
    return `Indian Rupees ${formatCurrency(amount)} Only`;
  }
};

const renderPdfBufferSafely = async (html, timeoutMs = 25000) => {
  return enqueuePdfJob(async () => {
    const puppeteerModule = await import("puppeteer");
    const puppeteer = puppeteerModule.default || puppeteerModule;

    let browser = null;
    let timer = null;

    const launchOptions = {
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    };
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    }

    try {
      const work = (async () => {
        browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: "load", timeout: 15000 });
        return await page.pdf({
          format: "A4",
          printBackground: true,
          margin: { top: "0px", right: "0px", bottom: "0px", left: "0px" },
        });
      })();

      const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Invoice PDF generation timed out")), timeoutMs);
      });

      return await Promise.race([work, timeoutPromise]);
    } finally {
      if (timer) clearTimeout(timer);
      if (browser) {
        try {
          await Promise.race([
            browser.close(),
            new Promise((resolve) => setTimeout(resolve, 3000)),
          ]);
        } catch {
          // Force kill below if graceful close failed
        }
        try {
          const proc = browser.process?.();
          if (proc && !proc.killed) proc.kill("SIGKILL");
        } catch {
          // Ignore kill errors
        }
      }
    }
  });
};

export const buildInvoiceData = async ({ log, profile, shop, invoiceSeq }) => {
  const paidDate = log.paidAt || log.updatedAt || new Date();
  const fy = getFinancialYear(paidDate);
  const seq = String(invoiceSeq || log.id || 1).padStart(5, "0");
  const invoiceNo = log.invoiceNo || `AST/${fy.short}/${seq}`;

  const days = Number(log.days) || 1;
  const baseCharge = Number(log.bannerCharge) || 0;
  const gstPercent = Number(log.gstPercent) || 0;
  const halfGstPercent = Number((gstPercent / 2).toFixed(2));
  const totalGst = Number(log.gst) || 0;
  const cgst = Number((totalGst / 2).toFixed(2));
  const sgst = Number((totalGst - cgst).toFixed(2));
  const grandTotal = Number(log.total) || Number((baseCharge + totalGst).toFixed(2));

  const scheduleRange = parseScheduleRange(log.bannerSchedule, paidDate, days);
  const stateName = profile?.state || "Tamil Nadu";
  const stateCode = stateName.toLowerCase().includes("tamil") ? "33" : "-";

  return {
    invoiceNo,
    invoiceDate: moment(paidDate).format("DD MMMM YYYY"),
    orderId: log.orderId || log.razorpayOrderId || `MM-AD-${seq}`,
    financialYear: fy.full,
    mapmanLogoDataUri: getCachedImageDataUri("mapmanLogo", LOGO_PATHS),
    astroLogoDataUri: getCachedImageDataUri("astroLogo", ASTRO_LOGO_PATHS),
    companySealDataUri: getCachedImageDataUri("companySeal", COMPANY_SEAL_PATHS),
    company: {
      name: process.env.INVOICE_COMPANY_NAME || "ASTROPOLE TECHNOLOGIES PRIVATE LIMITED",
      address: process.env.INVOICE_COMPANY_ADDRESS || "2nd Floor, CABI R14, 24/3, SRIVARIRAMAKRISHNA GARDENS, Ganapathy, Coimbatore - 641006, Tamil Nadu",
      cin: process.env.INVOICE_COMPANY_CIN || "U72900TZ2024PTC123456",
      gstin: process.env.INVOICE_COMPANY_GSTIN || "33ABHCA2726N1ZK",
      email: process.env.INVOICE_COMPANY_EMAIL || "support@astropole.in",
    },
    customer: {
      name: profile?.userName || shop?.shopName || "Customer",
      businessName: shop?.shopName || "-",
      shopCategory: shop?.category || "-",
      address: shop?.address || profile?.district || "-",
      state: stateName,
      stateCode,
      country: profile?.country || "India",
      mobile: shop?.shopNumber || shop?.whatsappNumber || profile?.phone || "-",
      email: profile?.email || "-",
      placeOfSupply: stateCode !== "-" ? `${stateName} (${stateCode})` : stateName,
    },
    ad: {
      advertisementId: log.orderId || `MM-BNR-${seq}`,
      placement: "Home Page",
      location: profile?.district || stateName || "India",
      durationLabel: `${days} ${days === 1 ? "Day" : "Days"}`,
      startDate: scheduleRange.startDate,
      endDate: scheduleRange.endDate,
    },
    amounts: {
      bannerCharge: formatCurrency(baseCharge),
      gstPercent,
      halfGstPercent,
      cgst: formatCurrency(cgst),
      sgst: formatCurrency(sgst),
      totalGst: formatCurrency(totalGst),
      grandTotal: formatCurrency(grandTotal),
    },
    rawNumbers: {
      days,
      taxableAmount: baseCharge,
      gstPercent,
      cgst,
      sgst,
      totalGst,
      grandTotal,
    },
    amountInWords: await toIndianWords(grandTotal),
    payment: {
      method: (log.paymentMethod || "Razorpay").toUpperCase(),
      transactionId: log.razorpayPaymentId || log.razorpayOrderId || "-",
      paymentDate: moment(paidDate).format("DD MMMM YYYY"),
    },
  };
};

/**
 * Generates an A4 PDF invoice and uploads it to Cloudflare R2.
 * Never throws: returns { invoiceNo, invoiceUrl, invoiceRecordData }
 * so payment verification and server stability are never affected.
 */
export const generateAndUploadBannerInvoice = async ({ log, profile, shop, invoiceSeq }) => {
  let invoiceNo = log?.invoiceNo || null;
  let invoiceRecordData = null;
  try {
    if (!log) return { invoiceNo: null, invoiceUrl: null, invoiceRecordData: null };

    const data = await buildInvoiceData({ log, profile, shop, invoiceSeq });
    invoiceNo = data.invoiceNo;
    invoiceRecordData = {
      profileId: log.profileId,
      shopId: log.shopId || shop?.id || null,
      paymentLogId: log.id,
      orderId: log.orderId || null,
      razorpayOrderId: log.razorpayOrderId || null,
      razorpayPaymentId: log.razorpayPaymentId || null,
      invoiceNo,
      invoiceDate: data.invoiceDate,
      financialYear: data.financialYear,
      customerName: data.customer.name,
      businessName: data.customer.businessName,
      customerAddress: data.customer.address,
      customerMobile: data.customer.mobile,
      customerEmail: data.customer.email,
      days: data.rawNumbers.days,
      startDate: data.ad.startDate,
      endDate: data.ad.endDate,
      taxableAmount: data.rawNumbers.taxableAmount,
      gstPercent: data.rawNumbers.gstPercent,
      cgst: data.rawNumbers.cgst,
      sgst: data.rawNumbers.sgst,
      totalGst: data.rawNumbers.totalGst,
      grandTotal: data.rawNumbers.grandTotal,
      amountInWords: data.amountInWords,
      paymentMethod: data.payment.method,
    };

    const html = await ejs.renderFile(TEMPLATE_PATH, data);
    const pdfBuffer = await renderPdfBufferSafely(html);

    const safeFileName = `INV-${(log.orderId || invoiceNo).replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;
    const r2Key = `invoices/${safeFileName}`;
    const invoiceUrl = await uploadBufferToR2({
      key: r2Key,
      buffer: pdfBuffer,
      contentType: "application/pdf",
      contentDisposition: `attachment; filename="${safeFileName}"`,
    });

    return { invoiceNo, invoiceUrl, invoiceRecordData };
  } catch (error) {
    console.error("Invoice generation failed (non-fatal):", error.message);
    return { invoiceNo, invoiceUrl: null, invoiceRecordData };
  }
};
