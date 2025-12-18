import { motion } from "motion/react";
import { useTranslation } from "react-i18next";

export const Loader = () => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 bg-brand-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-white/20 border-t-brand-orange rounded-full"
            />
            <p className="text-white font-medium">{t('common.loading')}</p>
        </div>
    </div>
  );
};
