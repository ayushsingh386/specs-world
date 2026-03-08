import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Send, Trash2, User, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useReviews, useCreateReview, useDeleteReview, useCurrentUser, type Review } from "@/hooks/useReviews";
import { format } from "date-fns";

const StarRating = ({
  value,
  onChange,
  interactive = false,
  size = "w-5 h-5",
}: {
  value: number;
  onChange?: (v: number) => void;
  interactive?: boolean;
  size?: string;
}) => {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(i + 1)}
          onMouseEnter={() => interactive && setHover(i + 1)}
          onMouseLeave={() => interactive && setHover(0)}
          className={interactive ? "cursor-pointer transition-transform hover:scale-110" : "cursor-default"}
        >
          <Star
            className={`${size} transition-colors ${
              i < (hover || value)
                ? "fill-amber-400 text-amber-400"
                : "text-border"
            }`}
          />
        </button>
      ))}
    </div>
  );
};

const ReviewCard = ({
  review,
  isOwn,
  onDelete,
}: {
  review: Review;
  isOwn: boolean;
  onDelete: () => void;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="glass-card rounded-2xl p-5 space-y-3"
  >
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
          <User className="w-4 h-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">
            {review.profile?.full_name || "Anonymous"}
          </p>
          <p className="text-xs text-muted-foreground">
            {format(new Date(review.created_at), "MMM d, yyyy")}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <StarRating value={review.rating} size="w-3.5 h-3.5" />
        {isOwn && (
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
    {review.title && (
      <p className="text-sm font-semibold text-foreground">{review.title}</p>
    )}
    {review.content && (
      <p className="text-sm text-foreground/70 leading-relaxed">{review.content}</p>
    )}
  </motion.div>
);

const ReviewForm = ({ productId }: { productId: string }) => {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const createReview = useCreateReview();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    createReview.mutate(
      { product_id: productId, rating, title: title.trim(), content: content.trim() },
      {
        onSuccess: () => {
          toast.success("Review submitted!");
          setRating(0);
          setTitle("");
          setContent("");
        },
        onError: (err: Error) => toast.error(err.message),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
      <h3 className="font-display text-lg font-bold text-foreground">Write a Review</h3>
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground font-medium">Your Rating</p>
        <StarRating value={rating} onChange={setRating} interactive size="w-7 h-7" />
      </div>
      <Input
        placeholder="Review title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={100}
        className="bg-background/50 border-border rounded-xl"
      />
      <Textarea
        placeholder="Share your experience with this product..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={1000}
        rows={4}
        className="bg-background/50 border-border rounded-xl resize-none"
      />
      <Button
        type="submit"
        disabled={createReview.isPending}
        className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow"
      >
        <Send className="w-4 h-4 mr-2" />
        {createReview.isPending ? "Submitting..." : "Submit Review"}
      </Button>
    </form>
  );
};

interface ProductReviewsProps {
  productId: string;
}

const ProductReviews = ({ productId }: ProductReviewsProps) => {
  const { data: reviews = [], isLoading } = useReviews(productId);
  const { data: user } = useCurrentUser();
  const deleteReview = useDeleteReview();

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0";

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
    pct: reviews.length ? (reviews.filter((r) => r.rating === star).length / reviews.length) * 100 : 0,
  }));

  const handleDelete = (id: string) => {
    deleteReview.mutate(
      { id, productId },
      {
        onSuccess: () => toast.success("Review deleted"),
        onError: () => toast.error("Failed to delete review"),
      }
    );
  };

  const userHasReviewed = reviews.some((r) => r.user_id === user?.id);

  return (
    <section className="mt-16 space-y-8">
      <div className="flex items-center gap-3">
        <MessageSquare className="w-6 h-6 text-primary" />
        <h2 className="font-display text-2xl font-bold text-foreground">
          Customer Reviews
        </h2>
        <span className="text-sm text-muted-foreground">({reviews.length})</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Summary */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="text-center">
            <p className="font-display text-5xl font-bold text-foreground">{avgRating}</p>
            <StarRating value={Math.round(Number(avgRating))} size="w-5 h-5" />
            <p className="text-sm text-muted-foreground mt-1">
              Based on {reviews.length} review{reviews.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="space-y-2">
            {distribution.map((d) => (
              <div key={d.star} className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-3">{d.star}</span>
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-amber-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${d.pct}%` }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-6 text-right">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews list + form */}
        <div className="lg:col-span-2 space-y-6">
          {user && !userHasReviewed && <ReviewForm productId={productId} />}

          {!user && (
            <div className="glass-card rounded-2xl p-6 text-center">
              <p className="text-sm text-muted-foreground">
                Sign in to leave a review
              </p>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/3 mb-3" />
                  <div className="h-3 bg-muted rounded w-full mb-2" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-10">
              <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No reviews yet. Be the first!</p>
            </div>
          ) : (
            <AnimatePresence>
              <div className="space-y-4">
                {reviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    isOwn={review.user_id === user?.id}
                    onDelete={() => handleDelete(review.id)}
                  />
                ))}
              </div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductReviews;
