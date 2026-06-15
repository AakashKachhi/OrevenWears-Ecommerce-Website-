import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineTicket,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getCoupons, createCoupon, updateCoupon, deleteCoupon, toggleCouponActive } from '../../services/couponService';

const emptyCoupon = {
  id: '',
  code: '',
  discountType: 'percentage',
  discountValue: '',
  minOrder: '',
  description: '',
  startDate: '',
  endDate: '',
  maxUsage: '',
  usedCount: 0,
  active: true,
};

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ ...emptyCoupon });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    setIsLoading(true);
    const data = await getCoupons();
    // Map the database snake_case fields to camelCase for the UI
    const mapped = data.map(c => ({
      id: c.id,
      code: c.code,
      discountType: c.discount_type,
      discountValue: c.discount_value,
      minOrder: c.min_order,
      description: c.description || '',
      startDate: c.start_date ? c.start_date.split('T')[0] : '',
      endDate: c.end_date ? c.end_date.split('T')[0] : '',
      maxUsage: c.max_uses || '',
      usedCount: c.used_count || 0,
      active: c.is_active,
    }));
    setCoupons(mapped);
    setIsLoading(false);
  };

  const openAdd = () => {
    setEditing(null);
    setFormData({ ...emptyCoupon });
    setShowModal(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon);
    setFormData({ ...coupon });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this coupon?')) {
      try {
        await deleteCoupon(id);
        setCoupons((prev) => prev.filter((c) => c.id !== id));
        toast.success('Coupon deleted');
      } catch (err) {
        toast.error('Failed to delete coupon');
      }
    }
  };

  const handleSave = async () => {
    if (!formData.code || !formData.discountValue) {
      toast.error('Code and discount value are required');
      return;
    }
    
    setIsSaving(true);
    try {
      if (editing) {
        await updateCoupon(editing.id, formData);
        toast.success('Coupon updated');
      } else {
        await createCoupon(formData);
        toast.success('Coupon created');
      }
      await fetchCoupons();
      setShowModal(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to save coupon.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleActive = async (id, currentStatus) => {
    try {
      await toggleCouponActive(id, currentStatus);
      setCoupons((prev) =>
        prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
      );
    } catch (err) {
      toast.error('Failed to toggle status');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#1a1a1a]">Coupons</h2>
          <p className="text-[13px] text-[#999]">{coupons.length} coupons</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A96E] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#D4B978] transition-colors cursor-pointer"
        >
          <HiOutlinePlus className="w-4 h-4" />
          Add Coupon
        </motion.button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#fafafa] border-b border-[#e5e5e5]">
                {['Code', 'Type', 'Value', 'Min Order', 'Usage', 'Status', 'Actions'].map((h) => (
                  <th
                    key={h}
                    className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr
                  key={coupon.id}
                  className="border-t border-[#f0f0f0] hover:bg-[#fafafa] transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <HiOutlineTicket className="w-4 h-4 text-[#C9A96E]" />
                      <span className="text-[13px] font-mono font-bold text-[#1a1a1a]">
                        {coupon.code}
                      </span>
                    </div>
                    {coupon.description && (
                      <p className="text-[11px] text-[#999] mt-0.5 ml-6">{coupon.description}</p>
                    )}
                  </td>
                  <td className="px-5 py-3 text-[13px] text-[#666] capitalize">
                    {coupon.discountType}
                  </td>
                  <td className="px-5 py-3 text-[13px] font-semibold text-[#1a1a1a]">
                    {coupon.discountType === 'percentage'
                      ? `${coupon.discountValue}%`
                      : `₨${coupon.discountValue}`}
                  </td>
                  <td className="px-5 py-3 text-[13px] text-[#666]">
                    ₨{coupon.minOrder}
                  </td>
                  <td className="px-5 py-3">
                    <div className="text-[13px] text-[#666]">
                      {coupon.usedCount} / {coupon.maxUsage}
                    </div>
                    <div className="h-1.5 bg-[#f5f5f5] rounded-full overflow-hidden mt-1 w-20">
                      <div
                        className="h-full bg-[#C9A96E] rounded-full"
                        style={{ width: `${(coupon.usedCount / coupon.maxUsage) * 100}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => toggleActive(coupon.id, coupon.active)}
                      className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-sm cursor-pointer transition-colors ${
                        coupon.active
                          ? 'bg-[#22c55e]/10 text-[#22c55e]'
                          : 'bg-[#ef4444]/10 text-[#ef4444]'
                      }`}
                    >
                      {coupon.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(coupon)}
                        className="p-2 text-[#666] hover:text-[#C9A96E] hover:bg-[#C9A96E]/5 rounded-md transition-colors"
                      >
                        <HiOutlinePencilSquare className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(coupon.id)}
                        className="p-2 text-[#666] hover:text-[#ef4444] hover:bg-[#ef4444]/5 rounded-md transition-colors"
                      >
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50"
              onClick={() => setShowModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="relative w-full max-w-lg bg-white rounded-lg shadow-strong z-10"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
                <h2 className="text-lg font-semibold text-[#1a1a1a] font-heading">
                  {editing ? 'Edit Coupon' : 'Add Coupon'}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-1 text-[#999] hover:text-[#1a1a1a]">
                  <HiOutlineXMark className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Code *</label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      placeholder="SAVE20"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm font-mono uppercase outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Type</label>
                    <select
                      value={formData.discountType}
                      onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all cursor-pointer"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₨)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Value *
                    </label>
                    <input
                      type="number"
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                      placeholder="0"
                      min="0"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Min Order (₨)
                    </label>
                    <input
                      type="number"
                      value={formData.minOrder}
                      onChange={(e) => setFormData({ ...formData, minOrder: e.target.value })}
                      placeholder="0"
                      min="0"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Short description..."
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Start Date</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">End Date</label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Max Usage</label>
                    <input
                      type="number"
                      value={formData.maxUsage}
                      onChange={(e) => setFormData({ ...formData, maxUsage: e.target.value })}
                      placeholder="100"
                      min="1"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  <div className="flex items-end">
                    <div className="flex items-center justify-between w-full p-3 bg-[#fafafa] rounded-lg border border-[#e5e5e5]">
                      <span className="text-[13px] font-medium text-[#1a1a1a]">Active</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.active}
                          onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-10 h-5 bg-[#e5e5e5] peer-checked:bg-[#C9A96E] rounded-full transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#e5e5e5] bg-white">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1a1a1a] bg-[#e0e0e0] hover:bg-[#C9A96E] hover:text-white border border-[#d5d5d5] rounded-md transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#333] transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : editing ? 'Update' : 'Create'}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
