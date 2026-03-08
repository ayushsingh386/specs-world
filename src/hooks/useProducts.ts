import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "@/data/products";

import glasses1 from "@/assets/glasses-1.png";
import glasses2 from "@/assets/glasses-2.png";
import glasses3 from "@/assets/glasses-3.png";
import glasses4 from "@/assets/glasses-4.png";
import glasses5 from "@/assets/glasses-5.png";
import glasses6 from "@/assets/glasses-6.png";

const imageMap: Record<string, string> = {
  "glasses-1": glasses1,
  "glasses-2": glasses2,
  "glasses-3": glasses3,
  "glasses-4": glasses4,
  "glasses-5": glasses5,
  "glasses-6": glasses6,
};

const resolveImage = (imageUrl: string | null): string => {
  if (!imageUrl) return "";
  if (imageUrl.startsWith("http")) return imageUrl;
  return imageMap[imageUrl] ?? imageUrl;
};

interface SupabaseProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
  original_price: number | null;
  image_url: string | null;
  category: string;
  gender: string;
  frame_shape: string;
  colors: string[] | null;
  rating: number | null;
  reviews_count: number | null;
  best_seller: boolean | null;
  is_new: boolean | null;
  description: string | null;
  lens_options: string[] | null;
}

const mapToProduct = (p: SupabaseProduct): Product => ({
  id: p.id,
  name: p.name,
  brand: p.brand,
  price: p.price,
  originalPrice: p.original_price ?? p.price,
  image: resolveImage(p.image_url),
  category: p.category as Product["category"],
  gender: p.gender as Product["gender"],
  frameShape: p.frame_shape as Product["frameShape"],
  colors: p.colors ?? [],
  rating: p.rating ?? 0,
  reviews: p.reviews_count ?? 0,
  bestSeller: p.best_seller ?? false,
  isNew: p.is_new ?? false,
  description: p.description ?? "",
  lensOptions: p.lens_options ?? [],
});

export const useProducts = () => {
  return useQuery({
    queryKey: ["products"],
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await supabase.from("products").select("*");
      if (error) throw error;
      return (data ?? []).map(mapToProduct);
    },
  });
};

export const useProduct = (id: string | undefined) => {
  return useQuery({
    queryKey: ["product", id],
    queryFn: async (): Promise<Product | null> => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data ? mapToProduct(data) : null;
    },
    enabled: !!id,
  });
};
