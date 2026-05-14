'use client';

import { useState } from 'react';
import { useReviewsStore } from '@/lib/store/reviews';
import { useToastStore } from '@/lib/store/toast';

const REVIEW_TAGS = ['Friendly', 'On Time', 'Great Music', 'Clean Car', 'Good Conversation', 'Safe Driver', 'Comfortable'];

interface ReviewFormProps {
    bookingId: number;
    revieweeName: string;
    onClose: () => void;
}

export function ReviewForm({ bookingId, revieweeName, onClose }: ReviewFormProps) {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const submitReview = useReviewsStore((s) => s.submitReview);
    const addToast = useToastStore((s) => s.addToast);
    const [submitting, setSubmitting] = useState(false);

    const toggleTag = (tag: string) => {
        setSelectedTags((prev) =>
            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            addToast('Please select a rating', 'warning');
            return;
        }
        setSubmitting(true);
        try {
            await submitReview({
                booking: bookingId,
                rating,
                comment,
                tags: selectedTags,
            });
            addToast(`Review for ${revieweeName} submitted!`, 'success');
            onClose();
        } catch {
            addToast('Could not submit review. Please try again.', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4 space-y-6"
            >
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-900">
                        Rate {revieweeName}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                    >
                        ×
                    </button>
                </div>

                {/* Star Rating */}
                <div className="flex gap-2 justify-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="text-4xl transition-transform hover:scale-110"
                        >
                            <span
                                className={
                                    star <= (hoverRating || rating)
                                        ? 'text-amber-400'
                                        : 'text-gray-200'
                                }
                            >
                                ★
                            </span>
                        </button>
                    ))}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                    {REVIEW_TAGS.map((tag) => (
                        <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(tag)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                                selectedTags.includes(tag)
                                    ? 'bg-green-50 border-green-500 text-green-700'
                                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'
                            }`}
                        >
                            {tag}
                        </button>
                    ))}
                </div>

                {/* Comment */}
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience (optional)..."
                    rows={3}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none"
                />

                <button
                    type="submit"
                    disabled={submitting || rating === 0}
                    className="w-full py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-green-500/20"
                >
                    {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
            </form>
        </div>
    );
}
