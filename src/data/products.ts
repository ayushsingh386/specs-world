import glasses1 from "@/assets/glasses-1.png";
import glasses2 from "@/assets/glasses-2.png";
import glasses3 from "@/assets/glasses-3.png";
import glasses4 from "@/assets/glasses-4.png";
import glasses5 from "@/assets/glasses-5.png";
import glasses6 from "@/assets/glasses-6.png";

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  image: string;
  category: "computer" | "sunglasses" | "reading" | "kids";
  gender: "men" | "women" | "unisex";
  frameShape: "rectangular" | "round" | "cat-eye" | "aviator" | "wayfarer" | "oval";
  colors: string[];
  rating: number;
  reviews: number;
  bestSeller?: boolean;
  isNew?: boolean;
  description: string;
  lensOptions: string[];
}

export const products: Product[] = [
  {
    id: "1",
    name: "Urban Edge Rectangle",
    brand: "VisionX",
    price: 1499,
    originalPrice: 2999,
    image: glasses1,
    category: "computer",
    gender: "unisex",
    frameShape: "rectangular",
    colors: ["#1a1a2e", "#4a3f35", "#2d3436"],
    rating: 4.5,
    reviews: 234,
    bestSeller: true,
    description: "Sleek rectangular frames with blue-light blocking lenses. Perfect for long screen hours.",
    lensOptions: ["Anti-Glare", "Blue Light Block", "UV Protection"],
  },
  {
    id: "2",
    name: "Noir Luxe Oversized",
    brand: "OptiCraft",
    price: 2499,
    originalPrice: 4999,
    image: glasses2,
    category: "sunglasses",
    gender: "women",
    frameShape: "cat-eye",
    colors: ["#1a1a2e", "#8b4513", "#800020"],
    rating: 4.8,
    reviews: 189,
    bestSeller: true,
    description: "Oversized sunglasses with gradient lenses. Statement piece for bold personalities.",
    lensOptions: ["Polarized", "UV400", "Gradient Tint"],
  },
  {
    id: "3",
    name: "Heritage Round Gold",
    brand: "ClassicVue",
    price: 1999,
    originalPrice: 3499,
    image: glasses3,
    category: "reading",
    gender: "unisex",
    frameShape: "round",
    colors: ["#d4a574", "#c0c0c0", "#b76e79"],
    rating: 4.6,
    reviews: 312,
    isNew: true,
    description: "Vintage-inspired round gold frames. Timeless elegance meets modern comfort.",
    lensOptions: ["Anti-Glare", "Progressive", "Photochromic"],
  },
  {
    id: "4",
    name: "Feline Grace Cat-Eye",
    brand: "LuxFrame",
    price: 1799,
    originalPrice: 3299,
    image: glasses4,
    category: "computer",
    gender: "women",
    frameShape: "cat-eye",
    colors: ["#8b4513", "#1a1a2e", "#800020"],
    rating: 4.7,
    reviews: 156,
    description: "Tortoiseshell cat-eye frames with a retro-modern twist. Flattering on all face shapes.",
    lensOptions: ["Blue Light Block", "Anti-Glare", "Scratch Resistant"],
  },
  {
    id: "5",
    name: "SportX Mirror Blue",
    brand: "ActiveVision",
    price: 2199,
    originalPrice: 3999,
    image: glasses5,
    category: "sunglasses",
    gender: "men",
    frameShape: "wayfarer",
    colors: ["#1a1a2e", "#2d3436", "#0c2461"],
    rating: 4.4,
    reviews: 278,
    bestSeller: true,
    description: "Sporty wayfarer frames with blue mirror lenses. Built for active lifestyles.",
    lensOptions: ["Polarized", "UV400", "Impact Resistant"],
  },
  {
    id: "6",
    name: "Crystal Clear Frame",
    brand: "PureOptic",
    price: 999,
    originalPrice: 1999,
    image: glasses6,
    category: "computer",
    gender: "unisex",
    frameShape: "wayfarer",
    colors: ["#e0e0e0", "#d4a574", "#b0c4de"],
    rating: 4.3,
    reviews: 445,
    isNew: true,
    description: "Minimalist transparent frames for the modern professional. Ultra-lightweight.",
    lensOptions: ["Blue Light Block", "Anti-Glare", "UV Protection"],
  },
];

export const categories = [
  { id: "computer", name: "Computer Glasses", icon: "💻", description: "Protect your eyes from screens" },
  { id: "sunglasses", name: "Sunglasses", icon: "🕶️", description: "Style meets UV protection" },
  { id: "reading", name: "Reading Glasses", icon: "📖", description: "Clarity for close-up tasks" },
  { id: "kids", name: "Kids Glasses", icon: "🧒", description: "Fun & durable for little ones" },
];
