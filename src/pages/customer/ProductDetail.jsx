import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineShoppingBag,
  HiOutlineStar,
  HiStar,
  HiOutlineChevronRight,
  HiOutlineMinus,
  HiOutlinePlus,
  HiOutlineHeart,
  HiHeart,
  HiOutlineInformationCircle,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineClipboardDocument,
  HiOutlineCheckCircle,
  HiOutlineArrowLeft,
} from 'react-icons/hi2';
import { IoLogoWhatsapp } from 'react-icons/io5';
import toast from 'react-hot-toast';

import { getProductBySlug, getRelatedProducts } from '../../services/productService';
import useCartStore from '../../store/cartStore';
import ProductCard from '../../components/ui/ProductCard';
import Button from '../../components/ui/Button';
import { getSiteSettings } from '../../services/settingsService';

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://orvenwears.com';

/* ───────── Framer Motion helpers ───────── */
const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.5 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
};

/* ───────── Rating Stars ───────── */
function RatingStars({ rating = 0, size = 'w-4 h-4' }) {
  const stars = [];
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  for (let i = 0; i < 5; i++) {
    if (i < full) {
      stars.push(<HiStar key={i} className={`${size} text-accent`} />);
    } else if (i === full && half) {
      stars.push(
        <div key={i} className="relative">
          <HiOutlineStar className={`${size} text-accent`} />
          <div className="absolute top-0 left-0 w-1/2 overflow-hidden">
            <HiStar className={`${size} text-accent`} />
          </div>
        </div>
      );
    } else {
      stars.push(<HiOutlineStar key={i} className={`${size} text-border-dark`} />);
    }
  }
  return <div className="flex items-center gap-0.5">{stars}</div>;
}

/* ═══════════════════════════════════════════
   PRODUCT DETAIL PAGE
   ═══════════════════════════════════════════ */
export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();

  /* ── State ── */
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [copiedSku, setCopiedSku] = useState(false);
  const [zoomStyle, setZoomStyle] = useState({});
  const [whatsappNumber, setWhatsappNumber] = useState('923001234567');

  const imageRef = useRef(null);
  const addItem = useCartStore((s) => s.addItem);

  /* ── Fetch product ── */
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const p = await getProductBySlug(slug);
      if (cancelled) return;
      if (!p) {
        setProduct(null);
        setLoading(false);
        return;
      }
      setProduct(p);
      setSelectedImage(0);
      setSelectedSize(null);
      setQuantity(1);

      const rel = await getRelatedProducts(p.id, p.category);
      if (!cancelled) setRelated(rel);
      setLoading(false);
    }
    load();
    window.scrollTo(0, 0);
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    async function loadWhatsapp() {
      try {
        const data = await getSiteSettings('whatsapp');
        if (data && data.number) {
          setWhatsappNumber(data.number);
        }
      } catch (err) {
        console.error('Error loading WhatsApp number in product details:', err);
      }
    }
    loadWhatsapp();
  }, []);

  /* ── Zoom handler ── */
  const handleMouseMove = useCallback((e) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.8)',
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setZoomStyle({});
  }, []);

  /* ── Actions ── */
  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }
    addItem(product, selectedSize, quantity);
    toast.success(
      <div className="flex items-center gap-3">
        <img
          src={product.images?.[0] || '/placeholder-product.jpg'}
          alt=""
          className="w-10 h-10 rounded object-cover"
        />
        <div>
          <p className="font-semibold text-sm">{product.name}</p>
          <p className="text-xs text-gray-500">Size: {selectedSize} · Qty: {quantity}</p>
        </div>
      </div>,
      { duration: 3000, style: { padding: '12px 16px' } }
    );
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }
    addItem(product, selectedSize, quantity);
    navigate('/checkout');
  };

  const getWhatsAppUrl = (type = 'chat') => {
    const productUrl = `${SITE_URL}/product/${product.slug || product.id}`;
    const msg =
      type === 'order'
        ? `Hi! I'd like to order *${product.name}* (SKU: ${product.sku}), Size: ${selectedSize || 'Not selected'}, Qty: ${quantity}.\nLink: ${productUrl}`
        : `Hi! I'm interested in *${product.name}* (SKU: ${product.sku}).\nLink: ${productUrl}`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  const copySku = () => {
    navigator.clipboard.writeText(product.sku);
    setCopiedSku(true);
    setTimeout(() => setCopiedSku(false), 2000);
  };

  const effectivePrice = product?.discountPrice ?? product?.price;
  const discountPercent =
    product?.discountPrice && product?.price
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  /* ── Loading skeleton ── */
  if (loading) {
    return (
      <div className="container-luxury py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          <div className="aspect-product skeleton rounded" />
          <div className="space-y-6">
            <div className="h-6 w-48 skeleton" />
            <div className="h-10 w-72 skeleton" />
            <div className="h-5 w-32 skeleton" />
            <div className="h-20 w-full skeleton" />
            <div className="flex gap-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-12 h-12 skeleton rounded" />
              ))}
            </div>
            <div className="h-12 w-full skeleton" />
          </div>
        </div>
      </div>
    );
  }

  /* ── 404 ── */
  if (!product) {
    return (
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="container-luxury py-20 text-center"
      >
        <Helmet>
          <title>Product Not Found | ORVEN WEARS</title>
        </Helmet>
        <h1 className="font-heading text-4xl font-semibold mb-4">Product Not Found</h1>
        <p className="text-text-secondary mb-8">
          The product you're looking for doesn't exist or has been removed.
        </p>
        <Link to="/shop">
          <Button variant="primary" size="lg">
            Continue Shopping
          </Button>
        </Link>
      </motion.div>
    );
  }

  const images = product.images?.length ? product.images : ['/placeholder-product.jpg'];

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <Helmet>
        <title>{product.name} | ORVEN WEARS</title>
        <meta name="description" content={product.description?.slice(0, 160)} />
        <meta property="og:title" content={`${product.name} | ORVEN WEARS`} />
        <meta property="og:description" content={product.description?.slice(0, 160)} />
        <meta property="og:image" content={images[0]} />
        <meta property="og:type" content="product" />
      </Helmet>

      {/* ═══ BREADCRUMB ═══ */}
      <nav className="container-luxury pt-6 pb-4">
        <motion.ol
          className="flex items-center gap-2 text-sm text-text-muted flex-wrap"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <li>
            <Link to="/" className="hover:text-accent transition-colors">Home</Link>
          </li>
          <HiOutlineChevronRight className="w-3 h-3" />
          <li>
            <Link to="/shop" className="hover:text-accent transition-colors">Shop</Link>
          </li>
          <HiOutlineChevronRight className="w-3 h-3" />
          <li className="text-primary font-medium truncate max-w-[200px]">{product.name}</li>
        </motion.ol>
      </nav>

      {/* ═══ MAIN PRODUCT SECTION ═══ */}
      <section className="container-luxury pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

          {/* ── Image Gallery ── */}
          <motion.div
            variants={fadeUp}
            initial="initial"
            animate="animate"
            transition={{ duration: 0.6 }}
          >
            {/* Main Image */}
            <div
              ref={imageRef}
              className="relative aspect-product overflow-hidden rounded-sm bg-surface-dark cursor-crosshair mb-4"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  style={zoomStyle}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </AnimatePresence>

              {/* Discount badge */}
              {discountPercent > 0 && (
                <span className="absolute top-4 left-4 bg-error text-white text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-sm">
                  -{discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar">
                {images.map((img, i) => (
                  <motion.button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex-shrink-0 w-20 h-20 rounded-sm overflow-hidden border-2 transition-all duration-300 ${
                      selectedImage === i
                        ? 'border-accent shadow-accent'
                        : 'border-border hover:border-accent/50'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>

          {/* ── Product Info ── */}
          <motion.div
            variants={fadeUp}
            initial="initial"
            animate="animate"
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-col"
          >
            {/* Category */}
            <p className="text-[11px] tracking-[0.2em] uppercase text-text-muted font-medium mb-2">
              {product.category}
            </p>

            {/* Name */}
            <h1 className="font-heading text-3xl md:text-4xl font-semibold text-primary leading-tight mb-3">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-5">
              <RatingStars rating={product.rating} />
              <span className="text-sm text-text-secondary font-medium">
                {product.rating}
              </span>
              <span className="text-sm text-text-muted">
                ({product.reviewCount} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-2xl font-bold text-primary">
                Rs. {effectivePrice?.toLocaleString()}
              </span>
              {product.discountPrice && (
                <span className="text-lg text-text-muted line-through">
                  Rs. {product.price.toLocaleString()}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-sm font-semibold text-error bg-error/10 px-2 py-0.5 rounded">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-border mb-6" />

            {/* Description */}
            <div className="mb-6">
              <div
                className={`text-sm text-text-secondary leading-relaxed ${
                  !descExpanded ? 'line-clamp-3' : ''
                }`}
              >
                {product.description}
              </div>
              {product.description?.length > 150 && (
                <button
                  onClick={() => setDescExpanded(!descExpanded)}
                  className="flex items-center gap-1 text-sm text-accent font-medium mt-2 hover:underline cursor-pointer"
                >
                  {descExpanded ? (
                    <>
                      Show less <HiOutlineChevronUp className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      Read more <HiOutlineChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Product Meta */}
            <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-text-muted">SKU:</span>
                <span className="font-medium text-primary">{product.sku}</span>
                <button
                  onClick={copySku}
                  className="text-text-muted hover:text-accent transition-colors cursor-pointer"
                  title="Copy SKU"
                >
                  {copiedSku ? (
                    <HiOutlineCheckCircle className="w-4 h-4 text-success" />
                  ) : (
                    <HiOutlineClipboardDocument className="w-4 h-4" />
                  )}
                </button>
              </div>
              <div>
                <span className="text-text-muted">Material: </span>
                <span className="font-medium text-primary">{product.material}</span>
              </div>
              <div className="col-span-2 flex items-start gap-2">
                <HiOutlineInformationCircle className="w-4 h-4 text-text-muted mt-0.5 flex-shrink-0" />
                <span className="text-text-muted">{product.careInstructions}</span>
              </div>
            </div>

            {/* ── Size Selector ── */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-primary uppercase tracking-wider">
                  Select Size
                </span>
                {selectedSize && (
                  <span className="text-xs text-text-muted">
                    {product.sizes.find((s) => s.size === selectedSize)?.stock > 0
                      ? `${product.sizes.find((s) => s.size === selectedSize).stock} in stock`
                      : 'Out of stock'}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes?.map(({ size, stock }) => {
                  const isSelected = selectedSize === size;
                  const isOutOfStock = stock === 0;
                  return (
                    <motion.button
                      key={size}
                      whileHover={!isOutOfStock ? { scale: 1.08 } : {}}
                      whileTap={!isOutOfStock ? { scale: 0.95 } : {}}
                      onClick={() => !isOutOfStock && setSelectedSize(size)}
                      disabled={isOutOfStock}
                      className={`
                        relative min-w-[48px] h-12 px-4 rounded-sm text-sm font-semibold tracking-wider
                        border-2 transition-all duration-300 cursor-pointer
                        ${isSelected
                          ? 'border-accent bg-accent text-white shadow-accent'
                          : isOutOfStock
                            ? 'border-border bg-surface-dark text-text-muted cursor-not-allowed opacity-50'
                            : 'border-border hover:border-accent text-primary'
                        }
                      `}
                    >
                      {size}
                      {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-[120%] h-px bg-text-muted rotate-[-45deg]" />
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* ── Quantity ── */}
            <div className="mb-8">
              <span className="block text-sm font-semibold text-primary uppercase tracking-wider mb-3">
                Quantity
              </span>
              <div className="flex items-center border-2 border-border rounded-sm w-fit">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-11 h-11 flex items-center justify-center text-primary hover:bg-surface-dark transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <HiOutlineMinus className="w-4 h-4" />
                </motion.button>
                <span className="w-14 h-11 flex items-center justify-center text-sm font-semibold border-x-2 border-border select-none">
                  {quantity}
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-11 h-11 flex items-center justify-center text-primary hover:bg-surface-dark transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <HiOutlinePlus className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* ── Action Buttons ── */}
            <div className="flex flex-col gap-3 mb-6">
              <div className="flex gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleAddToCart}
                  className="gap-2"
                >
                  <HiOutlineShoppingBag className="w-5 h-5" />
                  Add to Cart
                </Button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={`w-[52px] h-[52px] flex-shrink-0 flex items-center justify-center border-2 rounded-sm transition-all duration-300 cursor-pointer ${
                    isWishlisted
                      ? 'border-error bg-error/5 text-error'
                      : 'border-border text-text-muted hover:border-error hover:text-error'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  {isWishlisted ? <HiHeart className="w-5 h-5" /> : <HiOutlineHeart className="w-5 h-5" />}
                </motion.button>
              </div>

              <Button
                variant="accent"
                size="lg"
                fullWidth
                onClick={handleBuyNow}
              >
                Buy Now
              </Button>

              {/* WhatsApp Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={getWhatsAppUrl('chat')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button
                    variant="ghost"
                    size="md"
                    fullWidth
                    className="!border-2 !border-[#25D366] !text-[#25D366] hover:!bg-[#25D366]/10 gap-2"
                  >
                    <IoLogoWhatsapp className="w-5 h-5" />
                    Chat on WhatsApp
                  </Button>
                </a>
                <a
                  href={getWhatsAppUrl('order')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button
                    variant="ghost"
                    size="md"
                    fullWidth
                    className="!bg-[#25D366] !text-white hover:!bg-[#20BD5A] gap-2"
                  >
                    <IoLogoWhatsapp className="w-5 h-5" />
                    Order via WhatsApp
                  </Button>
                </a>
              </div>
            </div>

            {/* ── Shipping / Trust ── */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-surface-dark rounded-sm">
              {[
                { icon: '🚚', text: 'Free Shipping' },
                { icon: '🔄', text: 'Easy Returns' },
                { icon: '🛡️', text: 'Secure Checkout' },
                { icon: '📦', text: 'Premium Packaging' },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-2 text-xs text-text-secondary">
                  <span className="text-base">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ RELATED PRODUCTS ═══ */}
      {related.length > 0 && (
        <section className="bg-surface-dark py-16">
          <div className="container-luxury">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-10"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mb-2">
                You May Also Like
              </h2>
              <div className="divider-accent" />
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
              {related.map((p) => (
                <ProductCard
                  key={p.id}
                  product={{
                    ...p,
                    image: p.images?.[0] || '/placeholder-product.jpg',
                    isNew: p.tags?.includes('new-arrival'),
                    isSale: p.discountPrice != null,
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </motion.div>
  );
}
