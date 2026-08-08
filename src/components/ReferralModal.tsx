import React from "react";
import { X, Gift } from "lucide-react";
import { User as FirebaseUser } from "firebase/auth";
import ReferralSystemWidget from "./ReferralSystemWidget";

interface ReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: FirebaseUser | null;
}

export default function ReferralModal({ isOpen, onClose, currentUser }: ReferralModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in dir-rtl overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-emerald-100 text-right space-y-4 my-auto relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-gray-100 hover:bg-red-100 hover:text-red-600 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
          title="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title Header */}
        <div className="flex items-center gap-3 pr-2 pt-1 border-b border-gray-100 pb-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl shadow-2xs">
            🎁
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-gray-900">
              زيادة الوقت المجاني والحصول على +14 يوماً + 1000 XP 🚀
            </h2>
            <p className="text-xs text-gray-500 font-bold">
              انسخ رابطك وشاركه مع الأصدقاء. كل شخص يدخل يمنحك +14 يوماً زيادة و 1000 XP!
            </p>
          </div>
        </div>

        {/* Widget Content */}
        <div className="pt-2">
          <ReferralSystemWidget currentUser={currentUser} />
        </div>

      </div>
    </div>
  );
}
