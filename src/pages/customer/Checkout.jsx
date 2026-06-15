import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineUser,
  HiOutlineCreditCard,
  HiOutlineClipboardDocumentCheck,
  HiOutlineCheckCircle,
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
  HiOutlineBanknotes,
  HiOutlineDevicePhoneMobile,
  HiOutlineBuildingLibrary,
  HiOutlineShoppingBag,
  HiOutlineTruck,
  HiOutlineMapPin,
  HiOutlineDocumentArrowUp,
} from 'react-icons/hi2';
import { IoLogoWhatsapp } from 'react-icons/io5';
import toast from 'react-hot-toast';

import useCartStore from '../../store/cartStore';
import { createOrder } from '../../services/orderService';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { getPaymentMethods, getSiteSettings } from '../../services/settingsService';

/* ───────── Framer Motion ───────── */
const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.5 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
};

const stepVariants = {
  initial: { opacity: 0, x: 50 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit: { opacity: 0, x: -50, transition: { duration: 0.3 } },
};

/* ───────── Payment Methods Fallbacks ───────── */
const DEFAULT_PAYMENT_METHODS_MAPPED = [
  {
    id: 'cod',
    name: 'Cash on Delivery',
    description: 'Pay when your order arrives',
    icon: <HiOutlineBanknotes className="w-6 h-6" />,
  },
  {
    id: 'easypaisa',
    name: 'EasyPaisa',
    description: 'Transfer to our EasyPaisa account',
    icon: <HiOutlineDevicePhoneMobile className="w-6 h-6" />,
    accountTitle: 'ORVEN WEARS',
    accountNumber: '0300-1234567',
  },
  {
    id: 'jazzcash',
    name: 'JazzCash',
    description: 'Transfer to our JazzCash account',
    icon: <HiOutlineDevicePhoneMobile className="w-6 h-6" />,
    accountTitle: 'ORVEN WEARS',
    accountNumber: '0301-9876543',
  },
  {
    id: 'bank',
    name: 'Bank Transfer',
    description: 'Direct bank transfer',
    icon: <HiOutlineBuildingLibrary className="w-6 h-6" />,
    bankName: 'Meezan Bank',
    accountTitle: 'ORVEN WEARS PVT LTD',
    accountNumber: '0102-3456789-0123',
    iban: 'PK36MEZN0001020345678901',
  },
];

/* ───────── Step indicator labels ───────── */
const STEPS = [
  { number: 1, label: 'Information', icon: <HiOutlineUser className="w-5 h-5" /> },
  { number: 2, label: 'Payment', icon: <HiOutlineCreditCard className="w-5 h-5" /> },
  { number: 3, label: 'Review', icon: <HiOutlineClipboardDocumentCheck className="w-5 h-5" /> },
];

/* ═══════════════════════════════════════════
   CHECKOUT PAGE
   ═══════════════════════════════════════════ */
export default function Checkout() {
  const navigate = useNavigate();

  const items = useCartStore((s) => s.items);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getTotal = useCartStore((s) => s.getTotal);
  const discount = useCartStore((s) => s.discount);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clearCart);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  const subtotal = getSubtotal();
  const total = getTotal();

  const [couponInput, setCouponInput] = useState('');

  const [paymentMethods, setPaymentMethods] = useState(DEFAULT_PAYMENT_METHODS_MAPPED);
  const [whatsappNumber, setWhatsappNumber] = useState('923001234567');

  useEffect(() => {
    async function loadSettings() {
      try {
        const [methodsData, whatsappData] = await Promise.all([
          getPaymentMethods(),
          getSiteSettings('whatsapp'),
        ]);

        const mapped = methodsData.filter(m => m.is_enabled).map(m => {
          let icon = <HiOutlineCreditCard className="w-6 h-6" />;
          if (m.method_key === 'cod') {
            icon = <HiOutlineBanknotes className="w-6 h-6" />;
          } else if (m.method_key === 'bank_transfer') {
            icon = <HiOutlineBuildingLibrary className="w-6 h-6" />;
          } else if (m.method_key === 'easypaisa' || m.method_key === 'jazzcash') {
            icon = <HiOutlineDevicePhoneMobile className="w-6 h-6" />;
          }

          return {
            id: m.method_key === 'bank_transfer' ? 'bank' : m.method_key,
            name: m.display_name,
            description: m.instructions || `Transfer to our ${m.display_name} account`,
            icon,
            accountTitle: m.account_title || '',
            accountNumber: m.account_number || '',
            bankName: m.bank_name || '',
            iban: m.iban || '',
          };
        });

        if (mapped.length > 0) {
          setPaymentMethods(mapped);
        }
        if (whatsappData && whatsappData.number) {
          setWhatsappNumber(whatsappData.number);
        }
      } catch (err) {
        console.error('Error loading checkout settings:', err);
      }
    }
    loadSettings();
  }, []);

  /* ── Multi-step state ── */
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  /* ── Form state ── */
  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [paymentProof, setPaymentProof] = useState({
    transactionId: '',
    senderNumber: '',
    screenshot: null,
  });

  /* ── Form helpers ── */
  const updateCustomer = (field, value) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!customer.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!customer.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^[\d\-+() ]{10,15}$/.test(customer.phone.trim())) newErrors.phone = 'Enter a valid phone number';
    if (!customer.address.trim()) newErrors.address = 'Address is required';
    if (!customer.city.trim()) newErrors.city = 'City is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const goNext = () => {
    if (step === 1 && !validateStep1()) {
      toast.error('Please fill in all required fields');
      return;
    }
    setStep((s) => Math.min(s + 1, 3));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setStep((s) => Math.max(s - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ── Place order ── */
  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    try {
      const orderData = {
        items,
        customer: {
          fullName: customer.fullName,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          city: customer.city,
          state: customer.state,
          zip: customer.zip,
          country: 'Pakistan',
        },
        shippingMethod: 'standard',
        shippingCost: 0,
        subtotal,
        discount,
        couponCode,
        total,
        paymentMethod,
        paymentProof: paymentMethod !== 'cod' ? paymentProof : null,
        notes: customer.notes,
      };

      const result = await createOrder(orderData);

      if (result.success) {
        setCompletedOrder(result.order);
        setOrderComplete(true);
        clearCart();
        toast.success('Order placed successfully!');
      } else {
        toast.error(result.error || 'Failed to place order. Please try again.');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ── Redirect if cart empty ── */
  if (items.length === 0 && !orderComplete) {
    return (
      <motion.div variants={pageVariants} initial="initial" animate="animate" className="min-h-[70vh] flex items-center justify-center">
        <Helmet><title>Checkout | ORVEN WEARS</title></Helmet>
        <div className="text-center px-6">
          <HiOutlineShoppingBag className="w-16 h-16 text-text-muted mx-auto mb-6" />
          <h1 className="font-heading text-3xl font-semibold text-primary mb-3">Your cart is empty</h1>
          <p className="text-text-secondary mb-8">Add some items to your cart before checking out.</p>
          <Link to="/shop">
            <Button variant="primary" size="lg">Continue Shopping</Button>
          </Link>
        </div>
      </motion.div>
    );
  }

  /* ── Order complete ── */
  if (orderComplete && completedOrder) {
    const whatsappMsg = `Hi! I just placed order *${completedOrder.trackingId}*. Wanted to confirm my order. Thank you!`;
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMsg)}`;

    return (
      <motion.div variants={pageVariants} initial="initial" animate="animate" className="min-h-[70vh] flex items-center justify-center py-16">
        <Helmet><title>Order Confirmed | ORVEN WEARS</title></Helmet>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="text-center px-6 max-w-lg"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
            className="w-20 h-20 mx-auto mb-6 bg-success/10 rounded-full flex items-center justify-center"
          >
            <HiOutlineCheckCircle className="w-12 h-12 text-success" />
          </motion.div>

          <h1 className="font-heading text-3xl md:text-4xl font-semibold text-primary mb-2">
            Order Confirmed!
          </h1>
          <p className="text-text-secondary mb-6">
            Thank you for shopping with ORVEN WEARS. Your order has been placed successfully.
          </p>

          {/* Order ID */}
          <div className="bg-surface-dark rounded-sm p-6 mb-8">
            <p className="text-sm text-text-muted mb-1">Order ID</p>
            <p className="font-heading text-2xl font-bold text-accent">{completedOrder.trackingId}</p>
            <p className="text-xs text-text-muted mt-2">
              Save this ID to track your order status
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to={`/track-order`}>
              <Button variant="primary" size="lg" className="gap-2" fullWidth>
                <HiOutlineTruck className="w-5 h-5" /> Track Order
              </Button>
            </Link>
            <Link to="/shop">
              <Button variant="secondary" size="lg" className="gap-2" fullWidth>
                <HiOutlineShoppingBag className="w-5 h-5" /> Continue Shopping
              </Button>
            </Link>
          </div>

          <div className="mt-6">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="md" className="!text-[#25D366] gap-2">
                <IoLogoWhatsapp className="w-5 h-5" /> Chat on WhatsApp
              </Button>
            </a>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <Helmet>
        <title>Checkout | ORVEN WEARS</title>
      </Helmet>

      <div className="container-luxury py-8 md:py-12">
        {/* ═══ PROGRESS INDICATOR ═══ */}
        <div className="mb-10">
          <div className="flex items-center justify-center max-w-lg mx-auto">
            {STEPS.map((s, i) => (
              <div key={s.number} className="flex items-center">
                {/* Step bubble + label */}
                <div className="flex flex-col items-center gap-1.5">
                  <motion.div
                    animate={{
                      backgroundColor: step >= s.number ? '#C9A96E' : '#f0f0f0',
                      color: step >= s.number ? '#ffffff' : '#aaaaaa',
                      scale: step === s.number ? 1.1 : 1,
                      boxShadow: step === s.number ? '0 0 0 4px rgba(201,169,110,0.2)' : '0 0 0 0px rgba(201,169,110,0)',
                    }}
                    transition={{ duration: 0.3 }}
                    className="w-10 h-10 rounded-full flex items-center justify-center font-semibold flex-shrink-0"
                  >
                    {step > s.number ? (
                      <HiOutlineCheckCircle className="w-5 h-5" />
                    ) : (
                      <span className="text-sm">{s.number}</span>
                    )}
                  </motion.div>
                  <span
                    className={`text-[11px] font-semibold tracking-wide whitespace-nowrap ${
                      step >= s.number ? 'text-[#C9A96E]' : 'text-[#bbb]'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>

                {/* Connector line */}
                {i < STEPS.length - 1 && (
                  <div className="w-16 sm:w-24 h-0.5 mx-3 mb-5 relative overflow-hidden bg-[#f0f0f0] rounded">
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-[#C9A96E]"
                      animate={{ width: step > s.number ? '100%' : '0%' }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* ── Main Content ── */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {/* ═══ STEP 1: Customer Information ═══ */}
              {step === 1 && (
                <motion.div key="step1" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                  <h2 className="font-heading text-2xl font-semibold text-primary mb-6 flex items-center gap-3">
                    <HiOutlineUser className="w-6 h-6 text-accent" />
                    Customer Information
                  </h2>

                  <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <Input
                        label="Full Name"
                        placeholder="John Doe"
                        value={customer.fullName}
                        onChange={(e) => updateCustomer('fullName', e.target.value)}
                        error={errors.fullName}
                        required
                      />
                      <Input
                        label="Phone Number"
                        placeholder="03XX-XXXXXXX"
                        value={customer.phone}
                        onChange={(e) => updateCustomer('phone', e.target.value)}
                        error={errors.phone}
                        required
                      />
                    </div>

                    <Input
                      label="Email"
                      type="email"
                      placeholder="john@example.com (optional)"
                      value={customer.email}
                      onChange={(e) => updateCustomer('email', e.target.value)}
                    />

                    <Input
                      label="Address"
                      placeholder="House/Flat No, Street, Area"
                      value={customer.address}
                      onChange={(e) => updateCustomer('address', e.target.value)}
                      error={errors.address}
                      required
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <Input
                        label="City"
                        placeholder="Karachi"
                        value={customer.city}
                        onChange={(e) => updateCustomer('city', e.target.value)}
                        error={errors.city}
                        required
                      />
                      <Input
                        label="State / Province"
                        placeholder="Sindh"
                        value={customer.state}
                        onChange={(e) => updateCustomer('state', e.target.value)}
                      />
                      <Input
                        label="Postal Code"
                        placeholder="75500"
                        value={customer.zip}
                        onChange={(e) => updateCustomer('zip', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-primary mb-1.5 tracking-wide">
                        Order Notes <span className="text-text-muted font-normal">(optional)</span>
                      </label>
                      <textarea
                        placeholder="Special instructions, gift wrapping, etc."
                        value={customer.notes}
                        onChange={(e) => updateCustomer('notes', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 text-sm text-primary placeholder:text-text-muted rounded-sm border border-border focus:border-accent focus:ring-1 focus:ring-accent/30 outline-none transition-all resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end mt-8">
                    <Button variant="primary" size="lg" onClick={goNext} className="gap-2">
                      Continue to Payment <HiOutlineArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* ═══ STEP 2: Payment Method ═══ */}
              {step === 2 && (
                <motion.div key="step2" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                  <h2 className="font-heading text-2xl font-semibold text-primary mb-6 flex items-center gap-3">
                    <HiOutlineCreditCard className="w-6 h-6 text-accent" />
                    Payment Method
                  </h2>

                  <div className="space-y-4 mb-8">
                    {paymentMethods.map((method) => {
                      const isSelected = paymentMethod === method.id;
                      return (
                        <motion.div
                          key={method.id}
                          whileHover={{ scale: 1.01 }}
                          onClick={() => setPaymentMethod(method.id)}
                          className={`border-2 rounded-sm p-5 cursor-pointer transition-all duration-300 ${
                            isSelected
                              ? 'border-accent bg-accent/5 shadow-accent'
                              : 'border-border hover:border-accent/50'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            {/* Radio */}
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                                isSelected ? 'border-accent' : 'border-border-dark'
                              }`}
                            >
                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="w-2.5 h-2.5 rounded-full bg-accent"
                                />
                              )}
                            </div>

                            {/* Icon */}
                            <div className={`text-${isSelected ? 'accent' : 'text-muted'}`}>
                              {method.icon}
                            </div>

                            {/* Text */}
                            <div>
                              <p className="font-semibold text-primary text-sm">{method.name}</p>
                              <p className="text-xs text-text-muted">{method.description}</p>
                            </div>
                          </div>

                          {/* Account details for online methods */}
                          <AnimatePresence>
                            {isSelected && method.id !== 'cod' && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                                className="mt-4 ml-9 overflow-hidden"
                              >
                                <div className="bg-surface-dark rounded-sm p-4 space-y-2 text-sm">
                                  {method.bankName && (
                                    <p><span className="text-text-muted">Bank:</span> <span className="font-medium">{method.bankName}</span></p>
                                  )}
                                  <p><span className="text-text-muted">Account Title:</span> <span className="font-medium">{method.accountTitle}</span></p>
                                  <p><span className="text-text-muted">Account Number:</span> <span className="font-medium font-mono">{method.accountNumber}</span></p>
                                  {method.iban && (
                                    <p><span className="text-text-muted">IBAN:</span> <span className="font-medium font-mono">{method.iban}</span></p>
                                  )}
                                </div>

                                {/* Payment proof inputs */}
                                <div className="mt-4 space-y-4">
                                  <Input
                                    label="Transaction ID"
                                    placeholder="Enter transaction/reference ID"
                                    value={paymentProof.transactionId}
                                    onChange={(e) =>
                                      setPaymentProof((prev) => ({ ...prev, transactionId: e.target.value }))
                                    }
                                  />
                                  <Input
                                    label="Sender Number"
                                    placeholder="Number you sent from"
                                    value={paymentProof.senderNumber}
                                    onChange={(e) =>
                                      setPaymentProof((prev) => ({ ...prev, senderNumber: e.target.value }))
                                    }
                                  />
                                  <div>
                                    <label className="block text-sm font-medium text-primary mb-1.5 tracking-wide">
                                      Payment Screenshot
                                    </label>
                                    <div className="border-2 border-dashed border-border rounded-sm p-6 text-center hover:border-accent/50 transition-colors">
                                      <HiOutlineDocumentArrowUp className="w-8 h-8 text-text-muted mx-auto mb-2" />
                                      <p className="text-xs text-text-muted">
                                        Upload screenshot of payment confirmation
                                      </p>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) =>
                                          setPaymentProof((prev) => ({
                                            ...prev,
                                            screenshot: e.target.files[0] || null,
                                          }))
                                        }
                                        className="mt-3 text-xs"
                                      />
                                      {paymentProof.screenshot && (
                                        <p className="text-xs text-success mt-2">
                                          ✓ {paymentProof.screenshot.name}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between mt-8">
                    <Button variant="ghost" size="lg" onClick={goBack} className="gap-2">
                      <HiOutlineArrowLeft className="w-4 h-4" /> Back
                    </Button>
                    <Button variant="primary" size="lg" onClick={goNext} className="gap-2">
                      Review Order <HiOutlineArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* ═══ STEP 3: Order Review ═══ */}
              {step === 3 && (
                <motion.div key="step3" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                  <h2 className="font-heading text-2xl font-semibold text-primary mb-6 flex items-center gap-3">
                    <HiOutlineClipboardDocumentCheck className="w-6 h-6 text-accent" />
                    Review Your Order
                  </h2>

                  {/* Shipping Address */}
                  <div className="bg-surface-dark rounded-sm p-5 mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-primary uppercase tracking-wider flex items-center gap-2">
                        <HiOutlineMapPin className="w-4 h-4 text-accent" /> Shipping Address
                      </h3>
                      <button
                        onClick={() => setStep(1)}
                        className="text-xs text-accent hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="text-sm text-text-secondary space-y-0.5">
                      <p className="font-medium text-primary">{customer.fullName}</p>
                      <p>{customer.address}</p>
                      <p>{customer.city}{customer.state ? `, ${customer.state}` : ''} {customer.zip}</p>
                      <p>{customer.phone}</p>
                      {customer.email && <p className="text-text-muted">{customer.email}</p>}
                    </div>
                  </div>

                  {/* Payment method */}
                  <div className="bg-surface-dark rounded-sm p-5 mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-primary uppercase tracking-wider flex items-center gap-2">
                        <HiOutlineCreditCard className="w-4 h-4 text-accent" /> Payment Method
                      </h3>
                      <button
                        onClick={() => setStep(2)}
                        className="text-xs text-accent hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="text-sm font-medium text-primary">
                      {paymentMethods.find((m) => m.id === paymentMethod)?.name}
                    </p>
                  </div>

                  {/* Order Items */}
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
                      <HiOutlineShoppingBag className="w-4 h-4 text-accent" /> Order Items
                    </h3>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 py-3 border-b border-border last:border-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-14 h-16 object-cover rounded-sm bg-surface-dark flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-primary line-clamp-1">{item.name}</p>
                            <p className="text-xs text-text-muted">Size: {item.size} · Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-bold text-primary whitespace-nowrap">
                            Rs. {(item.price * item.quantity).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  {customer.notes && (
                    <div className="bg-surface-dark rounded-sm p-5 mb-6">
                      <h3 className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">
                        Order Notes
                      </h3>
                      <p className="text-sm text-text-secondary">{customer.notes}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-between mt-8">
                    <Button variant="ghost" size="lg" onClick={goBack} className="gap-2">
                      <HiOutlineArrowLeft className="w-4 h-4" /> Back
                    </Button>
                    <Button
                      variant="accent"
                      size="lg"
                      onClick={handlePlaceOrder}
                      loading={isSubmitting}
                      className="gap-2"
                    >
                      Place Order
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Order Summary Sidebar ── */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-surface-dark rounded-sm p-6 sticky top-28">
              <h3 className="font-heading text-xl font-semibold text-primary mb-6">
                Order Summary
              </h3>

              {/* Items preview */}
              <div className="space-y-3 mb-6 max-h-[240px] overflow-y-auto no-scrollbar pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    {/* Thumbnail with quantity badge */}
                    <div className="relative flex-shrink-0 w-12">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-14 object-cover rounded-sm bg-white"
                      />
                      <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#1a1a1a] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#f5f5f5] z-10">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-primary line-clamp-1">{item.name}</p>
                      <p className="text-[10px] text-text-muted">Size: {item.size}</p>
                    </div>
                    <p className="text-xs font-bold text-primary whitespace-nowrap flex-shrink-0">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {/* Coupon Form */}
              <div className="mb-6 border-t border-border pt-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Discount code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 text-sm bg-white"
                  />
                  <Button 
                    variant="primary" 
                    onClick={async () => {
                      if (!couponInput) return;
                      const res = await applyCoupon(couponInput);
                      if (res.success) {
                        toast.success(res.message);
                        setCouponInput('');
                      } else {
                        toast.error(res.message);
                      }
                    }}
                    className="px-4"
                  >
                    Apply
                  </Button>
                </div>
                {couponCode && (
                  <div className="mt-3 flex items-center justify-between bg-[#C9A96E]/10 px-3 py-2 rounded text-sm text-[#C9A96E]">
                    <span className="font-semibold tracking-wider uppercase">{couponCode}</span>
                    <button 
                      onClick={removeCoupon}
                      className="text-text-muted hover:text-[#C9A96E] transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-3 text-sm border-t border-border pt-4">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Subtotal</span>
                  <span className="font-medium">Rs. {subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Discount</span>
                    <span className="font-medium">-Rs. {discount.toLocaleString()}</span>
                  </div>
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
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
