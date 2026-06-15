import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  HiOutlineCog6Tooth,
  HiOutlineTruck,
  HiOutlineShare,
  HiOutlineArrowPath,
  HiOutlineCheck,
} from 'react-icons/hi2';
import { getSiteSettings, saveSiteSettings } from '../../services/settingsService';
import toast from 'react-hot-toast';

export default function SiteSettings() {
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState(null);

  // Separate states for separate concern configuration groups
  const [general, setGeneral] = useState({
    siteName: '',
    siteUrl: '',
    tagline: '',
    phone: '',
    email: '',
    address: '',
  });

  const [shipping, setShipping] = useState({
    freeShippingThreshold: '',
    standardRate: '',
    expressRate: '',
    estimatedDays: '',
  });

  const [social, setSocial] = useState({
    instagram: '',
    facebook: '',
    twitter: '',
    tiktok: '',
  });

  useEffect(() => {
    async function loadAllSettings() {
      try {
        const [genData, shipData, socData] = await Promise.all([
          getSiteSettings('general'),
          getSiteSettings('shipping'),
          getSiteSettings('social'),
        ]);

        setGeneral({
          siteName: genData.siteName || '',
          siteUrl: genData.siteUrl || '',
          tagline: genData.tagline || '',
          phone: genData.phone || '',
          email: genData.email || '',
          address: genData.address || '',
        });

        setShipping({
          freeShippingThreshold: shipData.freeShippingThreshold ?? 100,
          standardRate: shipData.standardRate ?? 0,
          expressRate: shipData.expressRate ?? 12,
          estimatedDays: shipData.estimatedDays || '5-7 business days',
        });

        setSocial({
          instagram: socData.instagram || '',
          facebook: socData.facebook || '',
          twitter: socData.twitter || '',
          tiktok: socData.tiktok || '',
        });
      } catch {
        toast.error('Failed to load site settings');
      } finally {
        setLoading(false);
      }
    }
    loadAllSettings();
  }, []);

  const handleSaveSection = async (sectionKey, data) => {
    setSavingSection(sectionKey);
    try {
      const res = await saveSiteSettings(sectionKey, data);
      if (res.success) {
        toast.success(`${sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)} settings saved`);
      } else {
        toast.error('Failed to save settings');
      }
    } catch {
      toast.error('An error occurred during saving');
    } finally {
      setSavingSection(null);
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
          <HiOutlineCog6Tooth className="w-6 h-6 text-[#C9A96E]" />
          Global Site Settings
        </h2>
        <p className="text-[13px] text-[#999] mt-0.5">
          Configure global site profiles, shipping guidelines, and social channel linkages.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Settings Sections */}
        <div className="md:col-span-2 space-y-6">
          {/* General Branding Section */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-[#e5e5e5] bg-[#fafafa]">
              <h3 className="text-sm font-semibold text-[#1a1a1a]">Branding & General Profile</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Site Name</label>
                <input
                  type="text"
                  value={general.siteName}
                  onChange={(e) => setGeneral({ ...general, siteName: e.target.value })}
                  placeholder="e.g. ORVEN WEARS"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-medium"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Tagline / Mission</label>
                <input
                  type="text"
                  value={general.tagline}
                  onChange={(e) => setGeneral({ ...general, tagline: e.target.value })}
                  placeholder="e.g. Premium Fashion & Lifestyle Clothing"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Website Root URL</label>
                <input
                  type="url"
                  value={general.siteUrl}
                  onChange={(e) => setGeneral({ ...general, siteUrl: e.target.value })}
                  placeholder="https://orvenwears.com"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Phone Number</label>
                <input
                  type="text"
                  value={general.phone}
                  onChange={(e) => setGeneral({ ...general, phone: e.target.value })}
                  placeholder="e.g. +92 300 123 4567"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-medium"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={general.email}
                  onChange={(e) => setGeneral({ ...general, email: e.target.value })}
                  placeholder="hello@orvenwears.com"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Physical Address</label>
                <input
                  type="text"
                  value={general.address}
                  onChange={(e) => setGeneral({ ...general, address: e.target.value })}
                  placeholder="Lahore, Pakistan"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                />
              </div>

              <div className="flex justify-end pt-2 border-t border-[#f5f5f5]">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSaveSection('general', general)}
                  disabled={savingSection === 'general'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#333] transition-colors cursor-pointer disabled:bg-black/50 disabled:cursor-not-allowed"
                >
                  {savingSection === 'general' ? (
                    <HiOutlineArrowPath className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <HiOutlineCheck className="w-3.5 h-3.5" />
                  )}
                  {savingSection === 'general' ? 'Saving...' : 'Save General'}
                </motion.button>
              </div>
            </div>
          </div>

          {/* Shipping & Delivery Section */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-[#e5e5e5] bg-[#fafafa] flex items-center gap-2">
              <HiOutlineTruck className="w-4.5 h-4.5 text-[#C9A96E]" />
              <h3 className="text-sm font-semibold text-[#1a1a1a]">Shipping Rules & Delivery</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Standard Rate ($)</label>
                  <input
                    type="number"
                    value={shipping.standardRate}
                    onChange={(e) => setShipping({ ...shipping, standardRate: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                    min="0"
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Free Shipping Threshold ($)</label>
                  <input
                    type="number"
                    value={shipping.freeShippingThreshold}
                    onChange={(e) => setShipping({ ...shipping, freeShippingThreshold: parseFloat(e.target.value) || 0 })}
                    placeholder="100"
                    min="0"
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Estimated Duration</label>
                  <input
                    type="text"
                    value={shipping.estimatedDays}
                    onChange={(e) => setShipping({ ...shipping, estimatedDays: e.target.value })}
                    placeholder="e.g. 5-7 business days"
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-[#f5f5f5]">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSaveSection('shipping', shipping)}
                  disabled={savingSection === 'shipping'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#333] transition-colors cursor-pointer disabled:bg-black/50 disabled:cursor-not-allowed"
                >
                  {savingSection === 'shipping' ? (
                    <HiOutlineArrowPath className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <HiOutlineCheck className="w-3.5 h-3.5" />
                  )}
                  {savingSection === 'shipping' ? 'Saving...' : 'Save Shipping'}
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Column: Social configurations */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-[#e5e5e5] bg-[#fafafa] flex items-center gap-2">
              <HiOutlineShare className="w-4.5 h-4.5 text-[#C9A96E]" />
              <h3 className="text-sm font-semibold text-[#1a1a1a]">Social Media Profiles</h3>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-[#666] uppercase mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={social.instagram}
                  onChange={(e) => setSocial({ ...social, instagram: e.target.value })}
                  placeholder="https://instagram.com/brand"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded px-3 py-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#666] uppercase mb-1">Facebook URL</label>
                <input
                  type="url"
                  value={social.facebook}
                  onChange={(e) => setSocial({ ...social, facebook: e.target.value })}
                  placeholder="https://facebook.com/brand"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded px-3 py-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#666] uppercase mb-1">Twitter / X URL</label>
                <input
                  type="url"
                  value={social.twitter}
                  onChange={(e) => setSocial({ ...social, twitter: e.target.value })}
                  placeholder="https://x.com/brand"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded px-3 py-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#666] uppercase mb-1">TikTok URL</label>
                <input
                  type="url"
                  value={social.tiktok}
                  onChange={(e) => setSocial({ ...social, tiktok: e.target.value })}
                  placeholder="https://tiktok.com/@brand"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded px-3 py-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                />
              </div>

              <div className="flex justify-end pt-2 border-t border-[#f5f5f5]">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSaveSection('social', social)}
                  disabled={savingSection === 'social'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#333] transition-colors cursor-pointer disabled:bg-black/50 disabled:cursor-not-allowed"
                >
                  {savingSection === 'social' ? (
                    <HiOutlineArrowPath className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <HiOutlineCheck className="w-3.5 h-3.5" />
                  )}
                  {savingSection === 'social' ? 'Saving...' : 'Save Links'}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
