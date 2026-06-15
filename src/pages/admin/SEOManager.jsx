import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineDocumentText,
  HiOutlineArrowPath,
  HiOutlineCheck,
} from 'react-icons/hi2';
import { getSiteSettings, saveSiteSettings } from '../../services/settingsService';
import toast from 'react-hot-toast';

export default function SEOManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    metaTitle: '',
    metaDescription: '',
    keywords: '',
    ogImage: '',
    robotsTxt: '',
    googleAnalyticsId: '',
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await getSiteSettings('seo');
        setSettings({
          metaTitle: data.metaTitle || '',
          metaDescription: data.metaDescription || '',
          keywords: data.keywords || '',
          ogImage: data.ogImage || '',
          robotsTxt: data.robotsTxt || 'User-agent: *\nAllow: /',
          googleAnalyticsId: data.googleAnalyticsId || '',
        });
      } catch {
        toast.error('Failed to load SEO settings');
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await saveSiteSettings('seo', settings);
      if (res.success) {
        toast.success('SEO configurations saved');
      } else {
        toast.error('Failed to save settings');
      }
    } catch {
      toast.error('An error occurred while saving');
    } finally {
      setSaving(false);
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
      <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-4">
        <div>
          <h2 className="text-xl font-semibold text-[#1a1a1a] font-heading flex items-center gap-2">
            <HiOutlineMagnifyingGlass className="w-6 h-6 text-[#C9A96E]" />
            SEO & Search Settings
          </h2>
          <p className="text-[13px] text-[#999] mt-0.5">
            Optimize search indexing, schema tags, and web analytics integration.
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A96E] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#D4B978] transition-colors cursor-pointer disabled:bg-[#C9A96E]/50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <HiOutlineArrowPath className="w-4 h-4 animate-spin" />
          ) : (
            <HiOutlineCheck className="w-4 h-4" />
          )}
          {saving ? 'Saving...' : 'Save Settings'}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Main Column: Meta data and indexing */}
        <div className="lg:col-span-2 space-y-6">
          {/* Metadata properties */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-semibold text-[#1a1a1a] border-b border-[#f5f5f5] pb-2">
              Default Metadata
            </h3>

            <div>
              <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                Meta Title Tag
              </label>
              <input
                type="text"
                value={settings.metaTitle}
                onChange={(e) => setSettings({ ...settings, metaTitle: e.target.value })}
                placeholder="e.g. ORVEN WEARS | Premium Clothing Brand"
                maxLength={60}
                className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-[11px] text-[#999]">Recommended: &lt; 60 chars</span>
                <span className="text-[11px] text-[#999]">{settings.metaTitle.length}/60</span>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                Meta Description Tag
              </label>
              <textarea
                value={settings.metaDescription}
                onChange={(e) => setSettings({ ...settings, metaDescription: e.target.value })}
                rows={3}
                placeholder="Brief description of the luxury brand store..."
                maxLength={160}
                className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none"
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-[11px] text-[#999]">Recommended: &lt; 160 chars</span>
                <span className="text-[11px] text-[#999]">{settings.metaDescription.length}/160</span>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                Keywords (comma separated)
              </label>
              <input
                type="text"
                value={settings.keywords}
                onChange={(e) => setSettings({ ...settings, keywords: e.target.value })}
                placeholder="premium clothing, luxury wear, fashion brand"
                className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Robots & indexing customization */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-semibold text-[#1a1a1a] border-b border-[#f5f5f5] pb-2 flex items-center gap-1.5">
              <HiOutlineDocumentText className="w-4.5 h-4.5 text-[#C9A96E]" />
              Robots.txt Content
            </h3>
            
            <div>
              <textarea
                value={settings.robotsTxt}
                onChange={(e) => setSettings({ ...settings, robotsTxt: e.target.value })}
                rows={5}
                placeholder="User-agent: *..."
                className="w-full bg-[#f5f5f5] border border-transparent rounded-md p-4 text-sm font-mono outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none"
              />
              <span className="text-[11px] text-[#999] mt-1 block">
                Manage crawler instructions directly without editing host file systems.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Social OpenGraph / Scripts */}
        <div className="space-y-6">
          {/* Open Graph Image */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-[#1a1a1a]">OpenGraph Media</h3>
            <div>
              <label className="block text-[11px] font-semibold text-[#666] uppercase mb-1">
                og:image URL
              </label>
              <input
                type="text"
                value={settings.ogImage}
                onChange={(e) => setSettings({ ...settings, ogImage: e.target.value })}
                placeholder="https://example.com/logo.jpg"
                className="w-full bg-[#f5f5f5] border border-transparent rounded px-3 py-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
              />
              <span className="text-[10px] text-[#999] mt-1 block">
                Standard banner displayed when the brand URL is shared on social cards.
              </span>
              {settings.ogImage && (
                <div className="mt-3 w-full h-28 border border-[#e5e5e5] rounded overflow-hidden bg-[#fafafa]">
                  <img
                    src={settings.ogImage}
                    alt="OpenGraph preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Web Analytics */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-[#1a1a1a]">Web Tracking</h3>
            <div>
              <label className="block text-[11px] font-semibold text-[#666] uppercase mb-1">
                Google Analytics ID
              </label>
              <input
                type="text"
                value={settings.googleAnalyticsId}
                onChange={(e) => setSettings({ ...settings, googleAnalyticsId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
                className="w-full bg-[#f5f5f5] border border-transparent rounded px-3 py-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
              />
              <span className="text-[10px] text-[#999] mt-1 block">
                Set Measurement ID (GTM or GA4) to start recording traffic.
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
