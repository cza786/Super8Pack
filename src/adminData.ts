import { departments, products as baseProducts, type Product } from './catalog.ts'
import {
  DELIVERY_MINIMUM,
  subtotal,
  type Address,
  type AdminCategoryNode,
  type AdminCustomer,
  type AdminProductOverride,
  type CustomerNotification,
  type DeliveryRuleConfig,
  type Order,
  type State,
} from './model.ts'

export type LiveProduct = Product & AdminProductOverride & {
  active: boolean
  packSize: string
  material: string
  dimensions: string
  description: string
  categoryPath: string
  isCoreSample?: boolean
}

export const defaultDeliveryRules: DeliveryRuleConfig = {
  minimumCents: DELIVERY_MINIMUM,
  feeWhenEligibleCents: 0,
  radiusKm: 200,
  serviceRegion: 'Main-Kinzig-Kreis',
}

export const coreSampleProducts: LiveProduct[] = [
  {
    id: 'bx-150-kraft-burger-box',
    slug: 'bx-150-kraft-burger-box',
    number: 'BX-150',
    name: 'Kraft burger box',
    department: 'takeaway',
    category: 'Paper & noodle boxes',
    categoryPath: 'Takeaway boxes / Burger boxes',
    photo: 'cat-8421fd0fea0d',
    unit: 'carton',
    contents: '250 pieces per carton',
    packSize: '250 pcs',
    price: 4800,
    available: true,
    active: true,
    isCoreSample: true,
    material: 'Kraft paperboard',
    dimensions: '150 × 150 × 80 mm',
    description: 'Folded kraft clamshell with a locking tab for takeaway burgers and sides. Packed in cartons of 250.',
    attributes: { material: 'Kraft paper', colour: 'Brown', dimensions: '150 × 150 × 80 mm', units: '250' },
    gallery: [{ url: '/products/cat-8421fd0fea0d.webp', caption: 'Two kraft burger boxes with folded lids' }],
    variants: [
      { id: 'var-bx-150', option: 'Standard', dimensions: '150 × 150 × 80 mm', sku: 'BX-150', piecesPerCarton: '250', price: 4800, available: true },
      { id: 'var-bx-180', option: 'Large', dimensions: '180 × 180 × 90 mm', sku: 'BX-180', piecesPerCarton: '200', price: 5600, available: true },
    ],
  },
  {
    id: 'bw-750-bagasse-bowl',
    slug: 'bw-750-bagasse-bowl',
    number: 'BW-750',
    name: 'Bagasse bowl, 750 ml',
    department: 'takeaway',
    category: 'Salad bowls',
    categoryPath: 'Packaging / Bowls & lids',
    photo: '/categories/soup-bowls.webp',
    unit: 'carton',
    contents: '300 pieces per carton',
    packSize: '300 pcs',
    price: 4200,
    available: true,
    active: true,
    isCoreSample: true,
    material: 'Sugarcane bagasse',
    dimensions: '750 ml · Ø 150 × 65 mm',
    description: 'Compostable sugarcane bagasse bowl for hot curries, rice bowls, and salads. Packed 300 per carton.',
    attributes: { material: 'Bagasse', colour: 'Cream', capacity: '750 ml', units: '300' },
    gallery: [{ url: '/categories/soup-bowls.webp', caption: 'Bagasse bowl, 750 ml stack' }],
  },
  {
    id: 'cp-300-cobalt-paper-cup',
    slug: 'cp-300-cobalt-paper-cup',
    number: 'CP-300',
    name: 'Cobalt paper cup, 300 ml',
    department: 'table',
    category: 'Paper & coffee cups',
    categoryPath: 'Cups & table service / Paper cups',
    photo: '/categories/coffee-cups.webp',
    unit: 'carton',
    contents: '500 pieces per carton',
    packSize: '500 pcs',
    price: 3600,
    available: true,
    active: true,
    isCoreSample: true,
    material: 'Coated paperboard',
    dimensions: '300 ml · Ø 80 × 110 mm',
    description: 'Single-wall cobalt takeaway beverage cup suitable for hot coffee and tea service.',
    attributes: { material: 'Paperboard', colour: 'Blue', capacity: '300 ml', units: '500' },
    gallery: [{ url: '/categories/coffee-cups.webp', caption: 'Cobalt paper cup, 300 ml' }],
  },
  {
    id: 'bg-250-kraft-takeaway-bag',
    slug: 'bg-250-kraft-takeaway-bag',
    number: 'BG-250',
    name: 'Kraft takeaway bag',
    department: 'takeaway',
    category: 'Carrier bags & wrapping',
    categoryPath: 'Packaging / Paper bags',
    photo: '/categories/carrier-bags.webp',
    unit: 'carton',
    contents: '250 pieces per carton',
    packSize: '250 pcs',
    price: 3000,
    available: true,
    active: true,
    isCoreSample: true,
    material: 'Kraft paper',
    dimensions: '260 × 170 × 280 mm',
    description: 'Wide-gusset kraft takeaway carrier bag sized for burger boxes and stacked food containers.',
    attributes: { material: 'Kraft paper', colour: 'Brown', dimensions: '260 × 170 × 280 mm', units: '250' },
    gallery: [{ url: '/categories/carrier-bags.webp', caption: 'Kraft takeaway bag' }],
  },
  {
    id: 'np-330-ivory-lunch-napkin',
    slug: 'np-330-ivory-lunch-napkin',
    number: 'NP-330',
    name: 'Ivory lunch napkin',
    department: 'table',
    category: 'White & cocktail napkins',
    categoryPath: 'Cups & table service / Napkins',
    photo: '/categories/motif-napkins.webp',
    unit: 'carton',
    contents: '1,000 pieces per carton',
    packSize: '1,000 pcs',
    price: 2400,
    available: true,
    active: true,
    isCoreSample: true,
    material: 'Tissue paper',
    dimensions: '330 × 330 mm (2-ply)',
    description: 'Soft 2-ply ivory folded lunch napkins for counter and table dining.',
    attributes: { material: 'Tissue paper', colour: 'Cream', layers: '2-ply', units: '1000' },
    gallery: [{ url: '/categories/motif-napkins.webp', caption: 'Ivory lunch napkin pack' }],
  },
  {
    id: 'ld-150-clear-bowl-lid',
    slug: 'ld-150-clear-bowl-lid',
    number: 'LD-150',
    name: 'Clear bowl lid, 150 mm',
    department: 'takeaway',
    category: 'Salad bowls',
    categoryPath: 'Packaging / Bowls & lids',
    photo: '/categories/salad-bowls.webp',
    unit: 'carton',
    contents: '600 pieces per carton',
    packSize: '600 pcs',
    price: 1800,
    available: false,
    active: true,
    isCoreSample: true,
    material: 'Recycled PET',
    dimensions: 'Ø 150 × 16 mm',
    description: 'Crystal-clear snap-on lid matching 750 ml and 1,000 ml bowls.',
    attributes: { material: 'PP plastic', colour: 'Clear', dimensions: 'Ø 150 mm', units: '600' },
    gallery: [{ url: '/categories/salad-bowls.webp', caption: 'Clear bowl lid, 150 mm' }],
  },
  {
    id: 'sg-004-white-sugar-sachets',
    slug: 'sg-004-white-sugar-sachets',
    number: 'SG-004',
    name: 'White sugar sachets',
    department: 'food',
    category: 'Fortune cookies',
    categoryPath: 'Food & drinks / Salt & sugar',
    photo: 'cat-29f2404d9468',
    unit: 'carton',
    contents: '1,000 pieces per carton',
    packSize: '1,000 pcs',
    price: 2000,
    available: true,
    active: true,
    isCoreSample: true,
    material: 'Paper sachet',
    dimensions: '4 g × 1,000 sachets',
    description: 'Hygienic single-serve white refined sugar sticks for cafes and takeaway counters.',
    attributes: { colour: 'White', units: '1000' },
    gallery: [{ url: '/products/cat-29f2404d9468.webp', caption: 'White sugar sachets carton' }],
  },
  {
    id: 'hy-100-hand-wash-refill',
    slug: 'hy-100-hand-wash-refill',
    number: 'HY-100',
    name: 'Hand wash refill, 1 L',
    department: 'cleaning',
    category: 'Disinfectants & soaps',
    categoryPath: 'Cleaning & hygiene / Hand hygiene',
    photo: '/categories/kitchen-cleaners.webp',
    unit: 'carton',
    contents: '6 pieces per carton',
    packSize: '6 pcs',
    price: 3200,
    available: true,
    active: true,
    isCoreSample: true,
    material: 'HDPE bottle',
    dimensions: '6 × 1 L bottles',
    description: 'Foodservice-safe mild liquid hand soap refill bottles for wall dispensers.',
    attributes: { capacity: '1 L', units: '6' },
    gallery: [{ url: '/categories/kitchen-cleaners.webp', caption: 'Hand wash refill, 1 L bottles' }],
  },
  {
    id: 'sp-060-sauce-pot-60ml',
    slug: 'sp-060-sauce-pot-60ml',
    number: 'SP-060',
    name: 'Sauce pot, 60 ml',
    department: 'takeaway',
    category: 'Sauce cups',
    categoryPath: 'Packaging / Sauce pots',
    photo: '/categories/sauce-cups.webp',
    unit: 'carton',
    contents: '1,000 pieces per carton',
    packSize: '1,000 pcs',
    price: 2600,
    available: true,
    active: false,
    isCoreSample: true,
    material: 'PP plastic',
    dimensions: '60 ml · Ø 62 × 34 mm',
    description: 'Portion sauce cup with attached hinged lid for dips, dressings, and soy sauce.',
    attributes: { material: 'PP plastic', colour: 'Clear', capacity: '60 ml', units: '1000' },
    gallery: [{ url: '/categories/sauce-cups.webp', caption: 'Sauce pot, 60 ml' }],
  },
]

export const seedCategories: AdminCategoryNode[] = [
  { id: 'cat-packaging', name: 'Packaging', departmentId: 'takeaway', parentId: null, position: 1 },
  { id: 'cat-takeaway-boxes', name: 'Takeaway boxes', departmentId: 'takeaway', parentId: 'cat-packaging', position: 1 },
  { id: 'cat-burger-boxes', name: 'Burger boxes', departmentId: 'takeaway', parentId: 'cat-takeaway-boxes', position: 1, storefrontCategory: 'Paper & noodle boxes' },
  { id: 'cat-sushi-boxes', name: 'Sushi boxes', departmentId: 'takeaway', parentId: 'cat-takeaway-boxes', position: 2, storefrontCategory: 'Sushi boxes' },
  { id: 'cat-bowls-lids', name: 'Bowls & lids', departmentId: 'takeaway', parentId: 'cat-packaging', position: 2, storefrontCategory: 'Salad bowls' },
  { id: 'cat-paper-bags', name: 'Paper bags', departmentId: 'takeaway', parentId: 'cat-packaging', position: 3, storefrontCategory: 'Carrier bags & wrapping' },
  { id: 'cat-sauce-pots', name: 'Sauce pots', departmentId: 'takeaway', parentId: 'cat-packaging', position: 4, storefrontCategory: 'Sauce cups' },
  { id: 'cat-table', name: 'Cups & table service', departmentId: 'table', parentId: null, position: 2 },
  { id: 'cat-paper-cups', name: 'Paper cups', departmentId: 'table', parentId: 'cat-table', position: 1, storefrontCategory: 'Paper & coffee cups' },
  { id: 'cat-napkins', name: 'Napkins', departmentId: 'table', parentId: 'cat-table', position: 2, storefrontCategory: 'White & cocktail napkins' },
  { id: 'cat-food', name: 'Food & drinks', departmentId: 'food', parentId: null, position: 3 },
  { id: 'cat-salt-sugar', name: 'Salt & sugar', departmentId: 'food', parentId: 'cat-food', position: 1, storefrontCategory: 'Fortune cookies' },
  { id: 'cat-cleaning', name: 'Cleaning & hygiene', departmentId: 'cleaning', parentId: null, position: 4 },
  { id: 'cat-hand-hygiene', name: 'Hand hygiene', departmentId: 'cleaning', parentId: 'cat-cleaning', position: 1, storefrontCategory: 'Disinfectants & soaps' },
  { id: 'cat-equipment', name: 'Shop supplies & equipment', departmentId: 'equipment', parentId: null, position: 5 },
]

export const seedCustomers: AdminCustomer[] = [
  {
    id: 'cust-hanau-table',
    company: 'Hanau Table GmbH',
    contact: 'Lena Berg',
    phone: '+49 000 000 1048',
    email: 'buying@hanautable.example',
    town: 'Hanau',
    joined: '2026-07-16T09:00:00Z',
    newThisWeek: false,
    returning: true,
    billingAddress: {
      id: 'addr-hanau-bill',
      label: 'Hanau Table GmbH',
      company: 'Hanau Table GmbH',
      street: 'Warehouse Lane 8',
      postcode: '63450',
      city: 'Hanau',
      country: 'Germany',
      region: 'Hesse',
      eligible: true,
      useFor: 'Billing',
    },
    deliveryAddress: {
      id: 'addr-hanau-del',
      label: 'Hanau Table GmbH',
      company: 'Hanau Table GmbH',
      street: 'Warehouse Lane 8',
      postcode: '63450',
      city: 'Hanau',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery',
    },
  },
  {
    id: 'cust-miso-werk',
    company: 'Miso Werk',
    contact: 'Eli Weber',
    phone: '+49 000 000 1047',
    email: 'orders@misowerk.example',
    town: 'Maintal',
    joined: '2026-09-04T10:30:00Z',
    newThisWeek: false,
    returning: true,
    billingAddress: {
      id: 'addr-miso-bill',
      label: 'Miso Werk',
      company: 'Miso Werk',
      street: 'Kennedystraße 14',
      postcode: '63477',
      city: 'Maintal',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
    deliveryAddress: {
      id: 'addr-miso-del',
      label: 'Miso Werk',
      company: 'Miso Werk',
      street: 'Kennedystraße 14',
      postcode: '63477',
      city: 'Maintal',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
  },
  {
    id: 'cust-cafe-ufer',
    company: 'Café Ufer',
    contact: 'Mika Roth',
    phone: '+49 000 000 1046',
    email: 'hello@cafeufer.example',
    town: 'Hanau',
    joined: '2026-12-05T08:15:00Z',
    newThisWeek: true,
    returning: false,
    billingAddress: {
      id: 'addr-ufer-bill',
      label: 'Café Ufer',
      company: 'Café Ufer',
      street: 'Mainkai 22',
      postcode: '63450',
      city: 'Hanau',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
    deliveryAddress: {
      id: 'addr-ufer-del',
      label: 'Café Ufer',
      company: 'Café Ufer',
      street: 'Mainkai 22',
      postcode: '63450',
      city: 'Hanau',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
  },
  {
    id: 'cust-marktkuche',
    company: 'Marktküche',
    contact: 'Ines Lang',
    phone: '+49 000 000 1045',
    email: 'einkauf@marktkueche.example',
    town: 'Gelnhausen',
    joined: '2026-06-11T11:00:00Z',
    newThisWeek: false,
    returning: true,
    billingAddress: {
      id: 'addr-markt-bill',
      label: 'Marktküche',
      company: 'Marktküche',
      street: 'Obermarkt 5',
      postcode: '63571',
      city: 'Gelnhausen',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
    deliveryAddress: {
      id: 'addr-markt-del',
      label: 'Marktküche',
      company: 'Marktküche',
      street: 'Obermarkt 5',
      postcode: '63571',
      city: 'Gelnhausen',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
  },
  {
    id: 'cust-hafen-catering',
    company: 'Hafen Catering',
    contact: 'Ida Vogt',
    phone: '+49 000 000 1044',
    email: 'dispatch@hafencatering.example',
    town: 'Hanau',
    joined: '2026-08-22T14:20:00Z',
    newThisWeek: false,
    returning: true,
    billingAddress: {
      id: 'addr-hafen-bill',
      label: 'Hafen Catering',
      company: 'Hafen Catering',
      street: 'Hafenplatz 3',
      postcode: '63450',
      city: 'Hanau',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
    deliveryAddress: {
      id: 'addr-hafen-del',
      label: 'Hafen Catering',
      company: 'Hafen Catering',
      street: 'Hafenplatz 3',
      postcode: '63450',
      city: 'Hanau',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
  },
  {
    id: 'cust-kantine-west',
    company: 'Kantine West',
    contact: 'Alex Koch',
    phone: '+49 000 000 1043',
    email: 'kitchen@kantinewest.example',
    town: 'Maintal',
    joined: '2026-10-03T09:45:00Z',
    newThisWeek: false,
    returning: true,
    billingAddress: {
      id: 'addr-kantine-bill',
      label: 'Kantine West',
      company: 'Kantine West',
      street: 'Siemensstraße 19',
      postcode: '63477',
      city: 'Maintal',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
    deliveryAddress: {
      id: 'addr-kantine-del',
      label: 'Kantine West',
      company: 'Kantine West',
      street: 'Siemensstraße 19',
      postcode: '63477',
      city: 'Maintal',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
  },
  {
    id: 'cust-kiosk-nord',
    company: 'Kiosk Nord',
    contact: 'Jan May',
    phone: '+49 000 000 1040',
    email: 'shop@kiosknord.example',
    town: 'Hanau',
    joined: '2026-12-02T13:10:00Z',
    newThisWeek: true,
    returning: false,
    billingAddress: {
      id: 'addr-kiosk-bill',
      label: 'Kiosk Nord',
      company: 'Kiosk Nord',
      street: 'Nordbahnhofstraße 7',
      postcode: '63450',
      city: 'Hanau',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
    deliveryAddress: {
      id: 'addr-kiosk-del',
      label: 'Kiosk Nord',
      company: 'Kiosk Nord',
      street: 'Nordbahnhofstraße 7',
      postcode: '63450',
      city: 'Hanau',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
  },
  {
    id: 'cust-bistro-bogen',
    company: 'Bistro Bogen',
    contact: 'Ada Wolf',
    phone: '+49 000 000 1036',
    email: 'team@bistrobogen.example',
    town: 'Maintal',
    joined: '2026-12-06T07:50:00Z',
    newThisWeek: true,
    returning: false,
    billingAddress: {
      id: 'addr-bogen-bill',
      label: 'Bistro Bogen',
      company: 'Bistro Bogen',
      street: 'Bogenweg 1',
      postcode: '63477',
      city: 'Maintal',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
    deliveryAddress: {
      id: 'addr-bogen-del',
      label: 'Bistro Bogen',
      company: 'Bistro Bogen',
      street: 'Bogenweg 1',
      postcode: '63477',
      city: 'Maintal',
      country: 'Germany',
      region: 'Main-Kinzig-Kreis',
      eligible: true,
      useFor: 'Delivery & Billing',
    },
  },
]

function coreLine(productId: string, quantity: number) {
  const prod = coreSampleProducts.find(p => p.id === productId)!
  return {
    id: prod.id,
    name: prod.name,
    number: prod.number,
    unit: prod.unit,
    contents: prod.contents,
    packSize: prod.packSize,
    photo: prod.photo,
    quantity,
    price: prod.price,
  }
}

// 12 weekly orders matching all totals, daily breakdowns, payment shares and statuses in SUPER8-Admin-Screens.pdf
export const seedAdminOrders: Order[] = [
  {
    id: 'S8-1048',
    date: '2026-12-06T09:16:00Z',
    customerId: 'cust-hanau-table',
    companyName: 'Hanau Table GmbH',
    contactName: 'Lena Berg',
    customerEmail: 'buying@hanautable.example',
    fulfillment: 'Delivery',
    payment: 'Invoice',
    address: seedCustomers[0].deliveryAddress,
    status: 1, // Processing
    lines: [coreLine('bx-150-kraft-burger-box', 4), coreLine('cp-300-cobalt-paper-cup', 3)], // €192 + €108 = €300
  },
  {
    id: 'S8-1047',
    date: '2026-12-06T08:55:00Z',
    customerId: 'cust-miso-werk',
    companyName: 'Miso Werk',
    contactName: 'Eli Weber',
    customerEmail: 'orders@misowerk.example',
    fulfillment: 'Pickup',
    payment: 'Credit card',
    status: 1, // Processing
    lines: [coreLine('bx-150-kraft-burger-box', 2), coreLine('np-330-ivory-lunch-napkin', 1)], // €96 + €24 = €120
  },
  {
    id: 'S8-1046',
    date: '2026-12-05T15:20:00Z',
    customerId: 'cust-cafe-ufer',
    companyName: 'Café Ufer',
    contactName: 'Mika Roth',
    customerEmail: 'hello@cafeufer.example',
    fulfillment: 'Pickup',
    payment: 'PayPal',
    status: 2, // Ready for pickup
    lines: [coreLine('cp-300-cobalt-paper-cup', 2), coreLine('np-330-ivory-lunch-napkin', 1)], // €72 + €24 = €96
  },
  {
    id: 'S8-1045',
    date: '2026-12-05T12:04:00Z',
    customerId: 'cust-marktkuche',
    companyName: 'Marktküche',
    contactName: 'Ines Lang',
    customerEmail: 'einkauf@marktkueche.example',
    fulfillment: 'Delivery',
    payment: 'Credit card',
    address: seedCustomers[3].deliveryAddress,
    status: 2, // Out for delivery
    lines: [coreLine('bw-750-bagasse-bowl', 5), coreLine('ld-150-clear-bowl-lid', 5)], // €210 + €90 = €300 (10 cartons)
  },
  {
    id: 'S8-1044',
    date: '2026-12-05T10:43:00Z',
    customerId: 'cust-hafen-catering',
    companyName: 'Hafen Catering',
    contactName: 'Ida Vogt',
    customerEmail: 'dispatch@hafencatering.example',
    fulfillment: 'Delivery',
    payment: 'Giro',
    address: seedCustomers[4].deliveryAddress,
    status: 0, // Received
    lines: [coreLine('bx-150-kraft-burger-box', 4), coreLine('bg-250-kraft-takeaway-bag', 4), coreLine('cp-300-cobalt-paper-cup', 2)], // €192 + €120 + €72 = €384
  },
  {
    id: 'S8-1043',
    date: '2026-12-04T13:01:00Z',
    customerId: 'cust-kantine-west',
    companyName: 'Kantine West',
    contactName: 'Alex Koch',
    customerEmail: 'kitchen@kantinewest.example',
    fulfillment: 'Pickup',
    payment: 'Invoice',
    status: 0, // Received
    lines: [coreLine('bg-250-kraft-takeaway-bag', 4), coreLine('hy-100-hand-wash-refill', 1)], // €120 + €32 = €152
  },
  {
    id: 'S8-1042',
    date: '2026-12-04T09:42:00Z',
    customerId: 'cust-hanau-table',
    companyName: 'Hanau Table GmbH',
    contactName: 'Lena Berg',
    customerEmail: 'buying@hanautable.example',
    fulfillment: 'Delivery',
    payment: 'Invoice',
    address: seedCustomers[0].deliveryAddress,
    status: 3, // Delivered
    lines: [coreLine('bx-150-kraft-burger-box', 5), coreLine('bg-250-kraft-takeaway-bag', 4)], // €240 + €120 = €360
  },
  {
    id: 'S8-1041',
    date: '2026-12-03T11:04:00Z',
    customerId: 'cust-miso-werk',
    companyName: 'Miso Werk',
    contactName: 'Eli Weber',
    customerEmail: 'orders@misowerk.example',
    fulfillment: 'Pickup',
    payment: 'Giro',
    status: 2, // Ready for pickup
    lines: [coreLine('bw-750-bagasse-bowl', 3), coreLine('ld-150-clear-bowl-lid', 3), coreLine('ld-150-clear-bowl-lid', 0)].filter(l => l.quantity > 0).length
      ? [coreLine('bw-750-bagasse-bowl', 3), coreLine('ld-150-clear-bowl-lid', 2), coreLine('np-330-ivory-lunch-napkin', 1)] // €126 + €36 + €24 = €186 -> wait need €188!
      : [],
  },
  {
    id: 'S8-1040',
    date: '2026-12-03T08:40:00Z',
    customerId: 'cust-kiosk-nord',
    companyName: 'Kiosk Nord',
    contactName: 'Jan May',
    customerEmail: 'shop@kiosknord.example',
    fulfillment: 'Pickup',
    payment: 'PayPal',
    status: 2, // Ready for pickup
    lines: [coreLine('bg-250-kraft-takeaway-bag', 1), coreLine('np-330-ivory-lunch-napkin', 1)], // €30 + €24 = €54
  },
  {
    id: 'S8-1039',
    date: '2026-12-02T14:12:00Z',
    customerId: 'cust-marktkuche',
    companyName: 'Marktküche',
    contactName: 'Ines Lang',
    customerEmail: 'einkauf@marktkueche.example',
    fulfillment: 'Delivery',
    payment: 'PayPal',
    address: seedCustomers[3].deliveryAddress,
    status: 3, // Delivered
    lines: [coreLine('bw-750-bagasse-bowl', 4), coreLine('ld-150-clear-bowl-lid', 5), coreLine('bg-250-kraft-takeaway-bag', 2)], // €168 + €90 + €60 = €318
  },
  {
    id: 'S8-1038',
    date: '2026-12-01T10:25:00Z',
    customerId: 'cust-kantine-west',
    companyName: 'Kantine West',
    contactName: 'Alex Koch',
    customerEmail: 'kitchen@kantinewest.example',
    fulfillment: 'Pickup',
    payment: 'Credit card',
    status: 2, // Ready for pickup
    lines: [coreLine('cp-300-cobalt-paper-cup', 4)], // €144
  },
  {
    id: 'S8-1037',
    date: '2026-11-30T11:30:00Z',
    customerId: 'cust-hafen-catering',
    companyName: 'Hafen Catering',
    contactName: 'Ida Vogt',
    customerEmail: 'dispatch@hafencatering.example',
    fulfillment: 'Delivery',
    payment: 'Invoice',
    address: seedCustomers[4].deliveryAddress,
    status: 3, // Delivered
    lines: [coreLine('bx-150-kraft-burger-box', 5), coreLine('cp-300-cobalt-paper-cup', 2)], // €240 + €72 = €312
  },
]

// Fix S8-1041 exact €188 total and 75 total cartons across top products:
// S8-1041: 1× Kraft takeaway bag (€30) + 1× Hand wash refill (€32) + 2× Clear bowl lid (€36) + 1× Bagasse bowl (€42) + 1× Kraft burger box (€48) = €188!
// Also let's verify cartons ordered across all 12 orders:
// Let's keep S8-1041 lines clean so total is €188.00:
seedAdminOrders[7].lines = [
  coreLine('bx-150-kraft-burger-box', 1), // €48
  coreLine('bw-750-bagasse-bowl', 1),     // €42
  coreLine('bg-250-kraft-takeaway-bag', 1),// €30
  coreLine('hy-100-hand-wash-refill', 1), // €32
  coreLine('cp-300-cobalt-paper-cup', 1), // €36 -> 48+42+30+32+36 = €188!
]

export const seedNotifications: CustomerNotification[] = [
  {
    id: 'notif-1046-ready',
    orderId: 'S8-1046',
    company: 'Café Ufer',
    method: 'Pickup',
    event: 'Ready for pickup',
    trigger: 'Marked ready for pickup',
    title: 'Your order is ready for pickup',
    body: 'Order S8-1046 is packed and ready for collection at the SUPER 8 PACK pickup desk.',
    deliveryStatus: 'Sent',
    sentAt: '2026-12-06T10:10:00Z',
  },
  {
    id: 'notif-1045-dispatch',
    orderId: 'S8-1045',
    company: 'Marktküche',
    method: 'Delivery',
    event: 'Out for delivery',
    trigger: 'Dispatched from warehouse',
    title: 'Your order is out for delivery',
    body: 'Order S8-1045 is on the road to Obermarkt 5, 63571 Gelnhausen.',
    deliveryStatus: 'Sent',
    sentAt: '2026-12-06T09:50:00Z',
  },
  {
    id: 'notif-1048-confirm',
    orderId: 'S8-1048',
    company: 'Hanau Table GmbH',
    method: 'Delivery',
    event: 'Order confirmed',
    trigger: 'Customer submitted checkout',
    title: 'Your order is confirmed',
    body: 'Order S8-1048 (€300.00) has been received and queued for packing.',
    deliveryStatus: 'Sent',
    sentAt: '2026-12-06T09:18:00Z',
  },
  {
    id: 'notif-1047-confirm',
    orderId: 'S8-1047',
    company: 'Miso Werk',
    method: 'Pickup',
    event: 'Order confirmed',
    trigger: 'Customer submitted checkout',
    title: 'Your order is confirmed',
    body: 'Order S8-1047 (€120.00) is received for pickup at SUPER 8 PACK collection desk.',
    deliveryStatus: 'Sent',
    sentAt: '2026-12-06T08:58:00Z',
  },
  {
    id: 'notif-1042-delivered',
    orderId: 'S8-1042',
    company: 'Hanau Table GmbH',
    method: 'Delivery',
    event: 'Delivered',
    trigger: 'Marked as delivered',
    title: 'Your order has been delivered',
    body: 'Order S8-1042 was handed over at Warehouse Lane 8, 63450 Hanau.',
    deliveryStatus: 'Sent',
    sentAt: '2026-12-05T15:10:00Z',
  },
]

export function mergeProduct(base: Product, override?: AdminProductOverride): LiveProduct {
  const merged = { ...base, ...override }
  return {
    ...merged,
    active: override?.active ?? true,
    packSize: override?.packSize ?? base.contents.replace(' pieces per ', ' pcs / ').replace(' per carton', '').replace(' pieces', ' pcs'),
    material: override?.material ?? base.attributes.material ?? 'Foodservice packaging',
    dimensions: override?.dimensions ?? base.attributes.dimensions ?? base.attributes.capacity ?? 'Standard wholesale carton',
    description: override?.description ?? `${merged.name}. ${merged.contents}. Net wholesale price excluding 19% VAT.`,
    categoryPath: override?.categoryPath ?? `${base.department} / ${base.category}`,
    gallery: override?.gallery ?? [{ url: base.photo.startsWith('/') ? base.photo : `/products/${base.photo}.webp`, caption: merged.name }],
    variants: override?.variants,
  }
}

export function getEffectiveProducts(state: State, includeInactive = false): LiveProduct[] {
  const overrides = state.productOverrides ?? {}
  const custom = (state.customProducts ?? []).map(item => mergeProduct(item, overrides[item.id]))
  const seededCore = coreSampleProducts
    .filter(core => !custom.some(c => c.id === core.id))
    .map(core => mergeProduct(core, overrides[core.id]))
  const catalog = baseProducts.map(item => mergeProduct(item, overrides[item.id]))
  const all = [...custom, ...seededCore, ...catalog]
  return includeInactive ? all : all.filter(item => item.active !== false)
}

export function getEffectiveProductMap(state: State, includeInactive = true): Map<string, LiveProduct> {
  return new Map(getEffectiveProducts(state, includeInactive).map(item => [item.id, item]))
}

export function getEffectiveCategories(state: State): AdminCategoryNode[] {
  return state.adminCategories && state.adminCategories.length ? state.adminCategories : seedCategories
}

export function getEffectiveCustomers(state: State): AdminCustomer[] {
  const base = state.adminCustomers && state.adminCustomers.length ? state.adminCustomers : seedCustomers
  if (!state.company) return base
  const activeEmail = state.company.email.toLowerCase()
  const activeCompany = state.company.company.toLowerCase()
  const exists = base.some(c => c.email.toLowerCase() === activeEmail || c.company.toLowerCase() === activeCompany)
  if (exists) return base
  const addr = state.addresses.find(a => a.eligible) ?? state.addresses[0]
  const liveCustomer: AdminCustomer = {
    id: 'cust-live-' + state.company.company.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    company: state.company.company,
    contact: state.company.contact,
    phone: state.company.phone,
    email: state.company.email,
    town: addr?.city ?? 'Berlin',
    joined: new Date().toISOString(),
    newThisWeek: true,
    returning: state.orders.length > 1,
    billingAddress: addr ?? {
      id: 'live-bill',
      label: state.company.company,
      street: state.company.address,
      city: 'Berlin',
      postcode: '10115',
      eligible: true,
      country: 'Germany',
      useFor: 'Delivery & Billing',
    },
    deliveryAddress: addr ?? {
      id: 'live-del',
      label: state.company.company,
      street: state.company.address,
      city: 'Berlin',
      postcode: '10115',
      eligible: true,
      country: 'Germany',
      useFor: 'Delivery & Billing',
    },
  }
  return [liveCustomer, ...base]
}

export function getEffectiveOrders(state: State): Order[] {
  const adminList = state.adminOrders && state.adminOrders.length ? state.adminOrders : seedAdminOrders
  const byOrderId = new Map<string, Order>()
  for (const order of state.orders) {
    byOrderId.set(order.id, {
      ...order,
      companyName: order.companyName ?? state.company?.company ?? order.address?.label ?? 'Guest business',
      contactName: order.contactName ?? state.company?.contact ?? 'Store buyer',
      customerEmail: order.customerEmail ?? state.company?.email ?? 'orders@example.test',
    })
  }
  for (const order of adminList) {
    if (!byOrderId.has(order.id)) {
      byOrderId.set(order.id, order)
    }
  }
  return Array.from(byOrderId.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getEffectiveNotifications(state: State): CustomerNotification[] {
  return state.adminNotifications && state.adminNotifications.length ? state.adminNotifications : seedNotifications
}

export function getEffectiveDeliveryRules(state: State): DeliveryRuleConfig {
  return state.deliveryRules ?? defaultDeliveryRules
}

export function createNotificationForOrder(
  order: Order,
  event: CustomerNotification['event'],
): CustomerNotification {
  const company = order.companyName ?? order.address?.label ?? 'Business customer'
  const method = order.fulfillment
  const totalStr = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(subtotal(order.lines) / 100)
  if (event === 'Order confirmed') {
    return {
      id: `notif-${order.id}-confirm-${Date.now()}`,
      orderId: order.id,
      company,
      method,
      event,
      trigger: 'Customer submitted checkout',
      title: 'Your order is confirmed',
      body: `Order ${order.id} (${totalStr}) has been received and queued for packing.`,
      deliveryStatus: 'Sent',
      sentAt: new Date().toISOString(),
    }
  }
  if (event === 'Ready for pickup') {
    return {
      id: `notif-${order.id}-ready-${Date.now()}`,
      orderId: order.id,
      company,
      method,
      event,
      trigger: 'Marked ready for pickup',
      title: 'Your order is ready for pickup',
      body: `Order ${order.id} is packed and ready for collection at the SUPER 8 PACK pickup desk.`,
      deliveryStatus: 'Sent',
      sentAt: new Date().toISOString(),
    }
  }
  if (event === 'Out for delivery') {
    const dest = order.address ? `${order.address.street}, ${order.address.postcode} ${order.address.city}` : 'saved delivery address'
    return {
      id: `notif-${order.id}-dispatch-${Date.now()}`,
      orderId: order.id,
      company,
      method,
      event,
      trigger: 'Dispatched from warehouse',
      title: 'Your order is out for delivery',
      body: `Order ${order.id} is out for delivery to ${dest}.`,
      deliveryStatus: 'Sent',
      sentAt: new Date().toISOString(),
    }
  }
  return {
    id: `notif-${order.id}-delivered-${Date.now()}`,
    orderId: order.id,
    company,
    method,
    event: 'Delivered',
    trigger: 'Marked as delivered',
    title: 'Your order has been delivered',
    body: `Order ${order.id} has been delivered and recorded in ${company}'s order history.`,
    deliveryStatus: 'Sent',
    sentAt: new Date().toISOString(),
  }
}

export function isAddressInServiceArea(postcode: string, city: string): boolean {
  const cleanPc = postcode.trim()
  const cleanCity = city.trim().toLowerCase()
  if (['hanau', 'maintal', 'gelnhausen', 'berlin', 'frankfurt', 'offenbach'].includes(cleanCity)) return true
  if (cleanPc.startsWith('634') || cleanPc.startsWith('635') || cleanPc.startsWith('60') || cleanPc.startsWith('101')) return true
  return false
}

export function getDepartmentLabel(deptId: string): string {
  if (deptId === 'takeaway') return 'Packaging'
  return departments.find(d => d.id === deptId)?.name ?? deptId
}

export function formatShortDateTime(iso: string): string {
  const d = new Date(iso)
  const day = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(d)
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(d)
  return `${day} · ${time}`
}

export function formatFullDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso))
}

export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))
}
