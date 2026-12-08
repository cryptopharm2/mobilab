// Centralized, editable product & pricing configuration for Mobilab – Mobile Diagnostics Lab.
// Additional diagnostic products and pack sizes can be added to the PRODUCTS array below.

export const BRAND_INFO = {
  name: 'Mobilab',
  fullName: 'Mobilab – Mobile Diagnostics Lab',
  tagline: 'Know Your Status. Protect Your Future.',
  phoneDisplay: '08070499884',
  phoneHref: 'tel:08070499884',
  whatsappNumber: '2348070499884',
  whatsappBaseUrl: 'https://wa.me/2348070499884',
  whatsappProductEnquiry:
    'https://wa.me/2348070499884?text=' +
    encodeURIComponent(
      'Hello Mobilab, I am interested in purchasing the HPV E6/E7 OncoProtein Rapid Test. Please provide more information.'
    ),
  email: 'mobilediagnosticlab@gmail.com',
  website: 'www.mobilediagnostic.ng',
  instagramHandle: '@mobilediagnostic.ng',
  instagramUrl: 'https://www.instagram.com/mobilediagnostic.ng/',
};

// IMPORTANT:
// Leave unitPrice as null until Mobilab supplies the official selling price.
// To activate live Naira pricing across the storefront, set unitPrice to a numeric value (e.g. 15000)
// and keep SERVER_CATALOG in server.ts synchronized.
export const PRICING_CONFIG = {
  currencySymbol: '₦',
  currencyCode: 'NGN',
  shippingFeeNGN: null, // Set flat shipping fee in NGN when confirmed, e.g. 2500
  placeholderPriceLabel: '₦ — (Configurable)',
  placeholderShippingLabel: 'Confirmed on order review',
  pricingNote:
    'Official Naira pricing is editable in src/data/products.js and server.ts once confirmed by Mobilab.',
};

export function formatNaira(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return PRICING_CONFIG.placeholderPriceLabel;
  }
  return `₦${Number(amount).toLocaleString('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export const STORE_CATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'single-kit', label: 'Single Self-Test' },
  { id: 'multi-pack', label: 'Multi-Packs' },
];

export const PRODUCTS = [
  {
    id: 'hpv-e6-e7-rapid-test',
    slug: 'hpv-test',
    route: '/product/hpv-test',
    sku: 'MLB-HPV-01',
    packLabel: '1 Test Kit',
    categoryId: 'single-kit',
    name: 'HPV E6/E7 OncoProtein Rapid Test',
    subtitle: 'Self Testing – Do It Yourself',
    category: 'Cervical Health Screening',
    shortDescription:
      'Designed to detect HPV E6/E7 oncoproteins associated with certain high-risk HPV types. Private single-kit self-testing option.',
    fullDescription:
      'The Mobilab HPV E6/E7 OncoProtein Rapid Test is a rapid lateral-flow diagnostic screening kit intended for the detection of HPV E6/E7 oncoproteins linked to high-risk human papillomavirus (HPV) types. Designed for private, convenient self-testing when used strictly in accordance with the manufacturer’s official instructions enclosed in the kit.',
    unitPrice: null, // Editable placeholder until Mobilab supplies the official Naira selling price
    availability: 'In Stock · Ready to Order',
    inStock: true,
    images: [
      {
        src: '/src/assets/images/mobilab_product_kit_studio_1796738411283.jpg',
        alt: 'Mobilab HPV E6/E7 OncoProtein Rapid Test box and testing cassette',
        caption: 'Product Box & Rapid Testing Cassette',
      },
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_6.00.58_AM_3df6a88b.jpeg',
        alt: 'Mobilab HPV E6/E7 OncoProtein Rapid Test official promotional overview',
        caption: 'Official Mobilab Product Overview',
      },
    ],
    features: [
      {
        title: 'Detects HPV E6/E7 Oncoproteins',
        description:
          'Designed to detect HPV E6/E7 oncoproteins associated with certain high-risk HPV types.',
      },
      {
        title: 'Private Self-Testing',
        description:
          'A convenient and private self-testing option designed for discreet personal use.',
      },
      {
        title: 'Rapid Results',
        description:
          'Designed to provide results within the timeframe specified in the official product instructions.',
      },
      {
        title: 'Supports Early Action',
        description:
          'Helps users take informed next steps regarding their cervical health with a qualified healthcare professional.',
      },
    ],
    whatsIncluded: [
      'Sealed Mobilab HPV E6/E7 OncoProtein Rapid Test kit packaging',
      'Exact kit components and accessories as listed in the manufacturer’s enclosed package insert',
      'Official manufacturer Instructions for Use (IFU) leaflet',
    ],
    whatsIncludedNote:
      'Detailed component quantities and buffer specifications are confirmed exclusively in the official manufacturer package insert supplied inside each sealed box.',
    usageInformation: [
      'Read the entire official manufacturer Instructions for Use (IFU) enclosed in your kit before opening any sealed components.',
      'Check the expiration date and confirm that all seals on the packaging are intact prior to use.',
      'Follow every sample handling, timing, and result-reading step strictly as printed in the manufacturer’s official guide.',
      'Do not interpret results outside the reading window specified in the official instructions.',
      'Regardless of your result, consult a qualified healthcare professional for medical evaluation, follow-up screening, or guidance.',
    ],
    faqs: [
      {
        question: 'What does the Mobilab HPV E6/E7 OncoProtein Rapid Test detect?',
        answer:
          'It is designed to detect HPV E6/E7 oncoproteins associated with certain high-risk human papillomavirus (HPV) types, in accordance with the product’s intended use.',
      },
      {
        question: 'Does this test diagnose cervical cancer?',
        answer:
          'No. This test does not diagnose cervical cancer, and a negative result does not rule out cervical cancer or eliminate the need for routine clinical screening. Always consult a qualified medical professional for diagnosis and ongoing care.',
      },
      {
        question: 'How do I perform the test?',
        answer:
          'Please follow only the verified, step-by-step official product instructions supplied by the manufacturer inside the sealed Mobilab kit box.',
      },
      {
        question: 'What should I do after reading my result?',
        answer:
          'Follow the result interpretation guidance in the official instructions and seek appropriate medical advice from a licensed healthcare provider to discuss your next steps.',
      },
      {
        question: 'How is the product packaged and delivered?',
        answer:
          'Mobilab prioritizes privacy-conscious shopping and discreet order handling. You can reach our support team on 08070499884 or WhatsApp for delivery coordination across Nigeria.',
      },
    ],
    medicalDisclaimer:
      'Important Medical Disclaimer: The Mobilab HPV E6/E7 OncoProtein Rapid Test is a screening tool intended to support early awareness and informed health decisions. It does not diagnose cervical cancer, and a negative result does not rule out cervical cancer or high-risk HPV infection. Self-testing does not replace professional medical evaluation, Pap smears, HPV DNA laboratory testing, or clinical advice. Always consult a qualified healthcare professional regarding any symptoms, test results, or medical concerns.',
  },
  {
    id: 'hpv-e6-e7-twin-pack',
    slug: 'hpv-test-twin-pack',
    route: '/product/hpv-test-twin-pack',
    sku: 'MLB-HPV-02',
    packLabel: '2 Test Kits',
    categoryId: 'multi-pack',
    name: 'HPV E6/E7 OncoProtein Rapid Test — Twin Pack',
    subtitle: '2 Sealed Kits · Self Testing',
    category: 'Cervical Health Multi-Pack',
    shortDescription:
      'Two individually sealed Mobilab HPV E6/E7 OncoProtein Rapid Test kits in one discreet delivery for shared or repeat personal screening.',
    fullDescription:
      'Contains two individually sealed Mobilab HPV E6/E7 OncoProtein Rapid Test kits, each packaged with the official manufacturer Instructions for Use (IFU). Ideal for households or individuals ordering multiple sealed kits in one discreet shipment.',
    unitPrice: null,
    availability: 'In Stock · Ready to Order',
    inStock: true,
    images: [
      {
        src: '/src/assets/images/mobilab_product_kit_studio_1796738411283.jpg',
        alt: 'Mobilab HPV E6/E7 OncoProtein Rapid Test Twin Pack',
        caption: 'Twin Pack (2 Sealed Kits)',
      },
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_6.00.58_AM_3df6a88b.jpeg',
        alt: 'Mobilab HPV E6/E7 OncoProtein Rapid Test overview',
        caption: 'Official Mobilab Product Overview',
      },
    ],
    features: [
      {
        title: 'Two Individually Sealed Kits',
        description:
          'Each box remains factory-sealed with its own official manufacturer package insert.',
      },
      {
        title: 'Detects HPV E6/E7 Oncoproteins',
        description:
          'Designed to detect HPV E6/E7 oncoproteins associated with certain high-risk HPV types.',
      },
      {
        title: 'Discreet Single Delivery',
        description:
          'Delivered together in privacy-conscious packaging anywhere across Nigeria.',
      },
      {
        title: 'Supports Early Action',
        description:
          'Helps users take informed next steps regarding their cervical health with a healthcare professional.',
      },
    ],
    whatsIncluded: [
      '2 × Sealed Mobilab HPV E6/E7 OncoProtein Rapid Test boxes',
      'Exact kit components and accessories as listed in each manufacturer’s enclosed package insert',
      'Official manufacturer Instructions for Use (IFU) leaflet inside each kit',
    ],
    whatsIncludedNote:
      'Detailed component quantities and buffer specifications are confirmed exclusively in the official manufacturer package insert supplied inside each sealed box.',
    usageInformation: [
      'Read the entire official manufacturer Instructions for Use (IFU) enclosed in your kit before opening any sealed components.',
      'Check the expiration date and confirm that all seals on the packaging are intact prior to use.',
      'Follow every sample handling, timing, and result-reading step strictly as printed in the manufacturer’s official guide.',
      'Do not interpret results outside the reading window specified in the official instructions.',
      'Regardless of your result, consult a qualified healthcare professional for medical evaluation, follow-up screening, or guidance.',
    ],
    faqs: [
      {
        question: 'Are the two kits packaged separately inside the delivery?',
        answer:
          'Yes, each Mobilab HPV E6/E7 OncoProtein Rapid Test kit is individually sealed in its own box with its own official Instructions for Use.',
      },
      {
        question: 'Does this test diagnose cervical cancer?',
        answer:
          'No. This test does not diagnose cervical cancer, and a negative result does not rule out cervical cancer. Always consult a qualified medical professional.',
      },
    ],
    medicalDisclaimer:
      'Important Medical Disclaimer: The Mobilab HPV E6/E7 OncoProtein Rapid Test is a screening tool intended to support early awareness and informed health decisions. It does not diagnose cervical cancer, and a negative result does not rule out cervical cancer or high-risk HPV infection. Always consult a qualified healthcare professional regarding any symptoms, test results, or medical concerns.',
  },
  {
    id: 'hpv-e6-e7-family-pack',
    slug: 'hpv-test-5-pack',
    route: '/product/hpv-test-5-pack',
    sku: 'MLB-HPV-05',
    packLabel: '5 Test Kits',
    categoryId: 'multi-pack',
    name: 'HPV E6/E7 OncoProtein Rapid Test — Care Pack (5 Kits)',
    subtitle: '5 Sealed Kits · Outreach & Group Order',
    category: 'Cervical Health Multi-Pack',
    shortDescription:
      'Five individually sealed Mobilab HPV E6/E7 OncoProtein Rapid Test kits suited for family orders, wellness groups, or outreach coordinators.',
    fullDescription:
      'Contains five individually sealed Mobilab HPV E6/E7 OncoProtein Rapid Test boxes, each complete with the official manufacturer Instructions for Use (IFU). Designed for group wellness purchases and coordinated deliveries across Nigeria.',
    unitPrice: null,
    availability: 'In Stock · Ready to Order',
    inStock: true,
    images: [
      {
        src: '/src/assets/images/mobilab_product_kit_studio_1796738411283.jpg',
        alt: 'Mobilab HPV E6/E7 OncoProtein Rapid Test 5-Kit Care Pack',
        caption: 'Care Pack (5 Sealed Kits)',
      },
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_6.00.58_AM_3df6a88b.jpeg',
        alt: 'Mobilab HPV E6/E7 OncoProtein Rapid Test overview',
        caption: 'Official Mobilab Product Overview',
      },
    ],
    features: [
      {
        title: 'Five Sealed Individual Boxes',
        description:
          'Each box is individually sealed for hygienic storage and distribution.',
      },
      {
        title: 'Detects HPV E6/E7 Oncoproteins',
        description:
          'Designed to detect HPV E6/E7 oncoproteins associated with certain high-risk HPV types.',
      },
      {
        title: 'Direct Support Coordination',
        description:
          'Dedicated WhatsApp and phone support (08070499884) for group or outreach delivery.',
      },
      {
        title: 'Supports Early Action',
        description:
          'Encourages timely follow-up and professional clinical consultation.',
      },
    ],
    whatsIncluded: [
      '5 × Sealed Mobilab HPV E6/E7 OncoProtein Rapid Test boxes',
      'Exact kit components and accessories as listed in each manufacturer’s enclosed package insert',
      'Official manufacturer Instructions for Use (IFU) leaflet inside each kit',
    ],
    whatsIncludedNote:
      'Detailed component quantities and buffer specifications are confirmed exclusively in the official manufacturer package insert supplied inside each sealed box.',
    usageInformation: [
      'Read the entire official manufacturer Instructions for Use (IFU) enclosed in your kit before opening any sealed components.',
      'Check the expiration date and confirm that all seals on the packaging are intact prior to use.',
      'Follow every sample handling, timing, and result-reading step strictly as printed in the manufacturer’s official guide.',
      'Do not interpret results outside the reading window specified in the official instructions.',
      'Regardless of your result, consult a qualified healthcare professional for medical evaluation, follow-up screening, or guidance.',
    ],
    faqs: [
      {
        question: 'Can I request custom quantities above 5 kits?',
        answer:
          'Yes, you can adjust quantity in your shopping cart or contact Mobilab directly on 08070499884 / WhatsApp for larger wellness or clinic orders.',
      },
      {
        question: 'Does this test diagnose cervical cancer?',
        answer:
          'No. This test does not diagnose cervical cancer, and a negative result does not rule out cervical cancer. Always consult a qualified medical professional.',
      },
    ],
    medicalDisclaimer:
      'Important Medical Disclaimer: The Mobilab HPV E6/E7 OncoProtein Rapid Test is a screening tool intended to support early awareness and informed health decisions. It does not diagnose cervical cancer, and a negative result does not rule out cervical cancer or high-risk HPV infection. Always consult a qualified healthcare professional regarding any symptoms, test results, or medical concerns.',
  },
];

export const NIGERIAN_STATES = [
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'FCT - Abuja',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
];

export const PLACEHOLDER_TESTIMONIALS = [
  {
    id: 'placeholder-1',
    name: 'Amaka O.',
    location: 'Lagos',
    label: 'Sample Customer Review Placeholder',
    quote:
      'Ordering online was straightforward and private, and the customer support line answered my delivery questions promptly.',
  },
  {
    id: 'placeholder-2',
    name: 'Zainab M.',
    location: 'Abuja',
    label: 'Sample Customer Review Placeholder',
    quote:
      'I appreciated the clear focus on women’s health awareness and having access to a discreet self-testing option at home.',
  },
  {
    id: 'placeholder-3',
    name: 'Chidinma E.',
    location: 'Port Harcourt',
    label: 'Sample Customer Review Placeholder',
    quote:
      'Seamless checkout and thoughtful packaging. The WhatsApp support team made confirming my delivery details effortless.',
  },
];

export function getProductBySlug(slug) {
  return PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
}
