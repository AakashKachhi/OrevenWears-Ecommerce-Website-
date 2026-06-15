import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineShoppingBag,
  HiOutlineTrash,
  HiOutlineMinus,
  HiOutlinePlus,
  HiOutlineTag,
  HiOutlineXMark,
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiOutlineShieldCheck,
  HiOutlineTruck,
} from 'react-icons/hi2';
import { IoLogoWhatsapp } from 'react-icons/io5';
import toast from 'react-hot-toast';

import useCartStore from '../../store/cartStore';
import Button from '../../components/ui/Button';
import { getSiteSettings } from '../../services/settingsService';

/* ───────── Framer Motion ───────── */
const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.5 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
};

const itemVariants = {
  initial: { opacity: 0, x: -30 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, x: 30, height: 0, marginBottom: 0, padding: 0, transition: { duration: 0.3 } },
};

/* ═══════════════════════════════════════════
   CART PAGE
   ═══════════════════════════════════════════ */
export default function Cart() {
  const navigate = useNavigate();

  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getTotal = useCartStore((s) => s.getTotal);
  const discount = useCartStore((s) => s.discount);
  const couponCode = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  const [couponInput, setCouponInput] = useState('');

  const subtotal = getSubtotal();
  const total = getTotal();

  const [whatsappNumber, setWhatsappNumber] = useState('923001234567');

  useEffect(() => {
    async function loadWhatsappNumber() {
      try {
        const data = await getSiteSettings('whatsapp');
        if (data && data.number) {
          setWhatsappNumber(data.number);
        }
      } catch (err) {
        console.error('Error loading whatsapp settings for cart:', err);
      }
    }
    loadWhatsappNumber();
  }, []);

  /* ── Coupon ── */
  const handleApplyCoupon = () => {
    if (!couponInput.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }
    const result = applyCoupon(couponInput);
    if (result.success) {
      toast.success(result.message);
      setCouponInput('');
    } else {
      toast.error(result.message);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    toast('Coupon removed', { icon: '🏷️' });
  };

  /* ── Remove item ── */
  const handleRemove = (item) => {
    removeItem(item.id);
    toast(
      <div className="flex items-center gap-2 text-sm">
        <span>Removed</span>
        <span className="font-semibold">{item.name}</span>
      </div>,
      { icon: '🗑️', duration: 2000 }
    );
  };

  /* ── WhatsApp support ── */
  const getWhatsAppUrl = () => {
    const itemList = items
      .map((item) => `• ${item.name} (${item.size}) × ${item.quantity}`)
      .join('\n');
    const msg = `Hi! I need help with my cart:\n\n${itemList}\n\nSubtotal: Rs. ${subtotal.toLocaleString()}`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  /* ── Empty state ── */
  if (items.length === 0) {
    return (
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="min-h-[70vh] flex items-center justify-center"
      >
        <Helmet>
          <title>Shopping Cart | ORVEN WEARS</title>
        </Helmet>
        <div className="text-center px-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.2 }}
            className="w-28 h-28 mx-auto mb-8 bg-surface-dark rounded-full flex items-center justify-center"
          >
            <HiOutlineShoppingBag className="w-14 h-14 text-text-muted" />
          </motion.div>
          <h1 className="font-heading text-3xl md:text-4xl font-semibold text-primary mb-3">
            Your Cart is Empty
          </h1>
          <p className="text-text-secondary mb-8 max-w-md mx-auto">
            Looks like you haven't added anything to your cart yet. Explore our collection and
            find something you love.
          </p>
          <Link to="/shop">
            <Button variant="primary" size="lg" className="gap-2">
              <HiOutlineArrowLeft className="w-4 h-4" />
              Continue Shopping
            </Button>
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <Helmet>
        <title>{`Shopping Cart (${items.length}) | ORVEN WEARS`}</title>
      </Helmet>

      <div className="container-luxury py-8 md:py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-heading text-3xl md:text-4xl font-semibold text-primary">
            Shopping Cart
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {items.length} item{items.length > 1 ? 's' : ''} in your cart
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* ── Cart Items ── */}
          <div className="lg:col-span-2">
            {/* Desktop Header */}
            <div className="hidden md:grid grid-cols-12 gap-4 pb-3 border-b-2 border-border text-xs font-semibold uppercase tracking-wider text-text-muted">
              <div className="col-span-6">Product</div>
              <div className="col-span-2 text-center">Price</div>
              <div className="col-span-2 text-center">Quantity</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  variants={itemVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center py-6 border-b border-border"
                >
                  {/* Product Info */}
                  <div className="md:col-span-6 flex gap-4">
                    <Link to={`/product/${item.productId}`} className="flex-shrink-0">
                      <motion.img
                        whileHover={{ scale: 1.05 }}
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-24 md:w-24 md:h-28 object-cover rounded-sm bg-surface-dark"
                      />
                    </Link>
                    <div className="flex flex-col justify-center min-w-0">
                      <Link
                        to={`/product/${item.productId}`}
                        className="font-heading text-base md:text-lg font-semibold text-primary hover:text-accent transition-colors line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-text-muted mt-0.5">
                        Size: <span className="font-medium text-text-secondary">{item.size}</span>
                      </p>
                      {/* Mobile price */}
                      <p className="text-sm font-semibold text-primary mt-1 md:hidden">
                        Rs. {item.price.toLocaleString()}
                      </p>
                      {/* Mobile remove */}
                      <button
                        onClick={() => handleRemove(item)}
                        className="flex items-center gap-1 text-xs text-text-muted hover:text-error transition-colors mt-2 md:hidden cursor-pointer"
                      >
                        <HiOutlineTrash className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>

                  {/* Price (desktop) */}
                  <div className="hidden md:flex md:col-span-2 justify-center">
                    <span className="text-sm font-semibold text-primary">
                      Rs. {item.price.toLocaleString()}
                    </span>
                  </div>

                  {/* Quantity */}
                  <div className="md:col-span-2 flex items-center justify-between md:justify-center gap-2">
                    <div className="flex items-center border border-border rounded-sm">
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-dark transition-colors cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <HiOutlineMinus className="w-3.5 h-3.5" />
                      </motion.button>
                      <span className="w-10 h-8 flex items-center justify-center text-sm font-semibold border-x border-border select-none">
                        {item.quantity}
                      </span>
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-dark transition-colors cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <HiOutlinePlus className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>

                    {/* Desktop remove */}
                    <motion.button
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleRemove(item)}
                      className="hidden md:flex w-8 h-8 items-center justify-center text-text-muted hover:text-error transition-colors cursor-pointer"
                      aria-label="Remove item"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </motion.button>
                  </div>

                  {/* Line Total */}
                  <div className="hidden md:flex md:col-span-2 justify-end">
                    <span className="text-sm font-bold text-primary">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Continue shopping */}
            <div className="mt-6">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-accent transition-colors font-medium"
              >
                <HiOutlineArrowLeft className="w-4 h-4" />
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* ── Order Summary Sidebar ── */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-surface-dark rounded-sm p-6 sticky top-28">
              <h2 className="font-heading text-xl font-semibold text-primary mb-6">
                Order Summary
              </h2>

              {/* Coupon */}
              <div className="mb-6">
                {couponCode ? (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between bg-accent/10 border border-accent/30 rounded-sm px-4 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <HiOutlineTag className="w-4 h-4 text-accent" />
                      <span className="text-sm font-semibold text-accent">{couponCode}</span>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-text-muted hover:text-error transition-colors cursor-pointer"
                      aria-label="Remove coupon"
                    >
                      <HiOutlineXMark className="w-4 h-4" />
                    </button>
                  </motion.div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                      className="flex-1 px-3 py-2.5 border border-border rounded-sm text-sm text-primary placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent/30 outline-none transition-all bg-white"
                    />
                    <Button variant="secondary" size="sm" onClick={handleApplyCoupon}>
                      Apply
                    </Button>
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-3 text-sm border-t border-border pt-4">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Subtotal</span>
                  <span className="font-medium text-primary">Rs. {subtotal.toLocaleString()}</span>
                </div>

                {discount > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-between text-success"
                  >
                    <span>Discount</span>
                    <span className="font-medium">-Rs. {discount.toLocaleString()}</span>
                  </motion.div>
                )}

                <div className="flex justify-between">
                  <span className="text-text-secondary">Shipping</span>
                  <span className="font-medium text-success">Free</span>
                </div>

                <div className="h-px bg-border" />

                <div className="flex justify-between text-lg font-bold text-primary pt-1">
                  <span>Total</span>
                  <span>Rs. {total.toLocaleString()}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <div className="mt-6 space-y-3">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => navigate('/checkout')}
                  className="gap-2"
                >
                  Proceed to Checkout
                  <HiOutlineArrowRight className="w-4 h-4" />
                </Button>

                {/* WhatsApp support */}
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="ghost"
                    size="md"
                    fullWidth
                    className="!border !border-[#25D366] !text-[#25D366] hover:!bg-[#25D366]/10 gap-2 mt-2"
                  >
                    <IoLogoWhatsapp className="w-5 h-5" />
                    Chat on WhatsApp
                  </Button>
                </a>
              </div>

              {/* Trust badges */}
              <div className="mt-6 pt-4 border-t border-border space-y-3">
                {[
                  { icon: <HiOutlineTruck className="w-4 h-4" />, text: 'Free shipping on all orders' },
                  { icon: <HiOutlineShieldCheck className="w-4 h-4" />, text: 'Secure checkout' },
                  { icon: <HiOutlineCheckCircle className="w-4 h-4" />, text: '7-day easy returns' },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-2.5 text-xs text-text-muted">
                    <span className="text-accent">{item.icon}</span>
                    {item.text}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
