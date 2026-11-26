import { MegaMenuCard, NavItem, TopSegmentKey } from "@/types";

export const APP_NAME = "aza";

export const TOP_SEGMENT_LINKS: {
  key: TopSegmentKey;
  label: string;
  href: string;
}[] = [
  { key: "women", label: "WOMEN", href: "/products?category=women" },
  { key: "men", label: "MEN", href: "/products?category=men" },
  { key: "kids", label: "KIDS", href: "/products?category=kids" },
  { key: "jewellery", label: "JEWELLERY", href: "/products?category=jewellery" },
  { key: "accessories", label: "ACCESSORIES", href: "/products?category=accessories" },
  { key: "editorials", label: "AZA EDITORIALS", href: "/designers" },
  { key: "whats-next", label: "WHAT'S NEXT?", href: "/products?filter=new" },
];

const WOMEN_CARDS: MegaMenuCard[] = [
  {
    designer: "RI.Ritu kumar",
    href: "/products?designer=tarun-tahiliani",
    palette: ["#C8B8A2", "#8C765C", "#F5EFE6"],
    patternType: "floral",
  },
  {
    designer: "Jigar Mali",
    href: "/products?designer=anita-dongre",
    palette: ["#B88228", "#7E5312", "#F5DFB0"],
    patternType: "zari",
  },
  {
    designer: "Roqa",
    href: "/products?designer=seema-gujral",
    palette: ["#8A9A8B", "#536454", "#E6ECE6"],
    patternType: "bridal",
  },
];

const SAREE_CARDS: MegaMenuCard[] = [
  {
    designer: "Tarun Tahiliani",
    href: "/products?designer=tarun-tahiliani",
    palette: ["#EDE6DA", "#8E7A65", "#C9B99B"],
    patternType: "drape",
  },
  {
    designer: "Ridhi Mehra",
    href: "/products?designer=ridhi-mehra",
    palette: ["#4A1C40", "#7C306A", "#E2B49A"],
    patternType: "zari",
  },
  {
    designer: "Seema Gujral",
    href: "/products?designer=seema-gujral",
    palette: ["#8A6E4B", "#C5A065", "#F3E5AB"],
    patternType: "drape",
  },
];

const MEN_CARDS: MegaMenuCard[] = [
  {
    designer: "Kunal Rawal",
    href: "/products?designer=kunal-rawal",
    palette: ["#1C1C1E", "#3A3A3C", "#C5A065"],
    patternType: "minimal",
  },
  {
    designer: "Tarun Tahiliani Men",
    href: "/products?designer=tarun-tahiliani",
    palette: ["#B8A389", "#7E6B53", "#F5EFE6"],
    patternType: "zari",
  },
  {
    designer: "Anita Dongre Men",
    href: "/products?designer=anita-dongre",
    palette: ["#1F4E3D", "#3B7A57", "#E6C79C"],
    patternType: "floral",
  },
];

const JEWELLERY_CARDS: MegaMenuCard[] = [
  {
    designer: "Sabyasachi Heritage",
    href: "/products?category=jewellery",
    palette: ["#8C6A32", "#D4AF37", "#F7EFE2"],
    patternType: "bridal",
  },
  {
    designer: "Outhouse",
    href: "/products?category=jewellery",
    palette: ["#5B3A29", "#B08D57", "#F3E5AB"],
    patternType: "geometric",
  },
  {
    designer: "Amrapali",
    href: "/products?category=jewellery",
    palette: ["#6D172B", "#B08D57", "#F7EFE2"],
    patternType: "zari",
  },
];

const ACCESSORIES_CARDS: MegaMenuCard[] = [
  {
    designer: "Anushree Reddy",
    href: "/products?designer=anushree-reddy",
    palette: ["#C98A95", "#E8BAC2", "#D4AF37"],
    patternType: "floral",
  },
  {
    designer: "Aanchal Sayal",
    href: "/products?category=accessories",
    palette: ["#3E3832", "#8E7A65", "#E6C79C"],
    patternType: "minimal",
  },
  {
    designer: "Aprajita Toor",
    href: "/products?category=accessories",
    palette: ["#B5451B", "#7E3012", "#F5DFB0"],
    patternType: "zari",
  },
];

export const NAV_BY_SEGMENT: Record<TopSegmentKey, NavItem[]> = {
  women: [
    {
      label: "Black Friday Sale",
      href: "/products?filter=sale",
      highlight: true,
      subLinks: [
        {
          title: "Sale by Category",
          items: [
            { label: "Lehengas on Sale", href: "/products?filter=sale&sub=Lehengas" },
            { label: "Kurta Sets on Sale", href: "/products?filter=sale&sub=Kurta+Sets" },
            { label: "Sarees on Sale", href: "/products?filter=sale&sub=Sarees" },
            { label: "View All Sale →", href: "/products?filter=sale" },
          ],
        },
        {
          title: "Discount Edits",
          items: [
            { label: "Up to 30% Off", href: "/products?filter=sale" },
            { label: "Flat 50% Off", href: "/products?filter=sale" },
            { label: "Steal Deals Under ₹25K", href: "/products?filter=sale" },
          ],
        },
        {
          title: "Featured Designers",
          items: [
            { label: "Anita Dongre", href: "/products?designer=anita-dongre" },
            { label: "Seema Gujral", href: "/products?designer=seema-gujral" },
            { label: "Torani", href: "/products?designer=torani" },
          ],
        },
      ],
      cards: WOMEN_CARDS,
    },
    {
      label: "New",
      href: "/products?filter=new",
      subLinks: [
        {
          title: "Just In",
          items: [
            { label: "This Week's Arrivals", href: "/products?filter=new" },
            { label: "Autumn / Winter '26", href: "/products?filter=new" },
            { label: "Ready To Ship New", href: "/products?ready=true" },
          ],
        },
        {
          title: "Trending Edits",
          items: [
            { label: "The Bridal Trousseau", href: "/products?occasion=Bridal" },
            { label: "Cocktail & Reception", href: "/products?occasion=Reception" },
            { label: "Destination Weddings", href: "/products?occasion=Destination" },
          ],
        },
        {
          title: "New Designers",
          items: [
            { label: "Seema Gujral", href: "/products?designer=seema-gujral" },
            { label: "Gaurav Gupta", href: "/products?designer=gaurav-gupta" },
            { label: "Ridhi Mehra", href: "/products?designer=ridhi-mehra" },
          ],
        },
      ],
      cards: WOMEN_CARDS,
    },
    {
      label: "Kurta Sets",
      href: "/products?category=women&sub=Kurta+Sets",
      subLinks: [
        {
          title: "Styles",
          items: [
            { label: "Anarkali Kurta Sets", href: "/products?category=women&sub=Anarkalis" },
            { label: "Sharara Sets", href: "/products?category=women&sub=Sharara+Sets" },
            { label: "Straight Kurta Sets", href: "/products?category=women&sub=Kurta+Sets" },
            { label: "Palazzo Sets", href: "/products?category=women&sub=Kurta+Sets" },
            { label: "View All →", href: "/products?category=women&sub=Kurta+Sets" },
          ],
        },
        {
          title: "Featured Designers",
          items: [
            { label: "Torani", href: "/products?designer=torani" },
            { label: "Anita Dongre", href: "/products?designer=anita-dongre" },
            { label: "Anushree Reddy", href: "/products?designer=anushree-reddy" },
          ],
        },
        {
          title: "Occasions",
          items: [
            { label: "Haldi & Mehendi", href: "/products?occasion=Mehendi" },
            { label: "Intimate Puja", href: "/products?occasion=Mehendi" },
            { label: "Festive Evenings", href: "/products?occasion=Sangeet" },
          ],
        },
      ],
      cards: WOMEN_CARDS,
    },
    {
      label: "Lehengas",
      href: "/products?category=women&sub=Lehengas",
      subLinks: [
        {
          title: "Categories",
          items: [
            { label: "Bridal Lehengas", href: "/products?category=wedding&sub=Lehengas" },
            { label: "Printed Lehengas", href: "/products?category=women&sub=Lehengas" },
            { label: "Ruffled & Organza", href: "/products?category=women&sub=Lehengas" },
            { label: "Velvet Lehengas", href: "/products?category=wedding&sub=Lehengas" },
            { label: "View All →", href: "/products?category=women&sub=Lehengas" },
          ],
        },
        {
          title: "Featured Designers",
          items: [
            { label: "Seema Gujral", href: "/products?designer=seema-gujral" },
            { label: "Ridhi Mehra", href: "/products?designer=ridhi-mehra" },
            { label: "Tarun Tahiliani", href: "/products?designer=tarun-tahiliani" },
            { label: "Anita Dongre", href: "/products?designer=anita-dongre" },
          ],
        },
        {
          title: "Occasions",
          items: [
            { label: "The Corset Edit", href: "/products?occasion=Reception" },
            { label: "Mirrorwork Lehengas", href: "/products?occasion=Sangeet" },
            { label: "Summer Vibrant Hues", href: "/products?occasion=Mehendi" },
            { label: "VIEW ALL →", href: "/products?category=wedding" },
          ],
        },
      ],
      cards: WOMEN_CARDS,
    },
    {
      label: "Sarees",
      href: "/products?category=women&sub=Sarees",
      subLinks: [
        {
          title: "Saree Styles",
          items: [
            { label: "Pre-Draped Sarees", href: "/products?category=women&sub=Sarees" },
            { label: "Sequin & Cocktail", href: "/products?category=women&sub=Sarees" },
            { label: "Banarasi & Silk", href: "/products?category=women&sub=Sarees" },
            { label: "Organza Sarees", href: "/products?category=women&sub=Sarees" },
            { label: "View All →", href: "/products?category=women&sub=Sarees" },
          ],
        },
        {
          title: "Featured Designers",
          items: [
            { label: "Tarun Tahiliani", href: "/products?designer=tarun-tahiliani" },
            { label: "Seema Gujral", href: "/products?designer=seema-gujral" },
            { label: "Ridhi Mehra", href: "/products?designer=ridhi-mehra" },
          ],
        },
        {
          title: "Occasions",
          items: [
            { label: "Cocktail & Reception", href: "/products?occasion=Reception" },
            { label: "Sangeet Nights", href: "/products?occasion=Sangeet" },
            { label: "Wedding Guest", href: "/products?occasion=Bridal" },
          ],
        },
      ],
      cards: SAREE_CARDS,
    },
    {
      label: "Ready To Ship",
      href: "/products?ready=true",
      subLinks: [
        {
          title: "Express Dispatch",
          items: [
            { label: "Ships in 48 Hours", href: "/products?ready=true" },
            { label: "Ready Sarees", href: "/products?ready=true&sub=Sarees" },
            { label: "Ready Kurta Sets", href: "/products?ready=true&sub=Kurta+Sets" },
          ],
        },
        {
          title: "By Occasion",
          items: [
            { label: "Last-Minute Wedding", href: "/products?ready=true" },
            { label: "Festive Hosting", href: "/products?ready=true" },
          ],
        },
        {
          title: "Top Designers",
          items: [
            { label: "Anita Dongre", href: "/products?designer=anita-dongre" },
            { label: "Torani", href: "/products?designer=torani" },
          ],
        },
      ],
      cards: SAREE_CARDS,
    },
    {
      label: "Wedding",
      href: "/products?category=wedding",
      subLinks: [
        {
          title: "Ceremonies",
          items: [
            { label: "Haldi & Mehendi", href: "/products?occasion=Mehendi" },
            { label: "Sangeet & Cocktail", href: "/products?occasion=Sangeet" },
            { label: "The Wedding Day", href: "/products?occasion=Bridal" },
            { label: "Reception", href: "/products?occasion=Reception" },
          ],
        },
        {
          title: "Bridal Trousseau",
          items: [
            { label: "Velvet Lehengas", href: "/products?category=wedding&sub=Lehengas" },
            { label: "Sharara Sets", href: "/products?category=wedding&sub=Sharara+Sets" },
            { label: "Bridal Jewellery", href: "/products?category=jewellery" },
          ],
        },
        {
          title: "Couture Houses",
          items: [
            { label: "Seema Gujral", href: "/products?designer=seema-gujral" },
            { label: "Tarun Tahiliani", href: "/products?designer=tarun-tahiliani" },
            { label: "Torani", href: "/products?designer=torani" },
          ],
        },
      ],
      cards: WOMEN_CARDS,
    },
    {
      label: "Indo-Western",
      href: "/products?category=women&sub=Gowns",
      subLinks: [
        {
          title: "Silhouettes",
          items: [
            { label: "Sculptural Gowns", href: "/products?category=women&sub=Gowns" },
            { label: "Cape Sets", href: "/products?category=women" },
            { label: "Dhoti & Pant Sets", href: "/products?category=women" },
          ],
        },
        {
          title: "Designers",
          items: [
            { label: "Gaurav Gupta", href: "/products?designer=gaurav-gupta" },
            { label: "Ridhi Mehra", href: "/products?designer=ridhi-mehra" },
          ],
        },
        {
          title: "Edits",
          items: [
            { label: "Cocktail Evenings", href: "/products?occasion=Reception" },
            { label: "Red Carpet", href: "/products?occasion=Reception" },
          ],
        },
      ],
      cards: SAREE_CARDS,
    },
    {
      label: "Western Wear",
      href: "/products?category=women",
    },
    {
      label: "Aza Exclusive",
      href: "/products?filter=bestseller",
    },
    {
      label: "Dresses",
      href: "/products?category=women&sub=Gowns",
    },
    {
      label: "Designers",
      href: "/designers",
    },
  ],

  men: [
    {
      label: "New",
      href: "/products?category=men&filter=new",
      subLinks: [
        {
          title: "New Menswear",
          items: [
            { label: "Groom Couture '26", href: "/products?category=men" },
            { label: "Ready To Ship Men", href: "/products?category=men&ready=true" },
          ],
        },
        {
          title: "Featured Ateliers",
          items: [
            { label: "Kunal Rawal", href: "/products?designer=kunal-rawal" },
            { label: "Tarun Tahiliani", href: "/products?designer=tarun-tahiliani" },
          ],
        },
        {
          title: "Occasions",
          items: [
            { label: "Sangeet & Cocktail", href: "/products?category=men&occasion=Sangeet" },
            { label: "Mehendi", href: "/products?category=men&occasion=Mehendi" },
          ],
        },
      ],
      cards: MEN_CARDS,
    },
    {
      label: "Sherwanis",
      href: "/products?category=men&sub=Sherwanis",
      subLinks: [
        {
          title: "Sherwani Styles",
          items: [
            { label: "Bridal Sherwanis", href: "/products?category=men&sub=Sherwanis" },
            { label: "Asymmetric Sherwanis", href: "/products?category=men&sub=Sherwanis" },
            { label: "Ivory & Pastel", href: "/products?category=men&sub=Sherwanis" },
          ],
        },
        {
          title: "Designers",
          items: [
            { label: "Kunal Rawal", href: "/products?designer=kunal-rawal" },
            { label: "Tarun Tahiliani", href: "/products?designer=tarun-tahiliani" },
          ],
        },
        {
          title: "Styling",
          items: [
            { label: "Safas & Stoles", href: "/products?category=accessories" },
            { label: "Custom Fit", href: "/products?category=men" },
          ],
        },
      ],
      cards: MEN_CARDS,
    },
    {
      label: "Bandhgalas",
      href: "/products?category=men&sub=Bandhgalas",
      subLinks: [
        {
          title: "Styles",
          items: [
            { label: "Classic Bandhgalas", href: "/products?category=men&sub=Bandhgalas" },
            { label: "Embroidered Jackets", href: "/products?category=men&sub=Bandhgalas" },
          ],
        },
        {
          title: "Designers",
          items: [
            { label: "Kunal Rawal", href: "/products?designer=kunal-rawal" },
          ],
        },
        {
          title: "Occasions",
          items: [
            { label: "Reception & Black Tie", href: "/products?occasion=Reception" },
          ],
        },
      ],
      cards: MEN_CARDS,
    },
    { label: "Kurta Sets", href: "/products?category=men&sub=Kurta+Sets" },
    { label: "Nehru Jackets", href: "/products?category=men" },
    { label: "Indo-Western", href: "/products?category=men" },
    { label: "Ready To Ship", href: "/products?category=men&ready=true" },
    { label: "Wedding", href: "/products?category=men" },
    { label: "Designers", href: "/designers" },
  ],

  kids: [
    { label: "New", href: "/products?filter=new" },
    { label: "Girls Lehengas", href: "/products?category=women&sub=Lehengas" },
    { label: "Girls Kurta Sets", href: "/products?category=women&sub=Kurta+Sets" },
    { label: "Boys Kurta Sets", href: "/products?category=men" },
    { label: "Boys Sherwanis", href: "/products?category=men&sub=Sherwanis" },
    { label: "Festive Wear", href: "/products?occasion=Mehendi" },
    { label: "Ready To Ship", href: "/products?ready=true" },
  ],

  jewellery: [
    {
      label: "New",
      href: "/products?category=jewellery",
      subLinks: [
        {
          title: "Fine & Bridal",
          items: [
            { label: "Jadau & Kundan", href: "/products?category=jewellery" },
            { label: "Polki Chokers", href: "/products?category=jewellery" },
            { label: "Pearl Sets", href: "/products?category=jewellery" },
          ],
        },
        {
          title: "Earrings & More",
          items: [
            { label: "Jhumkas & Chandbalis", href: "/products?category=jewellery" },
            { label: "Maang Tikka & Passa", href: "/products?category=jewellery" },
          ],
        },
        {
          title: "Occasion",
          items: [
            { label: "Bridal Trousseau", href: "/products?category=jewellery" },
            { label: "Sangeet Statement", href: "/products?category=jewellery" },
          ],
        },
      ],
      cards: JEWELLERY_CARDS,
    },
    { label: "Necklaces & Chokers", href: "/products?category=jewellery" },
    { label: "Earrings & Jhumkas", href: "/products?category=jewellery" },
    { label: "Bridal Sets", href: "/products?category=jewellery" },
    { label: "Bangles & Bracelets", href: "/products?category=jewellery" },
    { label: "Maang Tikka", href: "/products?category=jewellery" },
    { label: "Ready To Ship", href: "/products?category=jewellery&ready=true" },
  ],

  accessories: [
    {
      label: "New",
      href: "/products?category=accessories",
      subLinks: [
        {
          title: "Bags & Clutches",
          items: [
            { label: "Zardozi Potlis", href: "/products?category=accessories" },
            { label: "Embroidered Clutches", href: "/products?category=accessories" },
            { label: "Evening Minaudières", href: "/products?category=accessories" },
          ],
        },
        {
          title: "Footwear & Stoles",
          items: [
            { label: "Embellished Juttis", href: "/products?category=accessories" },
            { label: "Block Heels", href: "/products?category=accessories" },
            { label: "Silk Dupattas", href: "/products?category=accessories" },
          ],
        },
        {
          title: "Featured Brands",
          items: [
            { label: "Anushree Reddy", href: "/products?designer=anushree-reddy" },
            { label: "Tarun Tahiliani", href: "/products?designer=tarun-tahiliani" },
          ],
        },
      ],
      cards: ACCESSORIES_CARDS,
    },
    { label: "Clutches & Potlis", href: "/products?category=accessories" },
    { label: "Footwear", href: "/products?category=accessories" },
    { label: "Dupattas & Stoles", href: "/products?category=accessories" },
    { label: "Belts", href: "/products?category=accessories" },
    { label: "Hair Accessories", href: "/products?category=accessories" },
    { label: "Ready To Ship", href: "/products?category=accessories&ready=true" },
  ],

  editorials: [
    { label: "The Bridal Issue '26", href: "/designers" },
    { label: "Designer Interviews", href: "/designers" },
    { label: "Celebrity Style", href: "/products?filter=bestseller" },
    { label: "Runway Reports", href: "/products?filter=new" },
    { label: "Trousseau Guide", href: "/products?category=wedding" },
  ],

  "whats-next": [
    { label: "Upcoming Trunk Shows", href: "/designers" },
    { label: "Couture Pre-Orders", href: "/products?filter=new" },
    { label: "Resort '26 Preview", href: "/products?occasion=Destination" },
    { label: "New Ateliers", href: "/designers" },
  ],
};

// Backwards-compatible default export if needed
export const MAIN_NAV = NAV_BY_SEGMENT.women;

export const BOUTIQUES = [
  { city: "MUMBAI", address: "Altamount Road & Juhu Tara Road" },
  { city: "NEW DELHI", address: "Mehrauli, South Extension & Defence Colony" },
  { city: "HYDERABAD", address: "Banjara Hills, Road No. 11" },
  { city: "KOLKATA", address: "OC Ganguly Sarani, Lee Road" },
  { city: "SURAT", address: "Dumas Road, Piplod" },
];
