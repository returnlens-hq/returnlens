import { toCSV } from './csvParser';

/**
 * Generates a realistic 240-order Shopify Apparel Store export CSV
 * using exact official Shopify Orders Export column headers (including multi-line orders).
 */
export function generateSampleShopifyCSV(): string {
  const headers = [
    'Name',
    'Email',
    'Financial Status',
    'Created at',
    'Subtotal',
    'Shipping',
    'Taxes',
    'Total',
    'Discount Code',
    'Refunded Amount',
    'Lineitem quantity',
    'Lineitem name',
    'Lineitem price',
    'Lineitem sku',
    'Billing Name',
    'Tags',
  ];

  const rows: (string | number)[][] = [];
  let orderNum = 2001;

  // Deterministic pseudo-random generator so demo always produces crisp, believable insights
  let seed = 4207;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const formatDate = (daysAgo: number) => {
    const d = new Date(2026, 11, 17);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().slice(0, 10) + ' 14:22:10 -0500';
  };

  const products = [
    {
      base: 'Merino Wool Overcoat',
      price: 220,
      skuPrefix: 'MWO',
      variants: [
        { name: 'S / Charcoal', returnProb: 0.08 },
        { name: 'M / Charcoal', returnProb: 0.44 }, // BROKEN SIZE CHART!
        { name: 'L / Charcoal', returnProb: 0.09 },
        { name: 'XL / Charcoal', returnProb: 0.11 },
      ],
    },
    {
      base: 'Everyday Runner Sneaker',
      price: 145,
      skuPrefix: 'ERS',
      variants: [
        { name: 'US 8', returnProb: 0.07 },
        { name: 'US 9', returnProb: 0.39 }, // SUPPLIER BATCH DEFECT!
        { name: 'US 10', returnProb: 0.08 },
        { name: 'US 11', returnProb: 0.06 },
      ],
    },
    {
      base: 'Tailored Linen Trousers',
      price: 118,
      skuPrefix: 'TLT',
      variants: [
        { name: '30 / Sand', returnProb: 0.09 },
        { name: '32 / Sand', returnProb: 0.1 },
        { name: '34 / Sand', returnProb: 0.36 }, // FIT SKEW!
        { name: '36 / Sand', returnProb: 0.08 },
      ],
    },
    {
      base: 'Heavyweight Cotton Hoodie',
      price: 88,
      skuPrefix: 'HCH',
      variants: [
        { name: 'S / Slate', returnProb: 0.06 },
        { name: 'M / Slate', returnProb: 0.07 },
        { name: 'L / Slate', returnProb: 0.06 },
      ],
    },
  ];

  // 1) Inject 6 unmistakable Serial Returners & Bracketers
  const repeatOffenders = [
    { email: 'claire.bennett92@gmail.com', name: 'Claire Bennett', orders: 6, bracketCount: 3, prodIdx: 0 },
    { email: 'marcus.vance@outlook.com', name: 'Marcus Vance', orders: 5, bracketCount: 2, prodIdx: 1 },
    { email: 'hannah.l.brooks@icloud.com', name: 'Hannah Brooks', orders: 5, bracketCount: 2, prodIdx: 2 },
    { email: 'devon.kline88@gmail.com', name: 'Devon Kline', orders: 4, bracketCount: 1, prodIdx: 0 },
    { email: 'sophia.chen.nyc@gmail.com', name: 'Sophia Chen', orders: 4, bracketCount: 2, prodIdx: 1 },
    { email: 'tyler.ramirez@yahoo.com', name: 'Tyler Ramirez', orders: 3, bracketCount: 1, prodIdx: 2 },
  ];

  for (const offender of repeatOffenders) {
    const prod = products[offender.prodIdx];
    for (let k = 0; k < offender.orders; k++) {
      const id = `#${orderNum++}`;
      const daysAgo = Math.floor(rand() * 55) + 2;
      const isBracket = k < offender.bracketCount;

      if (isBracket) {
        // Multi-line Shopify order: buys 2 sizes, keeps 1 or returns both!
        const v1 = prod.variants[1];
        const v2 = prod.variants[2];
        const subtotal = prod.price * 2;
        const refunded = prod.price;
        rows.push([
          id,
          offender.email,
          'partially_refunded',
          formatDate(daysAgo),
          subtotal,
          0,
          0,
          subtotal,
          'TIKTOK20',
          refunded,
          1,
          `${prod.base} - ${v1.name}`,
          prod.price,
          `${prod.skuPrefix}-${v1.name.split(' ')[0]}`,
          offender.name,
          'free-shipping',
        ]);
        // Second line item row (Shopify leaves order-level columns blank!)
        rows.push([
          id,
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          1,
          `${prod.base} - ${v2.name}`,
          prod.price,
          `${prod.skuPrefix}-${v2.name.split(' ')[0]}`,
          '',
          '',
        ]);
      } else {
        const v = prod.variants[1];
        const refunded = k < offender.orders - 1 ? prod.price : 0;
        rows.push([
          id,
          offender.email,
          refunded > 0 ? 'refunded' : 'paid',
          formatDate(daysAgo),
          prod.price,
          0,
          0,
          prod.price,
          k % 2 === 0 ? 'TIKTOK20' : '',
          refunded,
          1,
          `${prod.base} - ${v.name}`,
          prod.price,
          `${prod.skuPrefix}-${v.name.split(' ')[0]}`,
          offender.name,
          '',
        ]);
      }
    }
  }

  // 2) Inject 215 normal store orders across variants & promo codes
  const firstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Emma', 'Liam', 'Noah', 'Olivia', 'Ava', 'Lucas', 'Mia', 'Ethan'];
  const lastNames = ['Miller', 'Davis', 'Garcia', 'Wilson', 'Anderson', 'Thomas', 'Moore', 'Jackson', 'White', 'Harris', 'Martin', 'Clark'];
  const promos = ['', '', '', '', 'WELCOME10', 'WELCOME10', 'TIKTOK20', 'VIP15'];

  for (let i = 0; i < 215; i++) {
    const id = `#${orderNum++}`;
    const prod = products[Math.floor(rand() * products.length)];
    const v = prod.variants[Math.floor(rand() * prod.variants.length)];
    const promo = promos[Math.floor(rand() * promos.length)];
    const promoPenalty = promo === 'TIKTOK20' ? 0.16 : 0;
    const isReturned = rand() < v.returnProb + promoPenalty;

    const fn = firstNames[Math.floor(rand() * firstNames.length)];
    const ln = lastNames[Math.floor(rand() * lastNames.length)];
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${10 + (i % 89)}@gmail.com`;
    const daysAgo = Math.floor(rand() * 60) + 1;
    const discountMult = promo === 'TIKTOK20' ? 0.8 : promo === 'VIP15' ? 0.85 : promo === 'WELCOME10' ? 0.9 : 1;
    const total = Number((prod.price * discountMult).toFixed(2));

    rows.push([
      id,
      email,
      isReturned ? 'refunded' : 'paid',
      formatDate(daysAgo),
      total,
      0,
      0,
      total,
      promo,
      isReturned ? total : 0,
      1,
      `${prod.base} - ${v.name}`,
      prod.price,
      `${prod.skuPrefix}-${v.name.split(' ')[0]}`,
      `${fn} ${ln}`,
      '',
    ]);
  }

  return toCSV(headers, rows);
}
