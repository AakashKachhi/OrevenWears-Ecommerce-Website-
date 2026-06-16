import { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineChartBarSquare,
  HiOutlineCube,
  HiOutlineTag,
  HiOutlineClipboardDocumentList,
  HiOutlineTicket,
  HiOutlineUsers,
  HiOutlinePhoto,
  HiOutlineChatBubbleLeftRight,
  HiOutlineMagnifyingGlass,
  HiOutlineCreditCard,
  HiOutlineCog6Tooth,
  HiOutlineBell,
  HiOutlineArrowRightOnRectangle,
  HiOutlineUserCircle,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineGlobeAlt,
  HiOutlineChevronRight,
  HiOutlineShoppingBag,
  HiOutlineExclamationCircle,
  HiOutlineCheckCircle,
  HiOutlineInformationCircle,
} from 'react-icons/hi2';
import useAuthStore from '../../store/authStore';
import { getOrders } from '../../services/orderService';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: HiOutlineChartBarSquare, end: true },
  { to: '/admin/products', label: 'Products', icon: HiOutlineCube },
  { to: '/admin/categories', label: 'Categories', icon: HiOutlineTag },
  { to: '/admin/orders', label: 'Orders', icon: HiOutlineClipboardDocumentList },
  { to: '/admin/coupons', label: 'Coupons', icon: HiOutlineTicket },
  { to: '/admin/customers', label: 'Customers', icon: HiOutlineUsers },
  { to: '/admin/media', label: 'Media Library', icon: HiOutlinePhoto },
  { to: '/admin/whatsapp', label: 'WhatsApp', icon: HiOutlineChatBubbleLeftRight },
  { to: '/admin/seo', label: 'SEO Manager', icon: HiOutlineMagnifyingGlass },
  { to: '/admin/payments', label: 'Payment Settings', icon: HiOutlineCreditCard },
  { to: '/admin/settings', label: 'Site Settings', icon: HiOutlineCog6Tooth },
];

// We'll fetch real notifications on mount

function getPageTitle(pathname) {
  const item = navItems.find((n) =>
    n.end ? pathname === n.to : pathname.startsWith(n.to)
  );
  return item?.label || 'Dashboard';
}

function getBreadcrumb(pathname) {
  const parts = pathname.replace('/admin', '').split('/').filter(Boolean);
  if (parts.length === 0) return [{ label: 'Dashboard' }];
  return parts.map((p) => ({
    label: p.charAt(0).toUpperCase() + p.slice(1).replace(/-/g, ' '),
  }));
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);
  const userRef = useRef(null);
  const mainRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Check admin auth
  useEffect(() => {
    const adminAuth = localStorage.getItem('orven-admin-auth');
    if (!adminAuth) {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Close sidebar on route change (mobile) and reset scroll
  useEffect(() => {
    setSidebarOpen(false);
    setUserDropdown(false);
    setNotifOpen(false);
    if (mainRef.current) {
      mainRef.current.scrollTo(0, 0);
    }
  }, [location.pathname]);

  // Fetch real notifications
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const orders = await getOrders();
        if (orders && orders.length > 0) {
          const dismissedIds = JSON.parse(localStorage.getItem('orven-dismissed-notifications') || '[]');
          const readIds = JSON.parse(localStorage.getItem('orven-read-notifications') || '[]');

          const recent = orders
            .slice(0, 5)
            .map((o) => ({
              id: o.id,
              type: 'order',
              title: `New Order: ${o.id}`,
              message: `${o.customer?.fullName || 'Someone'} placed an order of PKR ${o.total.toLocaleString()}.`,
              time: new Date(o.createdAt).toLocaleDateString(),
              read: readIds.includes(o.id),
              icon: HiOutlineShoppingBag,
              iconBg: '#3b82f615',
              iconColor: '#3b82f6',
            }))
            .filter((n) => !dismissedIds.includes(n.id));

          setNotifications(recent);
        }
      } catch (err) {
        // ignore
      }
    };
    fetchNotifs();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setUserDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // When notification panel opens → mark all as read
  const handleToggleNotif = () => {
    if (!notifOpen) {
      // Mark all as read when opening
      const readIds = notifications.map((n) => n.id);
      const existingRead = JSON.parse(localStorage.getItem('orven-read-notifications') || '[]');
      const newRead = Array.from(new Set([...existingRead, ...readIds]));
      localStorage.setItem('orven-read-notifications', JSON.stringify(newRead));

      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
    setNotifOpen((prev) => !prev);
    setUserDropdown(false);
  };

  // Dismiss a single notification
  const dismissNotif = (id, e) => {
    e.stopPropagation();
    const existingDismissed = JSON.parse(localStorage.getItem('orven-dismissed-notifications') || '[]');
    const newDismissed = Array.from(new Set([...existingDismissed, id]));
    localStorage.setItem('orven-dismissed-notifications', JSON.stringify(newDismissed));

    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Clear all notifications
  const clearAll = () => {
    const dismissedIds = notifications.map((n) => n.id);
    const existingDismissed = JSON.parse(localStorage.getItem('orven-dismissed-notifications') || '[]');
    const newDismissed = Array.from(new Set([...existingDismissed, ...dismissedIds]));
    localStorage.setItem('orven-dismissed-notifications', JSON.stringify(newDismissed));

    setNotifications([]);
    setNotifOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('orven-admin-auth');
    toast.success('Logged out successfully');
    navigate('/admin/login');
  };

  const pageTitle = getPageTitle(location.pathname);
  const breadcrumb = getBreadcrumb(location.pathname);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f5f5]">
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-[260px] bg-white border-r border-[#e8e0d5] flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#e8e0d5]">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="text-xl font-heading font-bold text-[#1a1a1a] tracking-wider">
              ORVEN
            </span>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-[#C9A96E] uppercase mt-0.5 bg-[#C9A96E]/10 px-1.5 py-0.5 rounded">
              Admin
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[#999] hover:text-[#1a1a1a] transition-colors"
          >
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 no-scrollbar">
          <ul className="space-y-0.5 px-3">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-medium transition-all duration-200 group relative ${
                      isActive
                        ? 'bg-[#C9A96E]/10 text-[#C9A96E]'
                        : 'text-[#555] hover:text-[#1a1a1a] hover:bg-[#f5f0ea]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.div
                          layoutId="admin-nav-indicator"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#C9A96E] rounded-r-full"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}
                      <item.icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-[#C9A96E]' : 'text-[#888] group-hover:text-[#1a1a1a]'}`} />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="px-6 py-4 border-t border-[#e8e0d5] bg-[#faf8f5]">
          <Link to="/admin/profile" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-full bg-[#C9A96E] flex items-center justify-center text-white text-xs font-bold group-hover:ring-2 group-hover:ring-[#C9A96E]/40 transition-all">
              A
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#1a1a1a] truncate group-hover:text-[#C9A96E] transition-colors">Admin</p>
              <p className="text-[11px] text-[#999] truncate">View Profile</p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col lg:ml-[260px] min-h-screen">
        {/* Top Toolbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#e5e5e5] px-4 lg:px-6 h-[60px] flex items-center justify-between shadow-sm">
          {/* Left */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-[#1a1a1a] hover:text-[#C9A96E] transition-colors"
            >
              <HiOutlineBars3 className="w-6 h-6" />
            </button>

            <div>
              <h1 className="text-lg font-semibold text-[#1a1a1a] leading-tight font-heading">
                {pageTitle}
              </h1>
              <div className="flex items-center gap-1 text-[11px] text-[#999]">
                <span>Admin</span>
                {breadcrumb.map((b, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <HiOutlineChevronRight className="w-3 h-3" />
                    <span className={i === breadcrumb.length - 1 ? 'text-[#1a1a1a]' : ''}>
                      {b.label}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="hidden md:flex items-center bg-[#f5f5f5] rounded-md px-3 py-1.5">
              <HiOutlineMagnifyingGlass className="w-4 h-4 text-[#999] mr-2" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent text-sm text-[#1a1a1a] placeholder:text-[#999] outline-none w-36 lg:w-48"
              />
            </div>

            {/* ── Notifications ─────────────────────────── */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={handleToggleNotif}
                className="relative p-2 text-[#666] hover:text-[#1a1a1a] hover:bg-[#f5f5f5] rounded-md transition-colors"
                title="Notifications"
              >
                <HiOutlineBell className="w-5 h-5" />
                {/* Red dot — only shows when there are unread */}
                <AnimatePresence>
                  {unreadCount > 0 && (
                    <motion.span
                      key="notif-dot"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-[5px] right-[5px] w-2.5 h-2.5 bg-[#EF4444] rounded-full border-2 border-white flex items-center justify-center"
                    />
                  )}
                </AnimatePresence>
              </button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-[340px] bg-white rounded-xl shadow-[0_8px_40px_rgba(0,0,0,0.13)] border border-[#e5e5e5] z-50 overflow-hidden"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#f0f0f0]">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#1a1a1a]">Notifications</h3>
                        {notifications.length > 0 && (
                          <span className="text-[10px] font-bold bg-[#C9A96E] text-white px-1.5 py-0.5 rounded-full">
                            {notifications.length}
                          </span>
                        )}
                      </div>
                      {notifications.length > 0 && (
                        <button
                          onClick={clearAll}
                          className="text-[11px] text-[#C9A96E] hover:text-[#B8944F] font-semibold transition-colors"
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[340px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                          <div className="w-12 h-12 rounded-full bg-[#f5f5f5] flex items-center justify-center mb-3">
                            <HiOutlineBell className="w-6 h-6 text-[#ccc]" />
                          </div>
                          <p className="text-sm font-medium text-[#999]">All caught up!</p>
                          <p className="text-[11px] text-[#bbb] mt-0.5">No new notifications</p>
                        </div>
                      ) : (
                        <ul>
                          {notifications.map((notif, idx) => (
                            <motion.li
                              key={notif.id}
                              layout
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 10, height: 0 }}
                              transition={{ duration: 0.2, delay: idx * 0.04 }}
                              className="flex items-start gap-3 px-4 py-3 hover:bg-[#fafafa] transition-colors border-b border-[#f5f5f5] last:border-0 group"
                            >
                              {/* Icon */}
                              <div
                                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                                style={{ backgroundColor: notif.iconBg }}
                              >
                                <notif.icon className="w-4 h-4" style={{ color: notif.iconColor }} />
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-semibold text-[#1a1a1a] leading-tight">
                                  {notif.title}
                                </p>
                                <p className="text-[11px] text-[#666] mt-0.5 leading-relaxed">
                                  {notif.message}
                                </p>
                                <p className="text-[10px] text-[#C9A96E] font-medium mt-1">
                                  {notif.time}
                                </p>
                              </div>

                              {/* Dismiss button */}
                              <button
                                onClick={(e) => dismissNotif(notif.id, e)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-[#bbb] hover:text-[#ef4444] hover:bg-red-50 rounded transition-all flex-shrink-0"
                                title="Dismiss"
                              >
                                <HiOutlineXMark className="w-3.5 h-3.5" />
                              </button>
                            </motion.li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                      <div className="px-4 py-2.5 border-t border-[#f0f0f0] bg-[#fafafa]">
                        <Link
                          to="/admin/orders"
                          onClick={() => setNotifOpen(false)}
                          className="text-[12px] text-[#C9A96E] hover:text-[#B8944F] font-semibold transition-colors"
                        >
                          View all orders →
                        </Link>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* View Site */}
            <Link
              to="/"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#666] hover:text-[#1a1a1a] hover:bg-[#f5f5f5] rounded-md transition-colors"
            >
              <HiOutlineGlobeAlt className="w-4 h-4" />
              View Site
            </Link>

            {/* User Dropdown */}
            <div className="relative" ref={userRef}>
              <button
                onClick={() => { setUserDropdown(!userDropdown); setNotifOpen(false); }}
                className="flex items-center gap-2 p-1.5 rounded-md hover:bg-[#f5f5f5] transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#C9A96E] flex items-center justify-center text-white text-xs font-bold">
                  A
                </div>
              </button>

              <AnimatePresence>
                {userDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-48 bg-white rounded-md shadow-[0_8px_40px_rgba(0,0,0,0.13)] border border-[#e5e5e5] py-1 z-50"
                  >
                    <div className="px-4 py-2 border-b border-[#e5e5e5]">
                      <p className="text-sm font-medium text-[#1a1a1a]">Admin</p>
                      <p className="text-[11px] text-[#999]">admin@orvenwears.com</p>
                    </div>
                    <Link
                      to="/admin/profile"
                      onClick={() => setUserDropdown(false)}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#666] hover:text-[#1a1a1a] hover:bg-[#f5f5f5] transition-colors"
                    >
                      <HiOutlineUserCircle className="w-4 h-4" />
                      My Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#EF4444] hover:bg-red-50 transition-colors"
                    >
                      <HiOutlineArrowRightOnRectangle className="w-4 h-4" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main ref={mainRef} className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
