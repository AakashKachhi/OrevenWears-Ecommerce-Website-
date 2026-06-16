import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineCreditCard,
  HiOutlineBanknotes,
  HiOutlineDevicePhoneMobile,
  HiOutlineBuildingLibrary,
  HiOutlineArrowPath,
  HiOutlineCheck,
} from 'react-icons/hi2';
import { getPaymentMethods, savePaymentMethod } from '../../services/settingsService';
import toast from 'react-hot-toast';

const methodIcons = {
  cod: HiOutlineBanknotes,
  easypaisa: HiOutlineDevicePhoneMobile,
  jazzcash: HiOutlineDevicePhoneMobile,
  bank_transfer: HiOutlineBuildingLibrary,
};

export default function PaymentSettings() {
  const [loading, setLoading] = useState(true);
  const [savingMethod, setSavingMethod] = useState(null);
  const [methods, setMethods] = useState([]);

  useEffect(() => {
    async function loadMethods() {
      try {
        const data = await getPaymentMethods();
        setMethods(data);
      } catch {
        toast.error('Failed to load payment methods');
      } finally {
        setLoading(false);
      }
    }
    loadMethods();
  }, []);

  const handleUpdateField = (key, field, value) => {
    setMethods((prev) =>
      prev.map((m) => (m.method_key === key ? { ...m, [field]: value } : m))
    );
  };

  const handleSave = async (key) => {
    const method = methods.find((m) => m.method_key === key);
    if (!method) return;

    setSavingMethod(key);
    try {
      const res = await savePaymentMethod(key, method);
      if (res.success) {
        toast.success(`${method.display_name} settings saved`);
      } else {
        toast.error('Failed to save settings');
      }
    } catch {
      toast.error('An error occurred while saving');
    } finally {
      setSavingMethod(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-2 border-slate-300 border-t-[#C9A96E] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="border-b border-[#e5e5e5] pb-4">
        <h2 className="text-xl font-semibold text-[#1a1a1a] font-heading flex items-center gap-2">
          <HiOutlineCreditCard className="w-6 h-6 text-[#C9A96E]" />
          Payment Settings
        </h2>
        <p className="text-[13px] text-[#999] mt-0.5">
          Enable or disable payment gateways and manage credentials for order processing.
        </p>
      </div>

      {/* Grid of gateways */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {methods.map((method) => {
          const Icon = methodIcons[method.method_key] || HiOutlineCreditCard;
          const isSaving = savingMethod === method.method_key;

          return (
            <div
              key={method.method_key}
              className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden shadow-sm"
            >
              {/* Header bar of each payment gateway */}
              <div className="flex items-center justify-between px-6 py-4 bg-[#fafafa] border-b border-[#e5e5e5]">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white border border-[#e5e5e5] rounded-md text-[#C9A96E]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1a1a1a]">
                      {method.display_name}
                    </h3>
                    <p className="text-[11px] text-[#999] font-mono">
                      key: {method.method_key}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Enabled Toggle */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#666] font-medium uppercase tracking-wider">
                      {method.is_enabled ? 'Active' : 'Disabled'}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={method.is_enabled}
                        onChange={(e) =>
                          handleUpdateField(method.method_key, 'is_enabled', e.target.checked)
                        }
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-[#e5e5e5] peer-checked:bg-[#C9A96E] rounded-full transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Settings Body */}
              <div className="p-6 space-y-4">
                {method.method_key !== 'cod' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Bank Details specific */}
                    {method.method_key === 'bank_transfer' && (
                      <div>
                        <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                          Bank Name
                        </label>
                        <input
                          type="text"
                          value={method.bank_name || ''}
                          onChange={(e) =>
                            handleUpdateField(method.method_key, 'bank_name', e.target.value)
                          }
                          placeholder="e.g. Meezan Bank"
                          className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                        Account Title
                      </label>
                      <input
                        type="text"
                        value={method.account_title || ''}
                        onChange={(e) =>
                          handleUpdateField(method.method_key, 'account_title', e.target.value)
                        }
                        placeholder="e.g. ORVEN WEARS"
                        className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                        Account / Card Number
                      </label>
                      <input
                        type="text"
                        value={method.account_number || ''}
                        onChange={(e) =>
                          handleUpdateField(method.method_key, 'account_number', e.target.value)
                        }
                        placeholder="e.g. 03001234567"
                        className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                      />
                    </div>

                    {method.method_key === 'bank_transfer' && (
                      <div className="sm:col-span-2">
                        <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                          IBAN (International Bank Account Number)
                        </label>
                        <input
                          type="text"
                          value={method.iban || ''}
                          onChange={(e) =>
                            handleUpdateField(method.method_key, 'iban', e.target.value)
                          }
                          placeholder="e.g. PK36MEZN..."
                          className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono uppercase"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                    Payment Instructions for Client
                  </label>
                  <textarea
                    value={method.instructions || ''}
                    onChange={(e) =>
                      handleUpdateField(method.method_key, 'instructions', e.target.value)
                    }
                    rows={3}
                    placeholder="Instructions shown to customers at checkout..."
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none"
                  />
                </div>

                <div className="flex justify-end pt-2 border-t border-[#f5f5f5]">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSave(method.method_key)}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#333] transition-colors cursor-pointer disabled:bg-black/50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? (
                      <HiOutlineArrowPath className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <HiOutlineCheck className="w-3.5 h-3.5" />
                    )}
                    {isSaving ? 'Saving...' : 'Save Settings'}
                  </motion.button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
