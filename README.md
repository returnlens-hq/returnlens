# ReturnLens — Reverse-Logistics & Net Margin Intelligence for Shopify

**Live App (Free, Zero-Upload):** https://returnlens-8cd5.vercel.app  
**Repository:** https://github.com/returnlens-hq/returnlens

> **100% Free & Browser-Local.** Your Shopify `Orders CSV` is parsed strictly inside your browser — zero server uploads, zero store permissions, zero tracking.

## Why ReturnLens Exists
Shopify's native return reports show gross refunded dollars, but hide the three leaks that actually destroy e-commerce margins:

1. **Serial Returners & Size Bracketers:** Customers who order multiple sizes (e.g., S, M, L) intending to keep one and return the rest. ReturnLens detects them automatically and generates a **1-click Shopify Customer Tags CSV (`high-return-risk`, `size-bracketer`)** you can import straight into `Shopify Admin → Customers → Import` to disable Free Shipping / Free Returns for abusers.
2. **Broken Size Charts & Supplier Batch Defects:** Compares every single variant's return rate against its sibling sizes on the *same* product (e.g., flagging `Merino Wool Overcoat - M` at `44%` vs `8%` across other sizes).
3. **True Hidden Return Loss:** Calculates real unrecoverable profit drain beyond the refund itself: outbound shipping + return label + non-refundable payment processing fees (`2.9% + $0.30`) + restocking labor + unsellable markdown loss.
4. **Promo Code Return Spikes:** Highlights which discount codes (e.g., TikTok/Meta promos) bring abnormally high return rates compared to store average.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

## Deploy Free in 1 Click (Vercel)
1. Push this repo to GitHub.
2. Go to [vercel.com](https://vercel.com), click **Add New Project**, select `ReturnLens`, and click **Deploy** (zero configuration needed).

## How to Export Your Shopify Orders CSV
1. Open **Shopify Admin → Orders**.
2. Click **Export** → choose **Current page** or **Orders by date (last 60–90 days)** → select **Plain CSV file**.
3. Drag and drop the file into ReturnLens — or click **Try Demo Apparel Store (242 Orders)** to test immediately.

## License
MIT
