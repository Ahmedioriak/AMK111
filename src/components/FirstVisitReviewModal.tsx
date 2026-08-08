import React, { useState, useEffect } from "react";
import { Star, Send, Sparkles, MessageSquare, ShieldAlert, CheckCircle2 } from "lucide-react";
import { User as FirebaseUser } from "firebase/auth";
import { submitSiteReview, hasSubmittedReviewLocally, checkIfUserSubmittedReview, getAndIncrementVisitCount } from "../utils/reviews";

interface FirstVisitReviewModalProps {
  currentUser: FirebaseUser | null;
}

export default function FirstVisitReviewModal({ currentUser }: FirstVisitReviewModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [guestName, setGuestName] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    let timer: NodeJS.Timeout | undefined;

    async function checkReviewStatus() {
      // Review prompt only appears on second visit or later
      const visits = getAndIncrementVisitCount();
      if (visits < 2) {
        if (isMounted) setIsOpen(false);
        return;
      }

      // Fast check in localStorage first
      if (hasSubmittedReviewLocally()) {
        if (isMounted) setIsOpen(false);
        return;
      }

      // Check Firestore if user is logged in
      const alreadySubmitted = await checkIfUserSubmittedReview(currentUser);
      if (alreadySubmitted) {
        if (isMounted) setIsOpen(false);
        return;
      }

      // Show modal if not submitted
      if (isMounted) {
        timer = setTimeout(() => {
          if (isMounted) setIsOpen(true);
        }, 800);
      }
    }

    checkReviewStatus();

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, [currentUser]);

  if (!isOpen) return null;

  const charCount = comment.trim().length;
  const isValid = charCount >= 10 && rating >= 1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      setErrorMessage("يرجى كتابة رأيك بما لا يقل عن 10 حروف لاكتمال الإرسال.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    const result = await submitSiteReview(
      rating,
      comment,
      currentUser,
      guestName.trim() || undefined
    );

    setSubmitting(false);

    if (result.success) {
      setIsOpen(false);
    } else {
      setErrorMessage(result.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-md animate-fade-in dir-rtl select-none overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white border-2 border-emerald-300 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 animate-scale-up text-right my-auto">
        
        {/* Header Icon & Title */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-amber-400 via-emerald-600 to-emerald-900 text-white flex items-center justify-center mx-auto shadow-lg text-3xl">
            ⭐
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 px-3 py-1 rounded-full border border-amber-300">
              تقييم الموقع والانطباع العام 🌟
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-emerald-950">
              مرحباً بك في أكاديمية AMK!
            </h2>
            <p className="text-xs text-gray-600 font-medium leading-relaxed max-w-sm mx-auto">
              يهمنا رأيك وانطباعك المبدئي حول تجربة التعلّم والموقع. يرجى كتابة رأيك واختيار تقييمك بالنجوم للاستمرار.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Guest Name input if not logged in */}
          {!currentUser && (
            <div className="space-y-1.5">
              <label className="text-xs font-black text-gray-800 block">
                اسمك الكريِم (اختياري):
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="أدخل اسمك هنا..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200 outline-none text-xs font-bold text-gray-800 transition-all"
              />
            </div>
          )}

          {/* Star Rating Picker */}
          <div className="space-y-2 text-center bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4">
            <label className="text-xs font-black text-emerald-950 block">
              اختر تقييمك بالنجوم للموقع:
            </label>

            <div className="flex items-center justify-center gap-2 dir-ltr py-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = (hoverRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        isFilled
                          ? "fill-amber-400 text-amber-500 drop-shadow-xs"
                          : "fill-gray-200 text-gray-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] font-black text-amber-800">
              {rating === 5 && "ممتاز جداً 🌟🌟🌟🌟🌟"}
              {rating === 4 && "جيد جداً 🌟🌟🌟🌟"}
              {rating === 3 && "جيد 🌟🌟🌟"}
              {rating === 2 && "مقنع 🌟🌟"}
              {rating === 1 && "يحتاج تطوير 🌟"}
            </div>
          </div>

          {/* Comment Text Area */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-black">
              <label className="text-gray-800">
                ما هو رأيك وانطباعك عن الموقع؟ <span className="text-red-500">*</span>
              </label>
              <span className={`text-[11px] font-mono ${charCount >= 10 ? "text-emerald-700 font-bold" : "text-amber-600 font-extrabold"}`}>
                {charCount} / 10 حروف كحد أدنى
              </span>
            </div>

            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="اكتب انطباعك أو أي ملاحظة تود مشاركتها معنا هنا (10 حروف على الأقل)..."
              className="w-full p-3.5 rounded-xl border border-gray-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200 outline-none text-xs font-medium text-gray-800 leading-relaxed transition-all resize-none"
            />
          </div>

          {/* Validation Error Message */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-bold text-center animate-fade-in">
              {errorMessage}
            </div>
          )}

          {/* Locked Notice */}
          <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 font-semibold">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
            <span>لا يمكن تجاوز هذه الصفحة حتى يتم إدخال رأيك بـ 10 حروف على الأقل واختيار التقييم.</span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isValid || submitting}
            className={`w-full py-3.5 rounded-2xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
              isValid && !submitting
                ? "bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-white hover:opacity-95 scale-[1.01]"
                : "bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-300"
            }`}
          >
            {submitting ? (
              <span>جاري إرسال التقييم...</span>
            ) : (
              <>
                <Send className="w-4 h-4 text-amber-300" />
                <span>إرسال التقييم والدخول للموقع</span>
              </>
            )}
          </button>

        </form>

      </div>
    </div>
  );
}
