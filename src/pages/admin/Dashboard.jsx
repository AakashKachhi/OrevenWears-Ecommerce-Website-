import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import {
  HiOutlineBanknotes,
  HiOutlineShoppingBag,
  HiOutlineUsers,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
  HiOutlineCube,
  HiOutlineCog6Tooth,
  HiOutlineClipboardDocumentList,
  HiOutlineEye,
} from 'react-icons/hi2';
import { getOrders } from '../../services/orderService';
import { getProducts } from '../../services/productService';

// ── Status Colors ──────────────────────────────────────────────

const statusColors = {
  pending: { bg: 'bg-[#f59e0b]/10', text: 'text-[#f59e0b]' },
  processing: { bg: 'bg-[#8b5cf6]/10', text: 'text-[#8b5cf6]' },
  shipped: { bg: 'bg-[#06b6d4]/10', text: 'text-[#06b6d4]' },
  delivered: { bg: 'bg-[#22c55e]/10', text: 'text-[#22c55e]' },
  cancelled: { bg: 'bg-[#ef4444]/10', text: 'text-[#ef4444]' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getOrders(), getProducts({ limit: 1000 })]).then(([oData, pData]) => {
      setOrders(oData || []);
      setProducts(pData?.data || []);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-slate-300 border-t-[#C9A96E] rounded-full animate-spin" />
      </div>
    );
  }

  // Calculate dynamic stats
  const totalRevenue = orders.filter(o => o.status !== 'cancelled').reduce((acc, o) => acc + o.total, 0);
  const totalCustomers = new Set(
    orders
      .map(o => o.customer?.email || o.customer?.phone)
      .filter(Boolean)
  ).size;

  const stats = [
    {
      label: 'Total Revenue',
      value: `PKR ${totalRevenue.toLocaleString()}`,
      change: 'Active',
      trend: 'up',
      icon: HiOutlineBanknotes,
      color: '#22c55e',
      bg: '#22c55e15',
    },
    {
      label: 'Total Orders',
      value: orders.length.toString(),
      change: 'Active',
      trend: 'up',
      icon: HiOutlineShoppingBag,
      color: '#3b82f6',
      bg: '#3b82f615',
    },
    {
      label: 'Total Customers',
      value: totalCustomers.toString(),
      change: 'Active',
      trend: 'up',
      icon: HiOutlineUsers,
      color: '#8b5cf6',
      bg: '#8b5cf615',
    },
    {
      label: 'Total Products',
      value: products.length.toString(),
      change: 'Active',
      trend: 'up',
      icon: HiOutlineCube,
      color: '#f59e0b',
      bg: '#f59e0b15',
    },
  ];

  // Revenue chart (real dynamic daily revenue for the last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i)); // 6 days ago, 5 days ago, ..., today
    return d;
  });

  const revenueData = last7Days.map(date => {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }); // "Mon", "Tue", etc.
    const dayOrders = orders.filter(o => {
      if (o.status === 'cancelled') return false;
      const orderDate = new Date(o.createdAt);
      return (
        orderDate.getFullYear() === date.getFullYear() &&
        orderDate.getMonth() === date.getMonth() &&
        orderDate.getDate() === date.getDate()
      );
    });
    const revenue = dayOrders.reduce((acc, o) => acc + o.total, 0);
    return { day: dayName, value: revenue };
  });

  const maxRevenue = Math.max(...revenueData.map((d) => d.value), 1);

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const ordersByStatus = [
    { status: 'Pending', count: statusCounts['pending'] || 0, color: '#f59e0b' },
    { status: 'Processing', count: statusCounts['processing'] || 0, color: '#8b5cf6' },
    { status: 'Shipped', count: statusCounts['shipped'] || 0, color: '#06b6d4' },
    { status: 'Delivered', count: statusCounts['delivered'] || 0, color: '#22c55e' },
    { status: 'Cancelled', count: statusCounts['cancelled'] || 0, color: '#ef4444' },
  ];

  const maxOrders = Math.max(...ordersByStatus.map((d) => d.count), 1);

  const recentOrders = orders.slice(0, 5).map(o => ({
    id: o.id,
    customer: o.customer?.fullName || 'Unknown',
    amount: `PKR ${o.total.toLocaleString()}`,
    status: o.status,
    date: new Date(o.createdAt).toLocaleDateString(),
  }));

  // Calculate real top products from orders
  const productSales = {};
  orders.forEach(order => {
    if (order.status === 'cancelled') return;
    if (Array.isArray(order.items)) {
      order.items.forEach(item => {
        const key = item.productId || item.name;
        if (key) {
          productSales[key] = (productSales[key] || 0) + (item.quantity || 1);
        }
      });
    }
  });

  const topProducts = [...products]
    .map(p => ({
      name: p.name,
      sales: productSales[p.id] || productSales[p.name] || 0,
      image: p.images?.[0] || '/images/placeholder.png',
    }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            variants={itemVariants}
            className="bg-white rounded-lg border border-[#e5e5e5] p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#999] font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-[#1a1a1a] mt-1 font-heading">{stat.value}</p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: stat.bg }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3">
              {stat.trend === 'up' ? (
                <HiOutlineArrowTrendingUp className="w-4 h-4 text-[#22c55e]" />
              ) : (
                <HiOutlineArrowTrendingDown className="w-4 h-4 text-[#ef4444]" />
              )}
              <span
                className={`text-xs font-medium ${
                  stat.trend === 'up' ? 'text-[#22c55e]' : 'text-[#ef4444]'
                }`}
              >
                {stat.change}
              </span>
              <span className="text-xs text-[#999]">vs last month</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 bg-white rounded-lg border border-[#e5e5e5] p-5"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-semibold text-[#1a1a1a]">Revenue Overview</h3>
              <p className="text-[12px] text-[#999] mt-0.5">Last 7 days</p>
            </div>
            <span className="text-xs text-[#999] bg-[#f5f5f5] px-2 py-1 rounded-md">Weekly</span>
          </div>

          <div className="flex items-end justify-between gap-2 h-44">
            {revenueData.map((d, i) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-[10px] font-medium text-[#666]">
                  {d.value >= 1000 ? `PKR ${(d.value / 1000).toFixed(1)}k` : `PKR ${d.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                </span>
                <motion.div
                  className="w-full rounded-t-md bg-gradient-to-t from-[#C9A96E] to-[#D4B978]"
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.value / maxRevenue) * 130}px` }}
                  transition={{ delay: 0.3 + i * 0.08, duration: 0.5, ease: 'easeOut' }}
                />
                <span className="text-[11px] text-[#999] font-medium">{d.day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Orders by Status */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-lg border border-[#e5e5e5] p-5"
        >
          <h3 className="text-sm font-semibold text-[#1a1a1a] mb-1">Orders by Status</h3>
          <p className="text-[12px] text-[#999] mb-5">Total: {orders.length} orders</p>

          <div className="space-y-4">
            {ordersByStatus.map((item) => (
              <div key={item.status}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[13px] font-medium text-[#666]">{item.status}</span>
                  <span className="text-[13px] font-semibold text-[#1a1a1a]">{item.count}</span>
                </div>
                <div className="h-2 bg-[#f5f5f5] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.count / maxOrders) * 100}%` }}
                    transition={{ delay: 0.5, duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Orders & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Orders */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 bg-white rounded-lg border border-[#e5e5e5]"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5e5e5]">
            <h3 className="text-sm font-semibold text-[#1a1a1a]">Recent Orders</h3>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-[#1a1a1a] bg-[#C9A96E] hover:bg-[#B8944F] hover:text-white px-3 py-1.5 rounded-md transition-colors"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#fafafa]">
                  <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-2.5">
                    Order ID
                  </th>
                  <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-2.5">
                    Customer
                  </th>
                  <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-2.5">
                    Amount
                  </th>
                  <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-2.5">
                    Status
                  </th>
                  <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-2.5">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-t border-[#f0f0f0] hover:bg-[#fafafa] transition-colors">
                    <td className="px-5 py-3 text-[13px] font-mono font-medium text-[#1a1a1a]">
                      {order.id}
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#666]">{order.customer}</td>
                    <td className="px-5 py-3 text-[13px] font-semibold text-[#1a1a1a]">{order.amount}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-sm ${
                          statusColors[order.status]?.bg
                        } ${statusColors[order.status]?.text}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#999]">{order.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Top Products */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-lg border border-[#e5e5e5]"
        >
          <div className="px-5 py-4 border-b border-[#e5e5e5]">
            <h3 className="text-sm font-semibold text-[#1a1a1a]">Top Products</h3>
            <p className="text-[12px] text-[#999] mt-0.5">By sales volume</p>
          </div>

          <div className="p-4 space-y-3">
            {topProducts.map((product, i) => (
              <div
                key={product.name}
                className="flex items-center gap-3 p-2 rounded-md hover:bg-[#fafafa] transition-colors"
              >
                <span className="text-[11px] font-bold text-[#999] w-5">{i + 1}</span>
                <div className="w-10 h-10 rounded-md bg-[#f5f5f5] overflow-hidden flex-shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[#1a1a1a] truncate">{product.name}</p>
                  <p className="text-[11px] text-[#999]">{product.sales} sales</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        variants={itemVariants}
        className="bg-white rounded-lg border border-[#e5e5e5] p-5"
      >
        <h3 className="text-sm font-semibold text-[#1a1a1a] mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A96E] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#D4B978] transition-colors"
          >
            <HiOutlineCube className="w-4 h-4" />
            Add Product
          </Link>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#333] transition-colors"
          >
            <HiOutlineClipboardDocumentList className="w-4 h-4" />
            View Orders
          </Link>
          <Link
            to="/admin/settings"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#e5e5e5] text-[#1a1a1a] text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#f5f5f5] transition-colors"
          >
            <HiOutlineCog6Tooth className="w-4 h-4" />
            Site Settings
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
