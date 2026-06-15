import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  HiOutlineChatBubbleLeftRight,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineClock,
  HiOutlineArrowPath,
  HiOutlineCheck,
} from 'react-icons/hi2';
import { getSiteSettings, saveSiteSettings } from '../../services/settingsService';
import toast from 'react-hot-toast';

export default function WhatsAppSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    number: '',
    defaultMessage: '',
    buttonVisible: true,
    position: 'bottom-right',
    departments: [],
    businessHours: {
      enabled: false,
      start: '09:00',
      end: '18:00',
      awayMessage: 'Thank you for reaching out! We are currently closed. Our team will get back to you during business hours.',
    },
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await getSiteSettings('whatsapp');
        setSettings({
          number: data.number || '',
          defaultMessage: data.defaultMessage || '',
          buttonVisible: data.buttonVisible ?? true,
          position: data.position || 'bottom-right',
          departments: data.departments || [],
          businessHours: {
            enabled: data.businessHours?.enabled ?? false,
            start: data.businessHours?.start || '09:00',
            end: data.businessHours?.end || '18:00',
            awayMessage: data.businessHours?.awayMessage || 'Thank you for reaching out! We are currently closed. Our team will get back to you during business hours.',
          },
        });
      } catch (err) {
        toast.error('Failed to load WhatsApp settings');
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await saveSiteSettings('whatsapp', settings);
      if (res.success) {
        toast.success('WhatsApp settings saved successfully');
      } else {
        toast.error('Failed to save settings');
      }
    } catch {
      toast.error('An error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  const addDepartment = () => {
    setSettings((prev) => ({
      ...prev,
      departments: [
        ...prev.departments,
        { id: `dept-${Date.now()}`, name: '', number: '' },
      ],
    }));
  };

  const updateDepartment = (id, field, value) => {
    setSettings((prev) => ({
      ...prev,
      departments: prev.departments.map((dept) =>
        dept.id === id ? { ...dept, [field]: value } : dept
      ),
    }));
  };

  const removeDepartment = (id) => {
    setSettings((prev) => ({
      ...prev,
      departments: prev.departments.filter((dept) => dept.id !== id),
    }));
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
            <HiOutlineChatBubbleLeftRight className="w-6 h-6 text-[#C9A96E]" />
            WhatsApp Settings
          </h2>
          <p className="text-[13px] text-[#999] mt-0.5">
            Configure default settings for client messaging and floating buttons.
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

      {/* Main Settings Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* General WhatsApp configuration */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-semibold text-[#1a1a1a] border-b border-[#f5f5f5] pb-2">
              General Settings
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                  Business WhatsApp Number *
                </label>
                <input
                  type="text"
                  value={settings.number}
                  onChange={(e) => setSettings({ ...settings, number: e.target.value })}
                  placeholder="e.g. 923001234567"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                />
                <span className="text-[11px] text-[#999] mt-1 block">
                  Include country code without + (e.g. 92 for Pakistan).
                </span>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                  Floating Button Position
                </label>
                <select
                  value={settings.position}
                  onChange={(e) => setSettings({ ...settings, position: e.target.value })}
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all cursor-pointer"
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                Default Conversation Message
              </label>
              <textarea
                value={settings.defaultMessage}
                onChange={(e) => setSettings({ ...settings, defaultMessage: e.target.value })}
                rows={3}
                placeholder="Hi! I have a question about ORVEN WEARS."
                className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none"
              />
              <span className="text-[11px] text-[#999] mt-1 block">
                The draft message loaded automatically in user's WhatsApp input.
              </span>
            </div>
          </div>

          {/* Department Routing configuration */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#f5f5f5] pb-2">
              <h3 className="text-sm font-semibold text-[#1a1a1a]">
                Department-Based Routing
              </h3>
              <button
                type="button"
                onClick={addDepartment}
                className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#C9A96E] hover:text-[#D4B978] transition-colors"
              >
                <HiOutlinePlus className="w-3.5 h-3.5" />
                Add Dept
              </button>
            </div>

            <p className="text-[12px] text-[#999]">
              If defined, client details pages can prompt users to connect directly with specific departments.
            </p>

            <div className="space-y-3">
              {settings.departments.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-[#e5e5e5] rounded-lg">
                  <p className="text-xs text-[#999]">No department routing configured. Primary number will be used globally.</p>
                </div>
              ) : (
                settings.departments.map((dept, index) => (
                  <div key={dept.id || `dept-${index}`} className="flex gap-3 items-center bg-[#fcfcfc] border border-[#f0f0f0] rounded-md p-3">
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <input
                          type="text"
                          value={dept.name}
                          onChange={(e) => updateDepartment(dept.id, 'name', e.target.value)}
                          placeholder="Department Name (e.g. Sales)"
                          className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-3 py-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          value={dept.number}
                          onChange={(e) => updateDepartment(dept.id, 'number', e.target.value)}
                          placeholder="WhatsApp Number"
                          className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-3 py-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDepartment(dept.id)}
                      className="p-2 text-[#999] hover:text-[#ef4444] rounded-md hover:bg-red-50 transition-colors"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar / Extra Configurations */}
        <div className="space-y-6">
          {/* Floating Widget Toggle */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-[#1a1a1a]">Button Visibility</h3>
            <div className="flex items-center justify-between p-3 bg-[#fdfdfd] border border-[#f0f0f0] rounded-lg">
              <div>
                <p className="text-[13px] font-medium text-[#1a1a1a]">Floating Widget</p>
                <p className="text-[11px] text-[#999]">Toggle globally</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.buttonVisible}
                  onChange={(e) => setSettings({ ...settings, buttonVisible: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-[#e5e5e5] peer-checked:bg-[#C9A96E] rounded-full transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>
          </div>

          {/* Business Hours Settings */}
          <div className="bg-white rounded-lg border border-[#e5e5e5] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#1a1a1a] flex items-center gap-1.5">
                <HiOutlineClock className="w-4.5 h-4.5 text-[#C9A96E]" />
                Away Hours
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.businessHours.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      businessHours: { ...settings.businessHours, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-8 h-4 bg-[#e5e5e5] peer-checked:bg-[#C9A96E] rounded-full transition-colors after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4" />
              </label>
            </div>

            <p className="text-[11px] text-[#999]">
              Set shop business hours. During away hours, custom messages direct customers automatically.
            </p>

            {settings.businessHours.enabled && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3 pt-2"
              >
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#666] uppercase">Open</label>
                    <input
                      type="time"
                      value={settings.businessHours.start}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessHours: { ...settings.businessHours, start: e.target.value },
                        })
                      }
                      className="w-full bg-[#f5f5f5] border border-transparent rounded px-2.5 py-1.5 text-xs outline-none focus:border-[#C9A96E] focus:bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#666] uppercase">Close</label>
                    <input
                      type="time"
                      value={settings.businessHours.end}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessHours: { ...settings.businessHours, end: e.target.value },
                        })
                      }
                      className="w-full bg-[#f5f5f5] border border-transparent rounded px-2.5 py-1.5 text-xs outline-none focus:border-[#C9A96E] focus:bg-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-[#666] uppercase mb-1">Away Message</label>
                  <textarea
                    value={settings.businessHours.awayMessage}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        businessHours: { ...settings.businessHours, awayMessage: e.target.value },
                      })
                    }
                    rows={4}
                    placeholder="Away message detail..."
                    className="w-full bg-[#f5f5f5] border border-transparent rounded p-2 text-xs outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none leading-relaxed"
                  />
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
