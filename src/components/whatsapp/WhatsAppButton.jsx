import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoLogoWhatsapp } from 'react-icons/io5';
import { getSiteSettings } from '../../services/settingsService';

export default function WhatsAppButton() {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const [settings, setSettings] = useState({
    number: '923001234567',
    defaultMessage: "Hi ORVEN WEARS! I'd like to know more about your products.",
    buttonVisible: true,
    position: 'bottom-right',
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await getSiteSettings('whatsapp');
        if (data && data.number) {
          setSettings({
            number: data.number,
            defaultMessage: data.defaultMessage || "Hi ORVEN WEARS! I'd like to know more about your products.",
            buttonVisible: data.buttonVisible ?? true,
            position: data.position || 'bottom-right',
          });
        }
      } catch (err) {
        console.error('Error loading WhatsApp button settings:', err);
      }
    }
    loadSettings();
  }, []);

  if (!settings.buttonVisible) return null;

  const whatsappUrl = `https://wa.me/${settings.number}?text=${encodeURIComponent(settings.defaultMessage)}`;
  const isRight = settings.position !== 'bottom-left';

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.5, type: 'spring', stiffness: 200, damping: 15 }}
      className={`fixed bottom-6 ${isRight ? 'right-6' : 'left-6'} z-50`}
    >
      {/* Tooltip */}
      <AnimatePresence>
        {isTooltipVisible && (
          <motion.div
            initial={{ opacity: 0, x: isRight ? 10 : -10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: isRight ? 10 : -10, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className={`absolute bottom-full ${isRight ? 'right-0' : 'left-0'} mb-3 whitespace-nowrap`}
          >
            <div className="bg-secondary text-white text-sm px-4 py-2 rounded-lg shadow-medium font-medium">
              Chat with us
              <div className={`absolute -bottom-1 ${isRight ? 'right-5' : 'left-5'} w-2 h-2 bg-secondary rotate-45`} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pulse Ring */}
      <div className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20" />

      {/* Button */}
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onMouseEnter={() => setIsTooltipVisible(true)}
        onMouseLeave={() => setIsTooltipVisible(false)}
        className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-strong hover:bg-[#20BD5A] transition-colors duration-300"
        aria-label="Chat with us on WhatsApp"
      >
        <IoLogoWhatsapp className="w-7 h-7" />
      </motion.a>
    </motion.div>
  );
}

