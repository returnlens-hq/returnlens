import { parseCSV, toCSV } from './csvParser';

export interface CostAssumptions {
  outboundShipping: number; // e.g. $7
  returnLabel: number; // e.g. $8
  restockingLabor: number; // e.g. $4
  paymentFeePct: number; // e.g. 2.9 (%)
  paymentFeeFixed: number; // e.g. $0.30
  unsellableRatePct: number; // e.g. 15 (%) of refunded item value lost to damage/markdown
}

export const DEFAULT_COSTS: CostAssumptions = {
  outboundShipping: 7,
  returnLabel: 8,
  restockingLabor: 4,
  paymentFeePct: 2.9,
  paymentFeeFixed: 0.3,
  unsellableRatePct: 15,
};

export interface ParsedLineItem {
  rawName: string;
  productBase: string;
  variant: string;
  sku: string;
  quantity: number;
  price: number;
}

export interface ParsedOrder {
  orderId: string;
  email: string;
  customerName: string;
  createdAt: string;
  financialStatus: string;
  subtotal: number;
  shipping: number;
  total: number;
  refundedAmount: number;
  discountCode: string;
  tags: string;
  items: ParsedLineItem[];
  isReturned: boolean;
  isPartialRefund: boolean;
  isBracketingOrder: boolean;
  bracketingProduct?: string;
}

export interface RiskyCustomer {
  email: string;
  customerName: string;
  totalOrders: number;
  returnedOrders: number;
  bracketingOrders: number;
  returnRatePct: number;
  grossSpent: number;
  totalRefunded: number;
  hiddenLossEstimate: number;
  riskTier: 'CRITICAL' | 'HIGH' | 'WATCH';
  reasons: string[];
}

export interface VariantAnomaly {
  productBase: string;
  variant: string;
  sku: string;
  unitsSold: number;
  returnedOrders: number;
  returnRatePct: number;
  siblingAvgRatePct: number;
  ratioVsSiblings: number;
  refundedValue: number;
  hiddenLoss: number;
  diagnosis: string;
  severity: 'CRITICAL' | 'WARNING';
}

export interface DiscountLeak {
  code: string;
  orders: number;
  returnedOrders: number;
  returnRatePct: number;
  storeAvgReturnRatePct: number;
  refundedAmount: number;
}

export interface AnalysisSummary {
  totalOrders: number;
  returnedOrders: number;
  partialRefundOrders: number;
  fullRefundOrders: number;
  overallReturnRatePct: number;
  bracketingOrdersCount: number;
  grossRevenue: number;
  grossRefundedAmount: number;
  hiddenLossTotal: number;
  hiddenLossBreakdown: {
    outboundShippingLoss: number;
    returnLabelLoss: number;
    paymentFeesLost: number;
    restockingLoss: number;
    unsellableLoss: number;
  };
  serialReturners: RiskyCustomer[];
  variantAnomalies: VariantAnomaly[];
  discountLeaks: DiscountLeak[];
  dateRange: { start: string; end: string };
}

function num(v: string | undefined): number {
  if (!v) return 0;
  const cleaned = v.replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getField(row: Record<string, string>, keys: string[]): string {
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== '') return row[k];
  }
  // Case-insensitive fallback
  const lowerMap = Object.keys(row).reduce<Record<string, string>>((acc, key) => {
    acc[key.toLowerCase()] = row[key];
    return acc;
  }, {});
  for (const k of keys) {
    const val = lowerMap[k.toLowerCase()];
    if (val !== undefined && val !== '') return val;
  }
  return '';
}

/**
 * Splits Shopify's "Lineitem name" (e.g. "Merino Wool Overcoat - M / Charcoal")
 * into product base and variant label cleanly.
 */
function splitProductVariant(rawName: string): { productBase: string; variant: string } {
  const idx = rawName.lastIndexOf(' - ');
  if (idx === -1) {
    return { productBase: rawName.trim() || 'Unknown Product', variant: 'Default' };
  }
  return {
    productBase: rawName.slice(0, idx).trim(),
    variant: rawName.slice(idx + 3).trim() || 'Default',
  };
}

export function parseShopifyOrders(csvText: string): ParsedOrder[] {
  const rows = parseCSV(csvText);
  if (rows.length === 0) return [];

  const orderMap = new Map<string, ParsedOrder>();
  let lastOrderId = '';

  for (const row of rows) {
    const rawId = getField(row, ['Name', 'Order', 'Order ID', 'Order Number']);
    const orderId = rawId || lastOrderId;
    if (!orderId) continue;
    lastOrderId = orderId;

    let order = orderMap.get(orderId);
    if (!order) {
      const status = getField(row, ['Financial Status', 'Payment Status']).toLowerCase();
      const total = num(getField(row, ['Total', 'Total Price']));
      const subtotal = num(getField(row, ['Subtotal', 'Subtotal Price'])) || total;
      const shipping = num(getField(row, ['Shipping', 'Shipping Price']));
      let refundedAmount = num(getField(row, ['Refunded Amount', 'Refunded']));
      const isPartial = status.includes('partially_refunded') || status.includes('partial');
      const isFull = status === 'refunded';
      const isReturned = isFull || isPartial || refundedAmount > 0;

      if (isFull && refundedAmount === 0) {
        refundedAmount = total;
      }

      order = {
        orderId,
        email: getField(row, ['Email', 'Customer Email']).toLowerCase(),
        customerName:
          getField(row, ['Billing Name', 'Shipping Name', 'Customer Name']) || 'Unknown Customer',
        createdAt: getField(row, ['Created at', 'Paid at', 'Date']).slice(0, 10),
        financialStatus: status || 'paid',
        subtotal,
        shipping,
        total,
        refundedAmount,
        discountCode: getField(row, ['Discount Code', 'Coupon']).toUpperCase(),
        tags: getField(row, ['Tags']),
        items: [],
        isReturned,
        isPartialRefund: isPartial,
        isBracketingOrder: false,
      };
      orderMap.set(orderId, order);
    }

    const lineName = getField(row, ['Lineitem name', 'Product Title', 'Item Name']);
    if (lineName) {
      const { productBase, variant } = splitProductVariant(lineName);
      order.items.push({
        rawName: lineName,
        productBase,
        variant,
        sku: getField(row, ['Lineitem sku', 'SKU']),
        quantity: Math.max(1, num(getField(row, ['Lineitem quantity', 'Quantity'])) || 1),
        price: num(getField(row, ['Lineitem price', 'Price'])),
      });
    }
  }

  // Second pass: detect Bracketing orders (same order has 2+ distinct variants of the same product AND a refund/partial refund)
  const orders = Array.from(orderMap.values());
  for (const order of orders) {
    const productVariants = new Map<string, Set<string>>();
    for (const item of order.items) {
      if (!productVariants.has(item.productBase)) {
        productVariants.set(item.productBase, new Set());
      }
      productVariants.get(item.productBase)!.add(item.variant);
    }
    for (const [prod, variants] of productVariants.entries()) {
      if (variants.size >= 2 && order.isReturned) {
        order.isBracketingOrder = true;
        order.bracketingProduct = prod;
        break;
      }
    }
  }

  return orders;
}

function calcOrderHiddenLoss(order: ParsedOrder, costs: CostAssumptions): {
  outbound: number;
  retLabel: number;
  payFee: number;
  restock: number;
  unsellable: number;
  total: number;
} {
  if (!order.isReturned) {
    return { outbound: 0, retLabel: 0, payFee: 0, restock: 0, unsellable: 0, total: 0 };
  }
  const outbound = costs.outboundShipping;
  const retLabel = costs.returnLabel;
  // Payment processors (Shopify Payments / Stripe) do not refund the original processing fee
  const payFee = order.total * (costs.paymentFeePct / 100) + costs.paymentFeeFixed;
  const restock = costs.restockingLabor;
  const unsellable = order.refundedAmount * (costs.unsellableRatePct / 100);
  return {
    outbound,
    retLabel,
    payFee,
    restock,
    unsellable,
    total: outbound + retLabel + payFee + restock + unsellable,
  };
}

export function analyzeOrders(orders: ParsedOrder[], costs: CostAssumptions): AnalysisSummary {
  const totalOrders = orders.length;
  let returnedOrders = 0;
  let partialRefundOrders = 0;
  let fullRefundOrders = 0;
  let bracketingOrdersCount = 0;
  let grossRevenue = 0;
  let grossRefundedAmount = 0;

  let outboundShippingLoss = 0;
  let returnLabelLoss = 0;
  let paymentFeesLost = 0;
  let restockingLoss = 0;
  let unsellableLoss = 0;

  // Date range
  const dates = orders
    .map((o) => o.createdAt)
    .filter((d) => /^\d{4}-\d{2}-\d{2}/.test(d))
    .sort();

  // Customer aggregation
  const custMap = new Map<
    string,
    {
      email: string;
      name: string;
      orders: number;
      returned: number;
      bracketing: number;
      spent: number;
      refunded: number;
      hiddenLoss: number;
    }
  >();

  // Product -> Variant aggregation
  const prodMap = new Map<
    string,
    Map<
      string,
      {
        sku: string;
        unitsSold: number;
        orderCount: number;
        returnedOrders: number;
        refundedValue: number;
        hiddenLoss: number;
      }
    >
  >();

  // Discount aggregation
  const discMap = new Map<
    string,
    { orders: number; returnedOrders: number; refundedAmount: number }
  >();

  for (const order of orders) {
    grossRevenue += order.total;
    if (order.isReturned) {
      returnedOrders++;
      grossRefundedAmount += order.refundedAmount;
      if (order.isPartialRefund) partialRefundOrders++;
      else fullRefundOrders++;
    }
    if (order.isBracketingOrder) bracketingOrdersCount++;

    const loss = calcOrderHiddenLoss(order, costs);
    outboundShippingLoss += loss.outbound;
    returnLabelLoss += loss.retLabel;
    paymentFeesLost += loss.payFee;
    restockingLoss += loss.restock;
    unsellableLoss += loss.unsellable;

    // Customer
    if (order.email) {
      let c = custMap.get(order.email);
      if (!c) {
        c = {
          email: order.email,
          name: order.customerName,
          orders: 0,
          returned: 0,
          bracketing: 0,
          spent: 0,
          refunded: 0,
          hiddenLoss: 0,
        };
        custMap.set(order.email, c);
      }
      c.orders++;
      if (order.isReturned) c.returned++;
      if (order.isBracketingOrder) c.bracketing++;
      c.spent += order.total;
      c.refunded += order.refundedAmount;
      c.hiddenLoss += loss.total;
    }

    // Variants: allocate order return proportionally across line items
    const itemValueSum = order.items.reduce((s, i) => s + i.price * i.quantity, 0) || 1;
    const seenVariantInOrder = new Set<string>();

    for (const item of order.items) {
      if (!prodMap.has(item.productBase)) {
        prodMap.set(item.productBase, new Map());
      }
      const vMap = prodMap.get(item.productBase)!;
      let v = vMap.get(item.variant);
      if (!v) {
        v = {
          sku: item.sku,
          unitsSold: 0,
          orderCount: 0,
          returnedOrders: 0,
          refundedValue: 0,
          hiddenLoss: 0,
        };
        vMap.set(item.variant, v);
      }
      v.unitsSold += item.quantity;
      const vKey = `${item.productBase}::${item.variant}`;
      if (!seenVariantInOrder.has(vKey)) {
        seenVariantInOrder.add(vKey);
        v.orderCount++;
        if (order.isReturned) {
          // For single-item orders or full refunds, credit directly; for partial refunds, weight by share
          const weight = (item.price * item.quantity) / itemValueSum;
          v.returnedOrders += order.isPartialRefund ? Math.min(1, Math.max(0.5, weight * order.items.length)) : 1;
          v.refundedValue += order.refundedAmount * weight;
          v.hiddenLoss += loss.total * weight;
        }
      }
    }

    // Discount codes
    if (order.discountCode) {
      let d = discMap.get(order.discountCode);
      if (!d) {
        d = { orders: 0, returnedOrders: 0, refundedAmount: 0 };
        discMap.set(order.discountCode, d);
      }
      d.orders++;
      if (order.isReturned) {
        d.returnedOrders++;
        d.refundedAmount += order.refundedAmount;
      }
    }
  }

  const overallReturnRatePct = totalOrders > 0 ? (returnedOrders / totalOrders) * 100 : 0;

  // Build Serial Returner & Bracketer list
  const serialReturners: RiskyCustomer[] = [];
  for (const c of custMap.values()) {
    const rate = c.orders > 0 ? (c.returned / c.orders) * 100 : 0;
    const isSerial = c.returned >= 2 && rate >= 40;
    const isBracketer = c.bracketing >= 1;
    if (!isSerial && !isBracketer) continue;

    const reasons: string[] = [];
    if (c.bracketing >= 2) reasons.push(`Repeated Size Bracketing (${c.bracketing}x)`);
    else if (c.bracketing === 1) reasons.push('Multi-Size Bracketing Order');
    if (c.returned >= 3 && rate >= 60) reasons.push(`Chronic Returner (${c.returned}/${c.orders} orders)`);
    else if (isSerial) reasons.push(`High Return Rate (${Math.round(rate)}%)`);

    let riskTier: 'CRITICAL' | 'HIGH' | 'WATCH' = 'WATCH';
    if ((c.returned >= 3 && rate >= 60) || c.bracketing >= 2 || c.hiddenLoss >= 100) {
      riskTier = 'CRITICAL';
    } else if (c.returned >= 2 || (c.bracketing >= 1 && c.refunded >= 120)) {
      riskTier = 'HIGH';
    }

    serialReturners.push({
      email: c.email,
      customerName: c.name,
      totalOrders: c.orders,
      returnedOrders: c.returned,
      bracketingOrders: c.bracketing,
      returnRatePct: rate,
      grossSpent: c.spent,
      totalRefunded: c.refunded,
      hiddenLossEstimate: c.hiddenLoss,
      riskTier,
      reasons,
    });
  }
  serialReturners.sort((a, b) => b.hiddenLossEstimate - a.hiddenLossEstimate);

  // Build Variant / Broken-Size Anomaly list
  const variantAnomalies: VariantAnomaly[] = [];
  for (const [productBase, vMap] of prodMap.entries()) {
    const entries = Array.from(vMap.entries()).filter(([, stats]) => stats.orderCount >= 4);
    if (entries.length < 2) continue;

    for (const [variant, stats] of entries) {
      const rate = (stats.returnedOrders / stats.orderCount) * 100;
      const siblings = entries.filter(([vName]) => vName !== variant);
      const sibOrders = siblings.reduce((s, [, x]) => s + x.orderCount, 0);
      const sibReturns = siblings.reduce((s, [, x]) => s + x.returnedOrders, 0);
      const sibAvg = sibOrders > 0 ? (sibReturns / sibOrders) * 100 : 0;

      const ratio = sibAvg > 0.5 ? rate / sibAvg : rate / 5;
      // Flag if variant return rate >= 22% AND at least 1.8x worse than sibling sizes/variants
      if (rate >= 22 && ratio >= 1.8) {
        const severity: 'CRITICAL' | 'WARNING' = rate >= 32 || ratio >= 3 ? 'CRITICAL' : 'WARNING';
        const diagnosis =
          ratio >= 3
            ? `Severe outlier (${ratio.toFixed(1)}x vs other variants). Audit size chart measurements or latest supplier batch for "${variant}".`
            : `Elevated return spike vs sibling variants (${sibAvg.toFixed(1)}% avg). Check fit guide & product photos for "${variant}".`;

        variantAnomalies.push({
          productBase,
          variant,
          sku: stats.sku || '—',
          unitsSold: stats.unitsSold,
          returnedOrders: Math.round(stats.returnedOrders),
          returnRatePct: rate,
          siblingAvgRatePct: sibAvg,
          ratioVsSiblings: ratio,
          refundedValue: stats.refundedValue,
          hiddenLoss: stats.hiddenLoss,
          diagnosis,
          severity,
        });
      }
    }
  }
  variantAnomalies.sort((a, b) => b.hiddenLoss - a.hiddenLoss);

  // Discount code return spikes
  const discountLeaks: DiscountLeak[] = [];
  for (const [code, d] of discMap.entries()) {
    if (d.orders < 5) continue;
    const rate = (d.returnedOrders / d.orders) * 100;
    discountLeaks.push({
      code,
      orders: d.orders,
      returnedOrders: d.returnedOrders,
      returnRatePct: rate,
      storeAvgReturnRatePct: overallReturnRatePct,
      refundedAmount: d.refundedAmount,
    });
  }
  discountLeaks.sort((a, b) => b.returnRatePct - a.returnRatePct);

  const hiddenLossTotal =
    outboundShippingLoss + returnLabelLoss + paymentFeesLost + restockingLoss + unsellableLoss;

  return {
    totalOrders,
    returnedOrders,
    partialRefundOrders,
    fullRefundOrders,
    overallReturnRatePct,
    bracketingOrdersCount,
    grossRevenue,
    grossRefundedAmount,
    hiddenLossTotal,
    hiddenLossBreakdown: {
      outboundShippingLoss,
      returnLabelLoss,
      paymentFeesLost,
      restockingLoss,
      unsellableLoss,
    },
    serialReturners,
    variantAnomalies,
    discountLeaks,
    dateRange: {
      start: dates[0] || '—',
      end: dates[dates.length - 1] || '—',
    },
  };
}

/**
 * Generates an official Shopify-importable Customer Tags CSV
 * so merchants can upload straight into Shopify Admin -> Customers -> Import
 * to exclude serial returners from Free Shipping / Free Returns.
 */
export function buildShopifyTagExportCSV(customers: RiskyCustomer[]): string {
  const headers = ['Email', 'Tags', 'Note'];
  const rows = customers.map((c) => {
    const tags = ['high-return-risk'];
    if (c.bracketingOrders > 0) tags.push('size-bracketer');
    if (c.riskTier === 'CRITICAL') tags.push('exclude-free-returns');
    const note = `Flagged by ReturnLens: ${c.returnedOrders}/${c.totalOrders} orders returned (${Math.round(
      c.returnRatePct
    )}%), est. hidden loss $${c.hiddenLossEstimate.toFixed(0)}.`;
    return [c.email, tags.join(', '), note];
  });
  return toCSV(headers, rows);
}
