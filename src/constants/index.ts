import { NavItem } from "@/types";

export const APP_NAME = "aza";

export const TOP_SEGMENT_LINKS = [
  { label: "WOMEN", href: "/products?category=women", active: true },
  { label: "MEN", href: "/products?category=men" },
  { label: "KIDS", href: "/products?category=kids" },
  { label: "JEWELLERY", href: "/products?category=jewellery" },
  { label: "ACCESSORIES", href: "/products?category=accessories" },
  { label: "AZA EDITORIALS", href: "/designers" },
  { label: "WHAT'S NEXT?", href: "/products?filter=new" },
];

export const MEGA_MENU_CARDS = [
  {
    designer: "RI.Ritu kumar",
    href: "/products?designer=tarun-tahiliani",
    palette: ["#C8B8A2", "#8C765C", "#F5EFE6"] as [string, string, string],
    patternType: "floral" as const,
  },
  {
    designer: "Jigar Mali",
    href: "/products?designer=anita-dongre",
    palette: ["#B88228", "#7E5312", "#F5DFB0"] as [string, string, string],
    patternType: "zari" as const,
  },
  {
    designer: "Roqa",
    href: "/products?designer=seema-gujral",
    palette: ["#8A9A8B", "#536454", "#E6ECE6"] as [string, string, string],
    patternType: "bridal" as const,
  },
];

export const DEFAULT_MEGA_COLUMNS = [
  {
    title: "Categories",
    items: [
      { label: "Lehengas", href: "/products?category=women&sub=Lehengas" },
      { label: "Kurta Sets", href: "/products?category=women&sub=Kurta+Sets" },
      { label: "Sarees", href: "/products?category=women&sub=Sarees" },
      { label: "Gowns", href: "/products?category=women&sub=Gowns" },
      { label: "View All →", href: "/products" },
    ],
  },
  {
    title: "Featured Designers",
    items: [
      { label: "Matsya", href: "/products?designer=seema-gujral" },
      { label: "Nitika Gujral", href: "/products?designer=tarun-tahiliani" },
      { label: "Angad singh", href: "/products?designer=anita-dongre" },
      { label: "Bhumika sharma", href: "/products?designer=ridhi-mehra" },
      { label: "Dolly J", href: "/products?designer=gaurav-gupta" },
      { label: "ITRH", href: "/products?designer=kunal-rawal" },
      { label: "Anushree reddy", href: "/products?designer=anushree-reddy" },
      { label: "Jigar & Nikita", href: "/products?designer=torani" },
    ],
  },
  {
    title: "Occasions",
    items: [
      { label: "The Corset Edit", href: "/products?occasion=Reception" },
      { label: "Mermaid Styles", href: "/products?occasion=Sangeet" },
      { label: "Mirrorwork Lehengas", href: "/products?occasion=Sangeet" },
      { label: "Summer Vibrant Hues", href: "/products?occasion=Mehendi" },
      { label: "Floral Lehengas", href: "/products?occasion=Mehendi" },
      { label: "VIEW ALL →", href: "/products?category=wedding" },
    ],
  },
];

export const MAIN_NAV: NavItem[] = [
  {
    label: "Black Friday Sale",
    href: "/products?filter=sale",
    highlight: true,
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "New",
    href: "/products?filter=new",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Kurta Sets",
    href: "/products?category=women&sub=Kurta+Sets",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Lehengas",
    href: "/products?category=women&sub=Lehengas",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Sarees",
    href: "/products?category=women&sub=Sarees",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Ready To Ship",
    href: "/products?ready=true",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Wedding",
    href: "/products?category=wedding",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Indo-Western",
    href: "/products?category=women&sub=Gowns",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Western Wear",
    href: "/products?category=women",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Aza Exclusive",
    href: "/products?filter=bestseller",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Dresses",
    href: "/products?category=women&sub=Gowns",
    subLinks: DEFAULT_MEGA_COLUMNS,
  },
  {
    label: "Designers",
    href: "/designers",
  },
];

export const BOUTIQUES = [
  { city: "MUMBAI", address: "Altamount Road & Juhu Tara Road" },
  { city: "NEW DELHI", address: "Mehrauli, South Extension & Defence Colony" },
  { city: "HYDERABAD", address: "Banjara Hills, Road No. 11" },
  { city: "KOLKATA", address: "OC Ganguly Sarani, Lee Road" },
  { city: "SURAT", address: "Dumas Road, Piplod" },
];
