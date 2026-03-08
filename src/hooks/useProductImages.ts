import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  display_order: number;
  label: string | null;
  created_at: string;
}

export const useProductImages = (productId: string | undefined) => {
  return useQuery({
    queryKey: ["product-images", productId],
    queryFn: async (): Promise<ProductImage[]> => {
      if (!productId) return [];
      const { data, error } = await supabase
        .from("product_images")
        .select("*")
        .eq("product_id", productId)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as ProductImage[];
    },
    enabled: !!productId,
  });
};

export const useUploadProductImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      file,
      displayOrder,
      label,
    }: {
      productId: string;
      file: File;
      displayOrder: number;
      label?: string;
    }) => {
      const ext = file.name.split(".").pop();
      const path = `gallery/${productId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("product-images")
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);

      const { error: insertErr } = await supabase.from("product_images").insert({
        product_id: productId,
        image_url: urlData.publicUrl,
        display_order: displayOrder,
        label: label || null,
      });
      if (insertErr) throw insertErr;

      return urlData.publicUrl;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["product-images", vars.productId] });
    },
  });
};

export const useDeleteProductImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, productId }: { id: string; productId: string }) => {
      const { error } = await supabase.from("product_images").delete().eq("id", id);
      if (error) throw error;
      return productId;
    },
    onSuccess: (productId) => {
      queryClient.invalidateQueries({ queryKey: ["product-images", productId] });
    },
  });
};

export const useReorderProductImages = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ images }: { images: { id: string; display_order: number }[] }) => {
      for (const img of images) {
        await supabase.from("product_images").update({ display_order: img.display_order }).eq("id", img.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product-images"] });
    },
  });
};
