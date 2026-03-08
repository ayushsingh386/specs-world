import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "@/data/products";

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
  image: p.image_url ?? "",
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
