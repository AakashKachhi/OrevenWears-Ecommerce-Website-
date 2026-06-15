import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineUsers,
  HiOutlineMagnifyingGlass,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineMapPin,
  HiOutlineShoppingBag,
  HiOutlineBanknotes,
  HiOutlineEye,
  HiOutlineXMark,
  HiOutlineArrowTrendingUp,
  HiOutlineStar,
  HiOutlineCalendarDays,
} from 'react-icons/hi2';
import { getOrders } from '../../services/orderService';

// Status badges
const statusBadge = {
  vip: { label: 'VIP', bg: 'bg-[#C9A96E]/10', text: 'text-[#C9A96E]', dot: 'bg-[#C9A96E]' },
  active: { label: 'Active', bg: 'bg-[#22c55e]/10', text: 'text-[#22c55e]', dot: 'bg-[#22c55e]' },
  new: { label: 'New', bg: 'bg-[#3b82f6]/10', text: 'text-[#3b82f6]', dot: 'bg-[#3b82f6]' },
  inactive: { label: 'Inactive', bg: 'bg-[#999]/10', text: 'text-[#999]', dot: 'bg-[#999]' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};
const rowVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

function CustomerDetailModal({ customer, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#999] hover:text-[#1a1a1a] transition-colors cursor-pointer"
        >
          <HiOutlineXMark className="w-5 h-5" />
        </button>

        {/* Avatar + Name */}
        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
            style={{ backgroundColor: customer.avatarColor }}
          >
            {customer.avatarInitial}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#1a1a1a] font-heading">{customer.name}</h2>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-1 ${statusBadge[customer.status]?.bg} ${statusBadge[customer.status]?.text}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusBadge[customer.status]?.dot}`} />
              {statusBadge[customer.status]?.label}
            </span>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-sm text-[#666]">
            <HiOutlineEnvelope className="w-4 h-4 text-[#C9A96E] flex-shrink-0" />
            <span>{customer.email}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#666]">
            <HiOutlinePhone className="w-4 h-4 text-[#C9A96E] flex-shrink-0" />
            <span>{customer.phone}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#666]">
            <HiOutlineMapPin className="w-4 h-4 text-[#C9A96E] flex-shrink-0" />
            <span>{customer.city}, {customer.country}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#666]">
            <HiOutlineCalendarDays className="w-4 h-4 text-[#C9A96E] flex-shrink-0" />
            <span>Joined {new Date(customer.joinDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 bg-[#f9f9f9] rounded-lg p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-[#1a1a1a] font-heading">{customer.totalOrders}</p>
            <p className="text-[11px] text-[#999] mt-0.5">Orders</p>
          </div>
          <div className="text-center border-x border-[#e5e5e5]">
            <p className="text-2xl font-bold text-[#C9A96E] font-heading">₨{customer.totalSpent.toLocaleString()}</p>
            <p className="text-[11px] text-[#999] mt-0.5">Total Spent</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-[#1a1a1a] font-heading">
              ₨{(customer.totalSpent / Math.max(customer.totalOrders, 1)).toFixed(0)}
            </p>
            <p className="text-[11px] text-[#999] mt-0.5">Avg. Order</p>
          </div>
        </div>

        <p className="text-[11px] text-[#bbb] text-center mt-4">
          Last order: {new Date(customer.lastOrder).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
        </p>
      </motion.div>
    </motion.div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  import('react').then((React) => {
    React.useEffect(() => {
      getOrders().then((orders) => {
        if (!orders) {
          setIsLoading(false);
          return;
        }

        const cmap = {};
        orders.forEach(o => {
          if (!o.customer) return;
          const key = o.customer.email || o.customer.phone;
          if (!key) return;

          if (!cmap[key]) {
            cmap[key] = {
              id: key,
              name: o.customer.fullName || 'Unknown',
              email: o.customer.email || '',
              phone: o.customer.phone || '',
              city: o.customer.city || '',
              country: o.customer.country || '',
              totalOrders: 0,
              totalSpent: 0,
              lastOrder: o.createdAt,
              joinDate: o.createdAt,
              status: 'active',
              avatarInitial: (o.customer.fullName || 'U')[0].toUpperCase(),
              avatarColor: ['#C9A96E', '#8b5cf6', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444'][Math.floor(Math.random() * 6)],
            };
          }

          cmap[key].totalOrders += 1;
          if (o.status !== 'cancelled') {
            cmap[key].totalSpent += o.total;
          }

          if (new Date(o.createdAt) > new Date(cmap[key].lastOrder)) {
            cmap[key].lastOrder = o.createdAt;
          }
          if (new Date(o.createdAt) < new Date(cmap[key].joinDate)) {
            cmap[key].joinDate = o.createdAt;
          }
        });

        // Determine status
        const list = Object.values(cmap).map(c => {
          let st = 'active';
          if (c.totalSpent > 1000) st = 'vip';
          else if (c.totalOrders === 1 && new Date().getTime() - new Date(c.joinDate).getTime() < 30 * 86400000) st = 'new';
          else if (new Date().getTime() - new Date(c.lastOrder).getTime() > 180 * 86400000) st = 'inactive';
          return { ...c, status: st };
        });

        setCustomers(list);
        setIsLoading(false);
      });
    }, []);
  });

  /* ── Stats ── */
  const totalCustomers = customers.length;
  const vipCustomers = customers.filter((c) => c.status === 'vip').length;
  const totalRevenue = customers.reduce((s, c) => s + c.totalSpent, 0);
  const avgOrderValue = totalCustomers ? customers.reduce((s, c) => s + c.totalSpent / Math.max(c.totalOrders, 1), 0) / totalCustomers : 0;

  /* ── Filtered list ── */
  const filtered = useMemo(() => {
    let list = customers;
    if (statusFilter !== 'all') list = list.filter((c) => c.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q)
      );
    }
    return list;
  }, [search, statusFilter, customers]);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* ── Stats Cards ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Customers', value: totalCustomers, icon: HiOutlineUsers, color: '#3b82f6', bg: '#3b82f615' },
          { label: 'VIP Customers', value: vipCustomers, icon: HiOutlineStar, color: '#C9A96E', bg: '#C9A96E15' },
          { label: 'Total Revenue', value: `₨${totalRevenue.toLocaleString()}`, icon: HiOutlineBanknotes, color: '#22c55e', bg: '#22c55e15' },
          { label: 'Avg. Order Value', value: `₨${avgOrderValue.toFixed(0)}`, icon: HiOutlineArrowTrendingUp, color: '#8b5cf6', bg: '#8b5cf615' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            variants={rowVariants}
            className="bg-white rounded-lg border border-[#e5e5e5] p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-[12px] text-[#999]">{stat.label}</p>
              <div className="p-2 rounded-lg" style={{ backgroundColor: stat.bg }}>
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
            </div>
            <p className="text-2xl font-bold text-[#1a1a1a] font-heading">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* ── Filters + Table ───────────────────────────────────── */}
      <motion.div
        variants={rowVariants}
        className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden"
      >
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-5 py-4 border-b border-[#e5e5e5]">
          {/* Search */}
          <div className="relative flex-1 w-full sm:max-w-xs">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999]" />
            <input
              type="text"
              placeholder="Search customers…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#f5f5f5] border border-transparent rounded-md text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            {['all', 'vip', 'active', 'new', 'inactive'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 text-[12px] font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  statusFilter === s
                    ? 'bg-[#1a1a1a] text-white'
                    : 'bg-[#f5f5f5] text-[#666] hover:bg-[#e5e5e5]'
                }`}
              >
                {s === 'all' ? 'All' : statusBadge[s]?.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[200px]">
              <div className="w-8 h-8 border-2 border-slate-300 border-t-[#C9A96E] rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-[#999]">
              <HiOutlineUsers className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No customers found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-[#fafafa] border-b border-[#e5e5e5]">
                  {['Customer', 'Contact', 'Location', 'Orders', 'Total Spent', 'Status', ''].map((h) => (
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
                <AnimatePresence>
                  {filtered.map((customer) => (
                    <motion.tr
                      key={customer.id}
                      variants={rowVariants}
                      layout
                      className="border-b border-[#f0f0f0] hover:bg-[#fafafa] transition-colors"
                    >
                      {/* Customer */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                            style={{ backgroundColor: customer.avatarColor }}
                          >
                            {customer.avatarInitial}
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-[#1a1a1a]">{customer.name}</p>
                            <p className="text-[11px] text-[#999] font-mono">{customer.id}</p>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 text-[12px] text-[#666]">
                          <HiOutlineEnvelope className="w-3.5 h-3.5 text-[#999]" />
                          {customer.email}
                        </div>
                        <div className="flex items-center gap-1.5 text-[12px] text-[#999] mt-0.5">
                          <HiOutlinePhone className="w-3.5 h-3.5" />
                          {customer.phone}
                        </div>
                      </td>

                      {/* Location */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 text-[13px] text-[#666]">
                          <HiOutlineMapPin className="w-3.5 h-3.5 text-[#999]" />
                          {customer.city}, {customer.country}
                        </div>
                      </td>

                      {/* Orders */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1a1a1a]">
                          <HiOutlineShoppingBag className="w-3.5 h-3.5 text-[#999]" />
                          {customer.totalOrders}
                        </div>
                      </td>

                      {/* Spent */}
                      <td className="px-5 py-3.5">
                        <span className="text-[13px] font-bold text-[#C9A96E]">
                          ₨{customer.totalSpent.toLocaleString()}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full ${statusBadge[customer.status]?.bg} ${statusBadge[customer.status]?.text}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusBadge[customer.status]?.dot}`} />
                          {statusBadge[customer.status]?.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => setSelectedCustomer(customer)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-[#666] bg-[#f5f5f5] hover:bg-[#e5e5e5] rounded-md transition-colors cursor-pointer"
                        >
                          <HiOutlineEye className="w-3.5 h-3.5" />
                          View
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#f0f0f0] flex items-center justify-between">
          <p className="text-[12px] text-[#999]">
            Showing {filtered.length} of {customers.length} customers
          </p>
        </div>
      </motion.div>

      {/* ── Customer Detail Modal ──────────────────────────────── */}
      <AnimatePresence>
        {selectedCustomer && (
          <CustomerDetailModal
            customer={selectedCustomer}
            onClose={() => setSelectedCustomer(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
