"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Star, PencilSimple, CircleNotch, CheckCircle } from "@phosphor-icons/react";
import { auth, reviews, type Review } from "@/lib/api";
import { cn } from "@/lib/utils";

function Stars({ rating, interactive = false, onRate }: {
  rating: number;
  interactive?: boolean;
  onRate?: (r: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = interactive ? (hovered || rating) > i : rating > i;
        return (
          <Star
            key={i}
            weight={filled ? "fill" : "regular"}
            className={cn(
              interactive ? "cursor-pointer transition-colors" : "",
              filled ? "text-amber-400 w-4 h-4" : "text-gray-300 w-4 h-4"
            )}
            onMouseEnter={() => interactive && setHovered(i + 1)}
            onMouseLeave={() => interactive && setHovered(0)}
            onClick={() => interactive && onRate?.(i + 1)}
          />
        );
      })}
    </div>
  );
}

interface ReviewCardProps { review: Review }

function ReviewCard({ review }: ReviewCardProps) {
  const initials = (review.user?.full_name ?? "U")
    .split(" ")
    .map(w => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const avatarUrl = (review.user as { avatar_url?: string })?.avatar_url;

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 ring-2 ring-[#E2E8F0] bg-[#C0392B] flex items-center justify-center">
          {avatarUrl ? (
            <Image src={avatarUrl} alt={review.user?.full_name ?? "User"} width={40} height={40} className="object-cover w-full h-full" />
          ) : (
            <span className="text-white text-xs font-bold">{initials}</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <div className="font-semibold text-[#1A202C] text-sm">
                {review.user?.full_name ?? "Anonymous"}
              </div>
              <div className="text-xs text-[#4A5568] mt-0.5">
                {new Date(review.created_at).toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </div>
            </div>
            <Stars rating={review.rating} />
          </div>
          <p className="text-sm text-[#4A5568] mt-3 leading-relaxed">{review.comment}</p>
        </div>
      </div>
    </div>
  );
}

interface Props {
  carId: string;
  rating?: number;
}

export function ReviewSection({ carId, rating }: Props) {
  const [reviewList, setReviewList]   = useState<Review[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [isAuth, setIsAuth]           = useState(false);
  const [isStaff, setIsStaff]         = useState(false);
  const [showForm, setShowForm]       = useState(false);

  // Form state
  const [newRating, setNewRating]   = useState(0);
  const [comment, setComment]       = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted]   = useState(false);

  useEffect(() => {
    let mounted = true;
    if (auth.isAuthenticated()) {
      setIsAuth(true);
      auth.me().then(me => {
        if (mounted && me.role !== "customer") setIsStaff(true);
      }).catch(() => {});
    }

    reviews.list(carId)
      .then(data => { if (mounted) setReviewList(data.results ?? []); })
      .catch(() => {/* API may not have this endpoint yet */})
      .finally(() => { if (mounted) setLoadingList(false); });

    return () => { mounted = false; };
  }, [carId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newRating === 0) { setSubmitError("Please select a star rating."); return; }
    if (!comment.trim()) { setSubmitError("Please write a comment."); return; }

    setSubmitting(true);
    setSubmitError("");
    try {
      const review = await reviews.create(carId, { rating: newRating, comment: comment.trim() });
      setReviewList(prev => [review, ...prev]);
      setSubmitted(true);
      setShowForm(false);
      setComment("");
      setNewRating(0);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const displayRating = rating ?? (
    reviewList.length > 0
      ? reviewList.reduce((s, r) => s + r.rating, 0) / reviewList.length
      : 0
  );

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl font-bold text-[#1A202C]">
          Reviews
          {reviewList.length > 0 && (
            <span className="ml-2 text-sm font-normal text-[#4A5568]">({reviewList.length})</span>
          )}
        </h2>
        {displayRating > 0 && (
          <div className="text-center">
            <div className="text-3xl font-bold text-[#1A202C]">{displayRating.toFixed(1)}</div>
            <Stars rating={displayRating} />
          </div>
        )}
      </div>

      {/* Write review button — customers only */}
      {isAuth && !isStaff && !showForm && !submitted && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 mb-6 px-4 py-2.5 bg-[#C0392B] hover:bg-[#a93226] text-white rounded-xl text-sm font-semibold transition-colors"
        >
          <PencilSimple weight="bold" className="w-4 h-4" />
          Write a Review
        </button>
      )}

      {submitted && (
        <div className="flex items-center gap-2 mb-6 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
          <CheckCircle weight="fill" className="w-4 h-4 shrink-0" />
          Your review has been submitted. Thank you!
        </div>
      )}

      {/* Staff notice — don't show write review to admins */}
      {isStaff && (
        <p className="text-xs text-[#4A5568] mb-6 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          You are signed in as staff. Sign out to leave a customer review.
        </p>
      )}

      {!isAuth && (
        <p className="text-sm text-[#4A5568] mb-6 bg-[#F4F6F9] rounded-xl px-4 py-3">
          <span className="font-medium">Sign in</span> to leave a review for this car.
        </p>
      )}

      {/* Review form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm mb-6"
        >
          <h3 className="font-semibold text-[#1A202C] mb-4">Your Review</h3>

          <div className="mb-4">
            <label className="text-xs font-medium text-[#4A5568] block mb-2">Rating</label>
            <Stars rating={newRating} interactive onRate={r => { setNewRating(r); setSubmitError(""); }} />
          </div>

          <div className="mb-4">
            <label className="text-xs font-medium text-[#4A5568] block mb-2">Comment</label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={3}
              placeholder="Share your experience with this car..."
              className="w-full px-3 py-2.5 text-sm border border-[#E2E8F0] rounded-lg bg-[#F4F6F9] text-[#1A202C] placeholder-[#A0AEC0] focus:outline-none focus:ring-2 focus:ring-[#C0392B]/30 focus:border-[#C0392B] resize-none transition"
            />
          </div>

          {submitError && (
            <p className="text-xs text-red-500 mb-3 bg-red-50 px-3 py-2 rounded-lg">{submitError}</p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2 bg-[#C0392B] hover:bg-[#a93226] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {submitting && <CircleNotch className="w-3.5 h-3.5 animate-spin" />}
              Submit Review
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setSubmitError(""); }}
              className="px-5 py-2 text-sm text-[#4A5568] hover:text-[#1A202C] transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Reviews list */}
      {loadingList ? (
        <div className="flex justify-center py-8">
          <CircleNotch className="w-6 h-6 text-gray-300 animate-spin" />
        </div>
      ) : reviewList.length === 0 ? (
        <div className="text-center py-10 text-[#4A5568]">
          <Star className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm">No reviews yet. Be the first to review this car.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviewList.map(review => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </section>
  );
}
