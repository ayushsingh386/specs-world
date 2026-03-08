import { useRef, useState } from "react";
import { Upload, Trash2, GripVertical, Image as ImageIcon } from "lucide-react";
import { useProductImages, useUploadProductImage, useDeleteProductImage } from "@/hooks/useProductImages";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Props {
  productId: string;
}

const AdminProductGallery = ({ productId }: Props) => {
  const { data: images = [], isLoading } = useProductImages(productId);
  const uploadMutation = useUploadProductImage();
  const deleteMutation = useDeleteProductImage();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);

    for (let i = 0; i < files.length; i++) {
      try {
        await uploadMutation.mutateAsync({
          productId,
          file: files[i],
          displayOrder: images.length + i,
        });
      } catch (err: any) {
        toast.error(`Failed to upload ${files[i].name}: ${err.message}`);
      }
    }

    toast.success(`${files.length} image(s) uploaded`);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync({ id, productId });
      toast.success("Image removed");
    } catch {
      toast.error("Failed to remove image");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-muted-foreground">
          Gallery Images ({images.length})
        </label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFiles}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-lg text-xs"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          <Upload className="w-3 h-3 mr-1" />
          {uploading ? "Uploading..." : "Add Images"}
        </Button>
      </div>

      {isLoading ? (
        <div className="text-xs text-muted-foreground text-center py-4">Loading gallery...</div>
      ) : images.length === 0 ? (
        <div
          onClick={() => fileRef.current?.click()}
          className="w-full py-8 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center cursor-pointer transition-colors bg-muted/20"
        >
          <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground">Click to add gallery images</p>
          <p className="text-[10px] text-muted-foreground/60">Multiple files supported</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className="relative group aspect-square rounded-xl border border-border overflow-hidden bg-muted/30"
            >
              <img
                src={img.image_url}
                alt={img.label || `Image ${idx + 1}`}
                className="w-full h-full object-contain p-1"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                <button
                  onClick={() => handleDelete(img.id)}
                  className="p-1.5 rounded-lg bg-destructive/80 text-white hover:bg-destructive transition-colors"
                  title="Remove image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              {idx === 0 && (
                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8px] font-bold bg-primary text-primary-foreground">
                  MAIN
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminProductGallery;
