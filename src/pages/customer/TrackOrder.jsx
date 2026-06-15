import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineTruck,
  HiOutlineCube,
  HiOutlineArchiveBox,
  HiOutlineBanknotes,
  HiOutlineShieldCheck,
  HiOutlineClipboardDocumentCheck,
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath,
} from 'react-icons/hi2';
import { IoLogoWhatsapp } from 'react-icons/io5';
import toast from 'react-hot-toast';

import { getOrderByTrackingId } from '../../services/orderService';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { getSiteSettings } from '../../services/settingsService';

/* ───────── Framer Motion ───────── */
const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.5 } },
};

/* ───────── Status timeline config ───────── */
const TIMELINE_STATUSES = [
  {
    key: 'pending',
    label: 'Order Placed',
    description: 'Your order has been received',
    icon: <HiOutlineClipboardDocumentCheck className="w-5 h-5" />,
  },
  {
    key: 'awaiting_verification',
    label: 'Awaiting Verification',
    description: 'Payment is being verified',
    icon: <HiOutlineClock className="w-5 h-5" />,
  },
  {
    key: 'confirmed',
    label: 'Payment Verified',
    description: 'Payment confirmed successfully',
    icon: <HiOutlineBanknotes className="w-5 h-5" />,
  },
  {
    key: 'processing',
    label: 'Processing',
    description: 'Your order is being prepared',
    icon: <HiOutlineArchiveBox className="w-5 h-5" />,
  },
  {
    key: 'packed',
    label: 'Packed',
    description: 'Order has been packed',
    icon: <HiOutlineCube className="w-5 h-5" />,
  },
  {
    key: 'shipped',
    label: 'Shipped',
    description: 'Order is on its way',
    icon: <HiOutlineTruck className="w-5 h-5" />,
  },
  {
    key: 'out_for_delivery',
    label: 'Out For Delivery',
    description: 'Your order is out for delivery',
    icon: <HiOutlineTruck className="w-5 h-5" />,
  },
  {
    key: 'delivered',
    label: 'Delivered',
    description: 'Order has been delivered',
    icon: <HiOutlineCheckCircle className="w-5 h-5" />,
  },
];

/* ═══════════════════════════════════════════
   TRACK ORDER PAGE
   ═══════════════════════════════════════════ */
export default function TrackOrder() {
  const [trackingId, setTrackingId] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('923001234567');

  useEffect(() => {
    async function loadWhatsapp() {
      try {
        const data = await getSiteSettings('whatsapp');
        if (data && data.number) {
          setWhatsappNumber(data.number);
        }
      } catch (err) {
        console.error('Error loading WhatsApp settings for order tracking:', err);
      }
    }
    loadWhatsapp();
  }, []);

  /* ── Search ── */
  const handleSearch = async (e) => {
    e?.preventDefault();

    if (!trackingId.trim()) {
      toast.error('Please enter your Order ID');
      return;
    }
    if (!phone.trim()) {
      toast.error('Please enter your phone number');
      return;
    }

    setLoading(true);
    setError('');
    setOrder(null);
    setHasSearched(true);

    try {
      const result = await getOrderByTrackingId(trackingId.trim(), phone.trim());
      if (result) {
        setOrder(result);
      } else {
        setError('Order not found. Please check your Order ID and phone number.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Status helpers ── */
  const getCurrentStatusIndex = () => {
    if (!order) return -1;
    const idx = TIMELINE_STATUSES.findIndex((s) => s.key === order.status);
    return idx === -1 ? 0 : idx;
  };

  const getStatusTimestamp = (statusKey) => {
    if (!order?.statusHistory) return null;
    const entry = order.statusHistory.find((h) => h.status === statusKey);
    return entry?.timestamp || null;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const currentIndex = getCurrentStatusIndex();

  /* ── WhatsApp ── */
  const getWhatsAppUrl = () => {
    const msg = `Hi! I'd like to inquire about my order *${order?.trackingId || trackingId}*. Can you help me with the status?`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate">
      <Helmet>
        <title>Track Order | ORVEN WEARS</title>
        <meta name="description" content="Track your ORVEN WEARS order status in real-time." />
      </Helmet>

      {/* ═══ HERO ═══ */}
      <section className="bg-secondary py-16 md:py-20">
        <div className="container-luxury text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-heading text-3xl md:text-5xl font-semibold text-white mb-3">
              Track Your Order
            </h1>
            <p className="text-white/60 text-base md:text-lg max-w-md mx-auto">
              Enter your Order ID and phone number to check your delivery status
            </p>
          </motion.div>
        </div>
      </section>

      {/* ═══ SEARCH FORM ═══ */}
      <section className="container-luxury -mt-8 relative z-10">
        <motion.form
          onSubmit={handleSearch}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-sm shadow-medium p-6 md:p-8 max-w-2xl mx-auto"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <Input
              label="Order ID"
              placeholder="e.g. ORV-A3K9F2"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
              icon={<HiOutlineMagnifyingGlass className="w-4 h-4" />}
              required
            />
            <Input
              label="Phone Number"
              placeholder="03XX-XXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            className="gap-2"
          >
            <HiOutlineMagnifyingGlass className="w-4 h-4" />
            Track Order
          </Button>
        </motion.form>
      </section>

      {/* ═══ RESULTS ═══ */}
      <section className="container-luxury py-12 md:py-16">
        <AnimatePresence mode="wait">
          {/* Error */}
          {error && hasSearched && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto text-center py-12"
            >
              <div className="w-20 h-20 mx-auto mb-6 bg-error/10 rounded-full flex items-center justify-center">
                <HiOutlineExclamationTriangle className="w-10 h-10 text-error" />
              </div>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                Order Not Found
              </h2>
              <p className="text-text-secondary mb-6 max-w-md mx-auto">{error}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setError('');
                    setHasSearched(false);
                    setTrackingId('');
                    setPhone('');
                  }}
                  className="gap-2"
                >
                  <HiOutlineArrowPath className="w-4 h-4" /> Try Again
                </Button>
                <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="md" className="!text-[#25D366] gap-2" fullWidth>
                    <IoLogoWhatsapp className="w-5 h-5" /> Chat on WhatsApp
                  </Button>
                </a>
              </div>
            </motion.div>
          )}

          {/* Order found */}
          {order && (
            <motion.div
              key="order"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto"
            >
              {/* ── Order Info Header ── */}
              <div className="bg-surface-dark rounded-sm p-6 md:p-8 mb-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Order ID</p>
                    <p className="font-heading text-2xl font-bold text-accent">{order.trackingId}</p>
                  </div>
                  <div className="text-right md:text-left">
                    <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Order Date</p>
                    <p className="text-sm font-medium text-primary">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right md:text-left">
                    <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Total</p>
                    <p className="text-lg font-bold text-primary">Rs. {order.total?.toLocaleString()}</p>
                  </div>
                  <div>
                    <span
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider"
                      style={{
                        backgroundColor:
                          order.status === 'delivered'
                            ? '#dcfce7'
                            : order.status === 'cancelled'
                            ? '#fee2e2'
                            : '#fef3c7',
                        color:
                          order.status === 'delivered'
                            ? '#16a34a'
                            : order.status === 'cancelled'
                            ? '#dc2626'
                            : '#d97706',
                      }}
                    >
                      {order.status === 'delivered' && <HiOutlineCheckCircle className="w-3.5 h-3.5" />}
                      {order.status === 'cancelled' ? 'Cancelled' :
                       TIMELINE_STATUSES.find((s) => s.key === order.status)?.label || order.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Visual Timeline ── */}
              {order.status !== 'cancelled' && (
                <div className="mb-10">
                  <h2 className="font-heading text-xl font-semibold text-primary mb-8">
                    Order Progress
                  </h2>

                  <div className="relative pl-8 md:pl-10">
                    {/* Vertical line */}
                    <div className="absolute left-[15px] md:left-[19px] top-0 bottom-0 w-0.5 bg-border" />

                    {TIMELINE_STATUSES.map((status, index) => {
                      const isCompleted = index <= currentIndex;
                      const isCurrent = index === currentIndex;
                      const timestamp = getStatusTimestamp(status.key);

                      return (
                        <motion.div
                          key={status.key}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4, delay: index * 0.08 }}
                          className={`relative flex items-start gap-4 pb-8 last:pb-0 ${
                            !isCompleted ? 'opacity-40' : ''
                          }`}
                        >
                          {/* Dot */}
                          <div
                            className={`absolute -left-8 md:-left-10 w-[30px] h-[30px] md:w-[38px] md:h-[38px] rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-500 ${
                              isCurrent
                                ? 'bg-accent text-white shadow-accent ring-4 ring-accent/20'
                                : isCompleted
                                ? 'bg-success text-white'
                                : 'bg-surface-dark text-text-muted border-2 border-border'
                            }`}
                          >
                            {isCompleted && !isCurrent ? (
                              <HiOutlineCheckCircle className="w-4 h-4 md:w-5 md:h-5" />
                            ) : (
                              status.icon
                            )}
                          </div>

                          {/* Content */}
                          <div className="pt-0.5 md:pt-1.5 min-w-0">
                            <p
                              className={`text-sm font-semibold ${
                                isCurrent ? 'text-accent' : isCompleted ? 'text-primary' : 'text-text-muted'
                              }`}
                            >
                              {status.label}
                            </p>
                            <p className="text-xs text-text-muted mt-0.5">{status.description}</p>
                            {timestamp && (
                              <p className="text-[10px] text-text-muted mt-1 font-mono">
                                {formatDate(timestamp)}
                              </p>
                            )}
                            {isCurrent && (
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '40px' }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="h-0.5 bg-accent mt-2 rounded"
                              />
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Order Items ── */}
              <div className="mb-8">
                <h2 className="font-heading text-xl font-semibold text-primary mb-5">
                  Order Items
                </h2>
                <div className="bg-surface-dark rounded-sm divide-y divide-border">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center gap-4 p-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-20 object-cover rounded-sm bg-white flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-primary line-clamp-1">{item.name}</p>
                        <p className="text-xs text-text-muted mt-0.5">
                          Size: {item.size} · Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-primary whitespace-nowrap">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── WhatsApp Support ── */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-surface-dark rounded-sm p-6 text-center"
              >
                <p className="text-sm text-text-secondary mb-4">
                  Need help with this order?
                </p>
                <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="md" className="!bg-[#25D366] !text-white hover:!bg-[#20BD5A] gap-2">
                    <IoLogoWhatsapp className="w-5 h-5" />
                    Chat About This Order
                  </Button>
                </a>
              </motion.div>
            </motion.div>
          )}

          {/* No search yet */}
          {!order && !error && !hasSearched && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 max-w-md mx-auto"
            >
              <HiOutlineShieldCheck className="w-16 h-16 text-text-muted/30 mx-auto mb-4" />
              <p className="text-text-muted text-sm">
                Enter your Order ID and phone number above to track your order in real-time.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </motion.div>
  );
}
