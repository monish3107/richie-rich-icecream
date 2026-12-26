import type {
  Banner,
  Category,
  Customer,
  GalleryItem,
  Offer,
  Product,
  ProductTag,
  ProductVariant,
  SiteConfig,
} from '../src/types.ts';

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'owner';
  createdAt: string;
  updatedAt: string;
}

export interface StoreSchema {
  admins: AdminAccount[];
  categories: Category[];
  products: Product[];
  offers: Offer[];
  banners: Banner[];
  customers: Customer[];
  gallery: GalleryItem[];
  siteConfig: SiteConfig;
}

// Cohesive studio-processed product photography matching the exact Richie Rich desserts & flyer
export const ASSETS = {
  heroSpread: '/src/assets/images/hero_dessert_spread_1798300623135.jpg',
  biscoffTiramisu: '/src/assets/images/biscoff_tiramisu_studio_1798300624213.jpg',
  oreoTiramisu: '/src/assets/images/oreo_tiramisu_studio_1798300626753.jpg',
  coldCoco: '/src/assets/images/cold_coco_studio_1798300627746.jpg',
  strawberryClassics: '/src/assets/images/strawberry_classics_studio_1798300627240.jpg',
  faloodaSitafal: '/src/assets/images/falooda_sitafal_studio_1798300626011.jpg',
} as const;

const NOW = new Date('2026-12-26T12:00:00+05:30').toISOString();

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function makeProduct(
  id: string,
  name: string,
  categoryId: string,
  description: string,
  variants: ProductVariant[],
  options: {
    images?: string[];
    tags?: ProductTag[];
    isFeatured?: boolean;
    order: number;
  }
): Product {
  return {
    id,
    name,
    slug: slugify(name),
    description,
    categoryId,
    images: options.images ?? [],
    basePrice: variants[0]?.price ?? 0,
    variants,
    tags: options.tags ?? [],
    isFeatured: options.isFeatured ?? false,
    isAvailable: true,
    displayOrder: options.order,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

export function createInitialStore(): StoreSchema {
  const categories: Category[] = [
    {
      id: 'cat-tiramisu',
      name: 'Tiramisu',
      slug: 'tiramisu',
      description: 'Creamy · Coffee · Classic — layered dessert tubs, 100% vegetarian.',
      image: ASSETS.biscoffTiramisu,
      isVisible: true,
      displayOrder: 1,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-cold-coco',
      name: 'Cold Coco',
      slug: 'cold-coco',
      description: 'Pure rich real chocolate, chilled to perfection. No artificial colours or preservatives.',
      image: ASSETS.coldCoco,
      isVisible: true,
      displayOrder: 2,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-strawberry',
      name: 'Strawberry Chocolate',
      slug: 'strawberry-chocolate',
      description: 'Five iconic flavours united by fresh strawberries and silky chocolate.',
      image: ASSETS.strawberryClassics,
      isVisible: true,
      displayOrder: 3,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-brownies',
      name: 'Signature Brownie Collection',
      slug: 'signature-brownies',
      description: 'Dense fudgy brownies finished with rich chocolate, nuts, cookies, and spreads.',
      image: ASSETS.faloodaSitafal,
      isVisible: true,
      displayOrder: 4,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-special-falooda',
      name: 'Special Falooda',
      slug: 'special-falooda',
      description: 'Signature layered faloodas crafted with dry fruits, rich flavours, and ice cream.',
      image: ASSETS.faloodaSitafal,
      isVisible: true,
      displayOrder: 5,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-ice-creams',
      name: 'Ice Creams',
      slug: 'ice-creams',
      description: 'Thanda · Meetha · Yaadgar — classic and dry-fruit scoops in Regular and Large.',
      image: ASSETS.heroSpread,
      isVisible: true,
      displayOrder: 6,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-falooda',
      name: 'Falooda',
      slug: 'falooda',
      description: 'Chilled traditional and fruity falooda favourites.',
      image: ASSETS.faloodaSitafal,
      isVisible: true,
      displayOrder: 7,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-shakes',
      name: 'Special Shakes',
      slug: 'special-shakes',
      description: 'Thick dry-fruit shakes blended fresh to order.',
      image: ASSETS.coldCoco,
      isVisible: true,
      displayOrder: 8,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-rabdi',
      name: 'Rabdi Items',
      slug: 'rabdi-items',
      description: 'Rich, creamy rabdi in Regular and Large servings.',
      image: ASSETS.faloodaSitafal,
      isVisible: true,
      displayOrder: 9,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-value-bowls',
      name: 'Value Bowls',
      slug: 'value-bowls',
      description: 'Generous layered dessert bowls built for chocolate and brownie lovers.',
      image: ASSETS.strawberryClassics,
      isVisible: true,
      displayOrder: 10,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'cat-sitafal',
      name: 'Sitafal Cream',
      slug: 'sitafal-cream',
      description: 'Custard apple delight folded with fresh cream and pistachio.',
      image: ASSETS.faloodaSitafal,
      isVisible: true,
      displayOrder: 11,
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  const products: Product[] = [
    // Tiramisu (Sticker-verified prices)
    makeProduct('prod-tir-classic', 'Classic Tiramisu', 'cat-tiramisu', 'Creamy layered coffee tiramisu tub, 100% vegetarian.', [
      { label: 'Regular', price: 150 },
      { label: 'Large', price: 220 },
    ], { images: [ASSETS.heroSpread], tags: ['Eggless', 'Bestseller'], isFeatured: true, order: 1 }),
    makeProduct('prod-tir-biscoff', 'Biscoff Tiramisu', 'cat-tiramisu', 'Creamy tiramisu layered with caramelized Lotus Biscoff crumb and whole biscuit.', [
      { label: 'Regular', price: 170 },
      { label: 'Large', price: 250 },
    ], { images: [ASSETS.biscoffTiramisu], tags: ['Featured', 'Bestseller'], isFeatured: true, order: 2 }),
    makeProduct('prod-tir-oreo', 'Oreo Tiramisu', 'cat-tiramisu', 'Velvety cream layers finished with crushed Oreo and whole cookie topping.', [
      { label: 'Regular', price: 160 },
      { label: 'Large', price: 240 },
    ], { images: [ASSETS.oreoTiramisu], tags: ['Featured', "Chef's Pick"], isFeatured: true, order: 3 }),
    makeProduct('prod-tir-chocolate', 'Chocolate Tiramisu', 'cat-tiramisu', 'Rich chocolate twist on our layered creamy tiramisu.', [
      { label: 'Regular', price: 170 },
      { label: 'Large', price: 250 },
    ], { images: [ASSETS.oreoTiramisu], tags: [], order: 4 }),
    makeProduct('prod-tir-strawberry', 'Strawberry Tiramisu', 'cat-tiramisu', 'Chilled creamy tiramisu layered with fresh strawberry.', [
      { label: 'Regular', price: 160 },
      { label: 'Large', price: 240 },
    ], { images: [ASSETS.strawberryClassics], tags: ['Seasonal'], order: 5 }),
    makeProduct('prod-tir-blueberry', 'Blueberry Tiramisu', 'cat-tiramisu', 'Creamy layered tiramisu finished with blueberry compote.', [
      { label: 'Regular', price: 170 },
      { label: 'Large', price: 250 },
    ], { images: [ASSETS.biscoffTiramisu], tags: ['New'], order: 6 }),

    // Cold Coco
    makeProduct('prod-coco-classic', 'Classic Cold Coco', 'cat-cold-coco', 'Pure rich real chocolate served chilled. No artificial colours or preservatives.', [
      { label: 'Standard', price: 70 },
    ], { images: [ASSETS.coldCoco], tags: ['Bestseller'], isFeatured: true, order: 1 }),
    makeProduct('prod-coco-chocochips', 'Chocochips Cold Coco', 'cat-cold-coco', 'Thick chilled cocoa topped with crunchy chocolate chips.', [
      { label: 'Standard', price: 80 },
    ], { images: [ASSETS.coldCoco], tags: [], order: 2 }),
    makeProduct('prod-coco-oreo', 'Oreo Cold Coco', 'cat-cold-coco', 'Chilled real chocolate finished with crushed Oreo cookies.', [
      { label: 'Standard', price: 90 },
    ], { images: [ASSETS.coldCoco], tags: [], order: 3 }),
    makeProduct('prod-coco-kitkat', 'Kitkat Cold Coco', 'cat-cold-coco', 'Rich cold coco blended with crisp wafer chocolate crunch.', [
      { label: 'Standard', price: 90 },
    ], { images: [ASSETS.coldCoco], tags: [], order: 4 }),
    makeProduct('prod-coco-biscoff', 'Biscoff Cold Coco', 'cat-cold-coco', 'Thick chilled cocoa finished with Lotus Biscoff.', [
      { label: 'Standard', price: 100 },
    ], { images: [ASSETS.coldCoco], tags: ['New'], order: 5 }),
    makeProduct('prod-coco-dryfruit', 'Dryfruit Cold Coco', 'cat-cold-coco', 'Real chocolate cold coco generously loaded with assorted dry fruits.', [
      { label: 'Standard', price: 120 },
    ], { images: [ASSETS.coldCoco], tags: [], order: 6 }),
    makeProduct('prod-coco-rr', 'R.R Special Cold Coco', 'cat-cold-coco', 'Our house signature loaded Cold Coco.', [
      { label: 'Standard', price: 120 },
    ], { images: [ASSETS.coldCoco], tags: ['Bestseller', "Chef's Pick"], isFeatured: true, order: 7 }),

    // Strawberry Chocolate
    makeProduct('prod-straw-choco', 'Strawberry Chocolate', 'cat-strawberry', 'Layered strawberry and silky dark chocolate classic.', [
      { label: 'Standard', price: 120 },
    ], { images: [ASSETS.strawberryClassics], tags: ['Seasonal', 'Bestseller'], isFeatured: true, order: 1 }),
    makeProduct('prod-straw-cream', 'Strawberry Cream', 'cat-strawberry', 'Chilled fresh strawberry layered with sweet whipped cream.', [
      { label: 'Standard', price: 120 },
    ], { images: [ASSETS.strawberryClassics], tags: ['Seasonal'], order: 2 }),
    makeProduct('prod-straw-bowl', 'Strawberry Bowl', 'cat-strawberry', 'A generous bowl packed with fresh strawberries and cream.', [
      { label: 'Standard', price: 140 },
    ], { images: [ASSETS.strawberryClassics], tags: ['Seasonal'], order: 3 }),
    makeProduct('prod-straw-triple', 'Triple Chocolate Strawberry', 'cat-strawberry', 'Strawberry dressed in three layers of indulgent chocolate.', [
      { label: 'Standard', price: 140 },
    ], { images: [ASSETS.strawberryClassics], tags: ['Seasonal', 'New'], order: 4 }),

    // Signature Brownie Collection
    makeProduct('prod-br-classic', 'Classic Fudgy Brownie', 'cat-brownies', 'Dense, fudgy chocolate brownie prepared fresh.', [{ label: 'Standard', price: 130 }], { tags: [], order: 1 }),
    makeProduct('prod-br-double', 'Double Chocolate Brownie', 'cat-brownies', 'Fudgy brownie finished with rich chocolate drizzle.', [{ label: 'Standard', price: 150 }], { tags: [], order: 2 }),
    makeProduct('prod-br-chocochip', 'Choco Chip Brownie', 'cat-brownies', 'Warm fudgy brownie studded with chocolate chips.', [{ label: 'Standard', price: 150 }], { tags: [], order: 3 }),
    makeProduct('prod-br-walnut', 'Walnut Chocolate Brownie', 'cat-brownies', 'Classic dark brownie folded with roasted walnuts.', [{ label: 'Standard', price: 160 }], { tags: [], order: 4 }),
    makeProduct('prod-br-oreo', 'Oreo Crunch Brownie', 'cat-brownies', 'Fudgy brownie topped with crisp Oreo crumble.', [{ label: 'Standard', price: 160 }], { tags: [], order: 5 }),
    makeProduct('prod-br-triple', 'Triple Chocolate Brownie', 'cat-brownies', 'Layered with three decadent chocolate finishes.', [{ label: 'Standard', price: 170 }], { tags: ['Bestseller'], order: 6 }),
    makeProduct('prod-br-kitkat', 'KitKat Brownie', 'cat-brownies', 'Chocolate brownie crowned with crisp KitKat pieces.', [{ label: 'Standard', price: 180 }], { tags: [], order: 7 }),
    makeProduct('prod-br-nutella', 'Nutella Brownie', 'cat-brownies', 'Rich chocolate brownie generously topped with Nutella.', [{ label: 'Standard', price: 190 }], { tags: ['Bestseller'], order: 8 }),
    makeProduct('prod-br-biscoff', 'Lotus Biscoff Brownie', 'cat-brownies', 'Signature fudgy brownie drizzled with Lotus Biscoff spread.', [{ label: 'Standard', price: 200 }], { images: [ASSETS.faloodaSitafal], tags: ['Featured', "Chef's Pick"], isFeatured: true, order: 9 }),

    // Value Bowls
    makeProduct('prod-vb-choco', 'Chocolate Bowl', 'cat-value-bowls', 'Rich chocolate dessert bowl.', [{ label: 'Standard', price: 120 }], { tags: [], order: 1 }),
    makeProduct('prod-vb-double', 'Double Chocolate Bowl', 'cat-value-bowls', 'Double-layered chocolate dessert bowl.', [{ label: 'Standard', price: 130 }], { tags: [], order: 2 }),
    makeProduct('prod-vb-triple', 'Triple Chocolate Bowl', 'cat-value-bowls', 'Triple chocolate indulgence in a value bowl.', [{ label: 'Standard', price: 140 }], { tags: ['Bestseller'], order: 3 }),
    makeProduct('prod-vb-oreo', 'Oreo / Cookies n Cream Bowl', 'cat-value-bowls', 'Creamy bowl packed with Oreo and cookies & cream crunch.', [{ label: 'Standard', price: 150 }], { tags: [], order: 4 }),
    makeProduct('prod-vb-straw-br', 'Strawberry Brownie Bowl', 'cat-value-bowls', 'Fudgy chocolate brownie pieces paired with fresh strawberry.', [{ label: 'Standard', price: 160 }], { images: [ASSETS.strawberryClassics], tags: ['Seasonal', 'Bestseller'], order: 5 }),
    makeProduct('prod-vb-biscoff-br', 'Biscoff Brownie Bowl', 'cat-value-bowls', 'Fudgy brownie bowl layered with Lotus Biscoff.', [{ label: 'Standard', price: 200 }], { tags: ['New'], order: 6 }),

    // Sitafal Cream
    makeProduct('prod-sit-cream', 'Sitafal Cream', 'cat-sitafal', 'Chilled custard apple pulp folded with rich cream.', [
      { label: 'Regular', price: 120 },
      { label: 'Large', price: 220 },
    ], { images: [ASSETS.faloodaSitafal], tags: ['Seasonal', 'Bestseller'], isFeatured: true, order: 1 }),
    makeProduct('prod-sit-df', 'Dry Fruit Cream', 'cat-sitafal', 'Creamy custard apple delight enriched with dry fruits.', [
      { label: 'Regular', price: 140 },
      { label: 'Large', price: 240 },
    ], { tags: ['Seasonal'], order: 2 }),
    makeProduct('prod-sit-ice', 'With Ice Cream', 'cat-sitafal', 'Sitafal cream crowned with a chilled scoop of ice cream.', [
      { label: 'Standard', price: 180 },
    ], { tags: ['Seasonal'], order: 3 }),

    // Ice Creams
    makeProduct('prod-ic-chocolate', 'Chocolate', 'cat-ice-creams', 'Classic smooth chocolate scoop.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 1 }),
    makeProduct('prod-ic-kesar-pista', 'Kesar Pista', 'cat-ice-creams', 'Fragrant saffron and pistachio scoop.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: ['Bestseller'], order: 2 }),
    makeProduct('prod-ic-badam-pista', 'Badam Pista', 'cat-ice-creams', 'Creamy scoop with almond and pistachio.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 3 }),
    makeProduct('prod-ic-american', 'American DryFruits', 'cat-ice-creams', 'Loaded with mixed dry fruits and jelly bits.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 4 }),
    makeProduct('prod-ic-rajbhog', 'Rajbhog', 'cat-ice-creams', 'Royal saffron, dry-fruit, and cardamom flavoured scoop.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 5 }),
    makeProduct('prod-ic-shahi-gulab', 'Shahi Gulab', 'cat-ice-creams', 'Delicate rose-flavoured traditional ice cream.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 6 }),
    makeProduct('prod-ic-mawa-malai', 'Mawa Malai', 'cat-ice-creams', 'Creamy mawa and malai traditional scoop.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 7 }),
    makeProduct('prod-ic-kaju-draksh', 'Kaju Draksh', 'cat-ice-creams', 'Cashew and raisin classic ice cream.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 8 }),
    makeProduct('prod-ic-kaju-anjeer', 'Kaju Anjeer', 'cat-ice-creams', 'Cashew and fig rich creamy scoop.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 9 }),
    makeProduct('prod-ic-cookies', 'Cookies & Cream', 'cat-ice-creams', 'Vanilla cream folded with crushed chocolate cookies.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 10 }),
    makeProduct('prod-ic-black-currant', 'Black Currant', 'cat-ice-creams', 'Tangy-sweet black currant ice cream.', [{ label: 'Regular', price: 25 }, { label: 'Large', price: 50 }], { tags: [], order: 11 }),
    makeProduct('prod-ic-mewad-king', 'Mewad King', 'cat-ice-creams', 'Rich royal specialty scoop.', [{ label: 'Standard', price: 60 }], { tags: ['Bestseller'], order: 12 }),
    makeProduct('prod-ic-rr-sundae', 'Richie Rich Special Sundae', 'cat-ice-creams', 'Signature multi-scoop sundae prepared fresh to order.', [{ label: 'Regular', price: 120 }, { label: 'Large', price: 200 }], { images: [ASSETS.heroSpread], tags: ['Featured', "Chef's Pick"], isFeatured: true, order: 13 }),

    // Falooda (Rose Falooda updated sticker price ₹100)
    makeProduct('prod-fal-rose', 'Rose Falooda', 'cat-falooda', 'Chilled rose-syrup falooda layered with vermicelli and sabja.', [{ label: 'Standard', price: 100 }], { tags: [], order: 1 }),
    makeProduct('prod-fal-kesar', 'Kesar Falooda', 'cat-falooda', 'Aromatic saffron falooda served chilled.', [{ label: 'Standard', price: 100 }], { tags: [], order: 2 }),
    makeProduct('prod-fal-mango', 'Mango Falooda', 'cat-falooda', 'Sweet mango-flavoured chilled falooda.', [{ label: 'Standard', price: 120 }], { tags: [], order: 3 }),
    makeProduct('prod-fal-pineapple', 'Pineapple Falooda', 'cat-falooda', 'Refreshing pineapple falooda.', [{ label: 'Standard', price: 120 }], { tags: [], order: 4 }),
    makeProduct('prod-fal-strawberry', 'Strawberry Falooda', 'cat-falooda', 'Chilled strawberry falooda.', [{ label: 'Standard', price: 120 }], { tags: [], order: 5 }),
    makeProduct('prod-fal-black-currant', 'Black Currant Falooda', 'cat-falooda', 'Bold black currant falooda.', [{ label: 'Standard', price: 120 }], { tags: [], order: 6 }),
    makeProduct('prod-fal-butterscotch', 'Butter Scotch Falooda', 'cat-falooda', 'Creamy butterscotch-flavoured falooda.', [{ label: 'Standard', price: 120 }], { tags: [], order: 7 }),
    makeProduct('prod-fal-orange', 'Orange Falooda', 'cat-falooda', 'Zesty orange falooda served chilled.', [{ label: 'Standard', price: 120 }], { tags: [], order: 8 }),
    makeProduct('prod-fal-malai-kulfi', 'Malai Kulfi Falooda', 'cat-falooda', 'Classic falooda topped with malai kulfi.', [{ label: 'Standard', price: 130 }], { tags: ['Bestseller'], order: 9 }),
    makeProduct('prod-fal-sitafal', 'Sitafal Falooda', 'cat-falooda', 'Custard apple falooda served chilled.', [{ label: 'Standard', price: 130 }], { tags: ['Seasonal'], order: 10 }),

    // Special Falooda
    makeProduct('prod-sf-kesar-pista', 'Kesar Pista Falooda', 'cat-special-falooda', 'Saffron and pistachio specialty falooda.', [{ label: 'Standard', price: 140 }], { tags: [], order: 1 }),
    makeProduct('prod-sf-badam-pista', 'Badam Pista Falooda', 'cat-special-falooda', 'Rich almond and pistachio falooda.', [{ label: 'Standard', price: 140 }], { tags: [], order: 2 }),
    makeProduct('prod-sf-mix-royal', 'Mix Royal Falooda', 'cat-special-falooda', 'Royal layered falooda combination.', [{ label: 'Standard', price: 150 }], { tags: ['Bestseller'], order: 3 }),
    makeProduct('prod-sf-mix', 'Mix Falooda', 'cat-special-falooda', 'Classic assorted flavour falooda.', [{ label: 'Standard', price: 150 }], { tags: [], order: 4 }),
    makeProduct('prod-sf-rajbhog', 'Rajbhog Falooda', 'cat-special-falooda', 'Royal Rajbhog falooda.', [{ label: 'Standard', price: 150 }], { tags: [], order: 5 }),
    makeProduct('prod-sf-kaju-anjeer', 'Kaju Anjeer Falooda', 'cat-special-falooda', 'Cashew and fig specialty falooda.', [{ label: 'Standard', price: 150 }], { tags: [], order: 6 }),
    makeProduct('prod-sf-chocolate', 'Chocolate Falooda', 'cat-special-falooda', 'Indulgent chocolate falooda.', [{ label: 'Standard', price: 150 }], { tags: [], order: 7 }),
    makeProduct('prod-sf-king', 'King Falooda', 'cat-special-falooda', 'Rich loaded house favourite falooda.', [{ label: 'Standard', price: 200 }], { tags: ['Bestseller'], order: 8 }),
    makeProduct('prod-sf-rr', 'R.R Special Falooda', 'cat-special-falooda', 'Richie Rich signature grand falooda.', [{ label: 'Standard', price: 200 }], { images: [ASSETS.faloodaSitafal], tags: ['Featured', "Chef's Pick"], isFeatured: true, order: 9 }),

    // Special Shakes
    makeProduct('prod-sh-badam', 'Badam Shake', 'cat-shakes', 'Thick chilled almond shake.', [{ label: 'Standard', price: 100 }], { tags: [], order: 1 }),
    makeProduct('prod-sh-kaju', 'Kaju Shake', 'cat-shakes', 'Smooth cashew-rich shake.', [{ label: 'Standard', price: 120 }], { tags: [], order: 2 }),
    makeProduct('prod-sh-kaju-anjeer', 'Kaju Anjeer Shake', 'cat-shakes', 'Rich cashew and fig dry-fruit shake.', [{ label: 'Standard', price: 130 }], { tags: [], order: 3 }),
    makeProduct('prod-sh-kaju-badam', 'Kaju Badam Shake', 'cat-shakes', 'Blended cashew and almond shake.', [{ label: 'Standard', price: 130 }], { tags: [], order: 4 }),
    makeProduct('prod-sh-mix-df', 'Mix Dry Fruit Shake', 'cat-shakes', 'Signature assorted dry-fruit thick shake.', [{ label: 'Standard', price: 150 }], { tags: ['Bestseller'], order: 5 }),

    // Rabdi Items
    makeProduct('prod-rab-classic', 'Rabdi', 'cat-rabdi', 'Rich traditional thickened sweet milk dessert.', [{ label: 'Regular', price: 90 }, { label: 'Large', price: 140 }], { tags: [], order: 1 }),
    makeProduct('prod-rab-kesar', 'Kesar Rabdi', 'cat-rabdi', 'Classic rabdi infused with saffron strands.', [{ label: 'Regular', price: 100 }, { label: 'Large', price: 150 }], { tags: [], order: 2 }),
    makeProduct('prod-rab-df', 'Dry Fruit Rabdi', 'cat-rabdi', 'Creamy rabdi generously garnished with dry fruits.', [{ label: 'Regular', price: 100 }, { label: 'Large', price: 150 }], { tags: ['Bestseller'], order: 3 }),
    makeProduct('prod-rab-sitafal', 'Sitafal Rabdi', 'cat-rabdi', 'Custard apple rabdi blend.', [{ label: 'Regular', price: 110 }, { label: 'Large', price: 160 }], { tags: ['Seasonal'], order: 4 }),
  ];

  // Offers reflecting verified store posters/standees with clean studio photography
  const offers: Offer[] = [
    {
      id: 'offer-cold-coco-launch',
      title: 'Cold Coco',
      slug: 'cold-coco-starting-70',
      description: 'Indulge in pure chocolate bliss. Made with premium cocoa and finest ingredients — chilled to perfection with no artificial colours or preservatives.',
      desktopBanner: '/src/assets/images/cold_coco_clean_1798303355714.jpg',
      mobileBanner: '/src/assets/images/cold_coco_clean_1798303355714.jpg',
      discountType: 'special_price',
      discountValue: 'Starts @ ₹70',
      applicableProducts: ['prod-coco-classic', 'prod-coco-rr'],
      applicableCategories: ['cat-cold-coco'],
      terms: 'On-the-go refreshment · Perfect for gifting, offices & events · Adding ice cream costs ₹20 extra.',
      ctaText: 'Explore Cold Coco',
      ctaLink: '#menu-cold-coco',
      startAt: '2026-01-01T00:00',
      endAt: '2027-12-31T23:59',
      recurrence: { enabled: false, weekdays: [] },
      priority: 10,
      status: 'published',
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'offer-strawberry-classics',
      title: 'Strawberry Classics',
      slug: 'strawberry-classics',
      description: 'Five iconic flavours, one strawberry obsession: Strawberry Chocolate (₹120), Strawberry Cream (₹120), Strawberry Bowl (₹140), Triple Chocolate Strawberry (₹140), and Strawberry Brownie Bowl (₹160).',
      desktopBanner: ASSETS.strawberryClassics,
      mobileBanner: ASSETS.strawberryClassics,
      discountType: 'message',
      discountValue: '5 Iconic Flavours',
      applicableProducts: ['prod-straw-choco', 'prod-straw-cream', 'prod-straw-bowl', 'prod-straw-triple', 'prod-vb-straw-br'],
      applicableCategories: ['cat-strawberry'],
      terms: 'All items with ice cream cost ₹20 extra.',
      ctaText: 'Explore Strawberry Menu',
      ctaLink: '#menu-strawberry-chocolate',
      startAt: '2026-01-01T00:00',
      endAt: '2027-12-31T23:59',
      recurrence: { enabled: false, weekdays: [] },
      priority: 8,
      status: 'published',
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'offer-tiramisu-feature',
      title: 'Life Is Better With a Tiramisu',
      slug: 'tiramisu-feature',
      description: 'Creamy · Coffee · Classic. Handcrafted 100% vegetarian layered Tiramisu tubs available in Classic, Chocolate, Oreo, Strawberry, Biscoff, and Blueberry.',
      desktopBanner: ASSETS.biscoffTiramisu,
      mobileBanner: ASSETS.biscoffTiramisu,
      discountType: 'special_price',
      discountValue: 'From ₹150',
      applicableProducts: ['prod-tir-classic', 'prod-tir-biscoff', 'prod-tir-oreo'],
      applicableCategories: ['cat-tiramisu'],
      terms: '100% Veg · Regular and Large takeaway tubs available.',
      ctaText: 'Explore Tiramisu',
      ctaLink: '#menu-tiramisu',
      startAt: '2026-01-01T00:00',
      endAt: '2027-12-31T23:59',
      recurrence: { enabled: false, weekdays: [] },
      priority: 7,
      status: 'published',
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'offer-wow-wednesday-draft',
      title: 'WOW Wednesday',
      slug: 'wow-wednesday',
      description: 'Set your weekly Wednesday discount, select applicable categories, and publish to automate every Wednesday in IST.',
      desktopBanner: ASSETS.heroSpread,
      mobileBanner: ASSETS.heroSpread,
      discountType: 'percentage',
      discountValue: 'Set discount in Admin',
      applicableProducts: [],
      applicableCategories: ['cat-ice-creams'],
      terms: 'Update discount percentage and terms before publishing.',
      ctaText: 'Explore Menu',
      ctaLink: '#menu',
      startAt: '2026-12-26T00:00',
      endAt: '2027-12-31T23:59',
      recurrence: {
        enabled: true,
        weekdays: [3],
        windowStartTime: '00:00',
        windowEndTime: '23:59',
      },
      priority: 15,
      status: 'draft',
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  const banners: Banner[] = [
    {
      id: 'banner-bulk-orders',
      title: 'One Brand. Endless Indulgence. Party & Bulk Orders Welcome.',
      description: 'Ideal for offices, celebrations, gifting, and events. Call or WhatsApp +91 97680 45159 to plan your order.',
      desktopImage: ASSETS.heroSpread,
      mobileImage: ASSETS.heroSpread,
      ctaText: 'WhatsApp for Bulk Orders',
      ctaLink: 'https://wa.me/919768045159?text=Hi%20Richie%20Rich%2C%20I%20would%20like%20to%20enquire%20about%20a%20party%20or%20bulk%20order.',
      startAt: '2026-01-01T00:00',
      endAt: '2027-12-31T23:59',
      priority: 5,
      status: 'published',
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  const gallery: GalleryItem[] = [
    {
      id: 'gal-1',
      image: ASSETS.heroSpread,
      caption: 'Signature spread — Ice Cream scoops, Cold Coco, Royal Falooda, Tiramisu, Sitafal Cream, and fudgy brownies.',
      category: 'Brand',
      displayOrder: 1,
      isVisible: true,
      createdAt: NOW,
    },
    {
      id: 'gal-2',
      image: ASSETS.biscoffTiramisu,
      caption: 'Lotus Biscoff Tiramisu — creamy layers topped with caramelized biscuit crumb.',
      category: 'Desserts',
      displayOrder: 2,
      isVisible: true,
      createdAt: NOW,
    },
    {
      id: 'gal-3',
      image: ASSETS.oreoTiramisu,
      caption: 'Oreo Tiramisu — rich cream layered with dark chocolate cookie crumble.',
      category: 'Desserts',
      displayOrder: 3,
      isVisible: true,
      createdAt: NOW,
    },
    {
      id: 'gal-4',
      image: ASSETS.coldCoco,
      caption: 'Pure rich real-chocolate Cold Coco — chilled to perfection, starts at ₹70.',
      category: 'Desserts',
      displayOrder: 4,
      isVisible: true,
      createdAt: NOW,
    },
    {
      id: 'gal-5',
      image: ASSETS.strawberryClassics,
      caption: 'Strawberry Classics — fresh strawberries with dark ganache, cream, and brownie chunks.',
      category: 'Desserts',
      displayOrder: 5,
      isVisible: true,
      createdAt: NOW,
    },
    {
      id: 'gal-6',
      image: ASSETS.faloodaSitafal,
      caption: 'Royal Falooda, Sitafal Cream, and dark chocolate fudgy brownies.',
      category: 'Desserts',
      displayOrder: 6,
      isVisible: true,
      createdAt: NOW,
    },
  ];

  const siteConfig = buildDefaultSiteConfig();

  return {
    admins: [],
    categories,
    products,
    offers,
    banners,
    customers: [],
    gallery,
    siteConfig,
  };
}

export function buildDefaultSiteConfig(): SiteConfig {
  return {
    brandName: 'Richie Rich',
    brandSubtitle: 'Artisanal Desserts',
    devanagariName: 'रिची रिच',
    logo: '/assets/aistudio/Gemini_Generated_Image_235b1a194318de1d_c4807de9.png',
    heroEyebrow: 'Ice Cream & Desserts',
    heroSubEyebrow: 'Premium Dessert House · Tagore Nagar',
    heroHeading: 'Indulge in Pure Happiness',
    heroDescription:
      'Premium ice cream scoops, pure real-chocolate Cold Coco, layered Tiramisu, Royal Falooda, Sitafal Cream, and fudgy brownies — prepared fresh to order.',
    heroImage: ASSETS.heroSpread,
    heroPrimaryCta: 'Explore Our Menu',
    heroSecondaryCta: 'Signature Specials',
    heroStats: [
      { value: '₹25', label: 'Ice cream scoops start' },
      { value: '₹70', label: 'Pure real-chocolate Cold Coco' },
      { value: '100% Eggless', label: 'Select dessert items' },
      { value: 'Bulk Orders', label: 'Parties, offices & gifting' },
    ],
    featuredEyebrow: 'Thanda · Meetha · Yaadgar',
    featuredHeading: 'Signature Creations',
    featuredLimit: 6,
    offersEyebrow: 'Featured Campaigns',
    offersHeading: 'Signature Specials',
    offersNote: 'All items with ice cream cost ₹20 extra',
    liveOfferBarEnabled: true,
    liveOfferBarMode: 'all_active',
    liveOfferBarLabel: 'LIVE NOW',
    menuEyebrow: 'Ice Cream & Desserts',
    menuHeading: 'Our Menu',
    menuNote: 'All items with ice cream cost ₹20 extra · 100% Eggless (Select Items)',
    defaultMenuCategorySlug: 'tiramisu',
    menuBestsellerLabel: 'Bestsellers Only',
    aboutEyebrow: 'About Richie Rich',
    aboutHeading: 'Treat Yourself Today',
    aboutDescription:
      'Every scoop, tub, and chilled bottle at Richie Rich is prepared fresh with rich taste and no compromise. From pure real-chocolate Cold Coco made with no artificial colours or preservatives to 100% vegetarian Tiramisu, seasonal Sitafal Cream, and Strawberry Classics, we craft takeaway desserts built for everyday cravings, gifting, offices, and celebrations.',
    aboutHighlights: [
      'Premium quality & irresistible taste',
      'Pure rich real chocolate Cold Coco',
      'No artificial colours or preservatives in Cold Coco',
      '100% eggless on select items',
    ],
    aboutImage: ASSETS.oreoTiramisu,
    galleryEyebrow: 'Scoop of Happiness',
    galleryHeading: 'Gallery',
    joinEyebrow: 'Stay Updated',
    joinHeading: 'Weekly Offers & New Flavours',
    joinDescription:
      'Sign up below if you would like to hear about upcoming weekly specials, seasonal launches, and festive dessert updates from Richie Rich.',
    joinButtonLabel: 'Subscribe to Offer Updates',
    joinFootnote: 'No spam · Explicit opt-in only · Withdraw anytime',
    visitEyebrow: 'Takeaway Outlet',
    visitHeading: 'Visit Richie Rich',
    visitDescription:
      'Drop by for freshly scooped ice cream, chilled Cold Coco, layered Tiramisu, and takeaway dessert tubs. We welcome party, office, gifting, and bulk orders.',
    visitWhatsappLabel: 'WhatsApp Us',
    visitDirectionsLabel: 'Get Directions',
    visitImages: [ASSETS.faloodaSitafal, ASSETS.oreoTiramisu],
    footerNote: 'Premium takeaway ice cream & desserts in Tagore Nagar.',
    businessAddress: 'G47, Tagore Nagar, Opposite Tagore Nagar Vyayamshala',
    phone: '+91 97680 45159',
    whatsappNumber: '919768045159',
    openingHours: '',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=G47+Tagore+Nagar+Opposite+Tagore+Nagar+Vyayamshala',
    instagramHandle: '@richierich.desserts',
    instagramUrl: 'https://www.instagram.com/richierich.desserts/',
    sectionVisibility: {
      featured: true,
      offers: true,
      explore: true,
      menu: true,
      about: true,
      gallery: true,
      join: true,
      visit: true,
    },
    navigationLabels: {
      menu: 'Our Menu',
      offers: 'Specials',
      explore: 'Explore',
      gallery: 'Gallery',
      visit: 'Visit Us',
      joinCta: 'Visit Us',
    },
    planner: {
      eyebrow: 'Interactive Dessert Studio',
      heading: 'Craft, Discover & Plan',
      builderTabLabel: 'Build Your Treat',
      moodTabLabel: 'Flavour Finder',
      partyTabLabel: 'Party Planner',
      scoopAddonLabel: 'Add Ice Cream Scoop',
      scoopAddonPrice: 20,
      builderDiscountEnabled: false,
      builderDiscountType: 'percentage',
      builderDiscountValue: 0,
      builderDiscountLabel: 'Special Offer',
      partyHeading: 'Celebrations Made Sweet',
      partyDescription:
        'Ideal for birthdays, office gatherings, gifting, and events. Based on standard single-unit in-store prices — ask us on WhatsApp for bulk availability.',
      partyMinGuests: 10,
      partyMaxGuests: 200,
      bulkDiscountEnabled: false,
      bulkDiscountNote: 'Configure your party & bulk order tiers in the Owner Portal.',
      bulkDiscountTiers: [
        {
          id: 'tier-25',
          minGuests: 25,
          discountType: 'percentage',
          discountValue: 5,
          label: 'Small Gathering',
        },
        {
          id: 'tier-50',
          minGuests: 50,
          discountType: 'percentage',
          discountValue: 10,
          label: 'Party Saver',
        },
        {
          id: 'tier-100',
          minGuests: 100,
          discountType: 'percentage',
          discountValue: 15,
          label: 'Grand Event',
        },
      ],
      partyOptions: [
        {
          id: 'po-ic',
          slug: 'ice-creams',
          label: 'Ice Cream Cups (Large)',
          unitPrice: 50,
          useLiveMenuPrice: true,
        },
        {
          id: 'po-coco',
          slug: 'cold-coco',
          label: 'Classic Cold Coco',
          unitPrice: 70,
          useLiveMenuPrice: true,
        },
        {
          id: 'po-br',
          slug: 'signature-brownies',
          label: 'Classic Fudgy Brownies',
          unitPrice: 130,
          useLiveMenuPrice: true,
        },
        {
          id: 'po-fal',
          slug: 'special-falooda',
          label: 'Special Falooda',
          unitPrice: 140,
          useLiveMenuPrice: true,
        },
        {
          id: 'po-tir',
          slug: 'tiramisu',
          label: 'Classic Tiramisu Tubs (Regular)',
          unitPrice: 150,
          useLiveMenuPrice: true,
        },
      ],
    },
    updatedAt: NOW,
  };
}
