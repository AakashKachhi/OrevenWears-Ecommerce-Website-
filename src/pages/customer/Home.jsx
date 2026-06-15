import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineArrowRight,
  HiOutlineArrowLongRight,
} from 'react-icons/hi2';
import {
  HiOutlineShieldCheck,
  HiOutlineTruck,
  HiOutlineLockClosed,
  HiOutlineArrowPath,
} from 'react-icons/hi2';
import { HiStar } from 'react-icons/hi2';

import ProductCard from '../../components/ui/ProductCard';
import Button from '../../components/ui/Button';
import { getFeaturedProducts, getProducts } from '../../services/productService';
import {
  demoBanners,
  demoCategories,
  demoTestimonials,
} from '../../lib/demoData';

// ─── Animation Variants ────────────────────────────────────────

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

// ─── Section Title Component ───────────────────────────────────

function SectionTitle({ title, subtitle }) {
  return (
    <div className="text-center mb-12 md:mb-16">
      <motion.h2
        variants={fadeInUp}
        className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-primary"
      >
        {title}
      </motion.h2>
      <div className="divider-accent mt-4 mb-4" />
      {subtitle && (
        <motion.p
          variants={fadeInUp}
          className="text-text-secondary text-sm md:text-base max-w-xl mx-auto leading-relaxed"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

// ─── Hero Carousel ─────────────────────────────────────────────

function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef(null);
  const banners = demoBanners;

  const startAutoRotate = useCallback(() => {
    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000);
  }, [banners.length]);

  useEffect(() => {
    startAutoRotate();
    return () => clearInterval(intervalRef.current);
  }, [startAutoRotate]);

  const goToSlide = (index) => {
    clearInterval(intervalRef.current);
    setCurrent(index);
    startAutoRotate();
  };

  return (
    <section className="relative w-full h-screen min-h-[600px] max-h-[900px] overflow-hidden">
      <AnimatePresence mode="wait">
        {banners.map(
          (banner, i) =>
            i === current && (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
                className="absolute inset-0"
              >
                {/* Background Image */}
                <div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${banner.image})` }}
                />
                {/* Overlay */}
                <div
                  className="absolute inset-0"
                  style={{ backgroundColor: banner.overlayColor }}
                />

                {/* Content */}
                <div className="relative h-full flex items-center justify-center">
                  <div className="container-luxury text-center">
                    <motion.span
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.6 }}
                      className="inline-block text-accent text-xs tracking-[0.3em] uppercase font-semibold mb-4"
                    >
                      ORVEN WEARS
                    </motion.span>

                    <motion.h1
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.7 }}
                      className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] mb-6 max-w-4xl mx-auto"
                    >
                      {banner.title}
                    </motion.h1>

                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6, duration: 0.6 }}
                      className="text-white/80 text-sm sm:text-base md:text-lg max-w-2xl mx-auto mb-8 leading-relaxed"
                    >
                      {banner.subtitle}
                    </motion.p>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8, duration: 0.6 }}
                    >
                      <Link to={banner.buttonLink}>
                        <Button variant="accent" size="lg">
                          {banner.buttonText}
                          <HiOutlineArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            )
        )}
      </AnimatePresence>

      {/* Navigation Dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 z-20">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => goToSlide(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`transition-all duration-300 rounded-full ${
              i === current
                ? 'w-8 h-2.5 bg-accent'
                : 'w-2.5 h-2.5 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </section>
  );
}

// ─── Search Bar ────────────────────────────────────────────────

function HomeSearchBar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
      variants={fadeInUp}
      className="py-12 md:py-16 bg-surface"
    >
      <div className="container-luxury">
        <motion.form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="relative flex items-center">
            <HiOutlineMagnifyingGlass className="absolute left-5 w-5 h-5 text-text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products, categories..."
              className="w-full pl-14 pr-36 py-4 bg-surface-dark border border-border rounded-sm text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-all placeholder:text-text-muted"
            />
            <button
              type="submit"
              className="absolute right-2 px-6 py-2.5 bg-primary text-white text-xs font-semibold tracking-widest uppercase rounded-sm hover:bg-secondary transition-colors"
            >
              Search
            </button>
          </div>
        </motion.form>
      </div>
    </motion.section>
  );
}

// ─── Featured Categories ───────────────────────────────────────

function FeaturedCategories() {
  const categories = demoCategories.slice(0, 4);

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={staggerContainer}
      className="py-16 md:py-24 bg-surface"
    >
      <div className="container-luxury">
        <SectionTitle
          title="Shop by Category"
          subtitle="Explore our carefully curated collections crafted for every style and occasion."
        />

        <motion.div
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {categories.map((cat) => (
            <motion.div key={cat.id} variants={staggerItem}>
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group relative block overflow-hidden rounded-sm aspect-product"
              >
                {/* Image */}
                <motion.div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-surface-dark"
                  style={{ backgroundImage: `url(${cat.image})` }}
                  whileHover={{ scale: 1.08 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
                  <h3 className="font-heading text-xl md:text-2xl font-semibold text-white mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-white/60 text-xs tracking-wider uppercase">
                    {cat.productCount} Products
                  </p>
                  <div className="mt-3 flex items-center gap-1 text-accent text-xs font-semibold tracking-wider uppercase opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    Explore
                    <HiOutlineArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}

// ─── Featured Products ─────────────────────────────────────────

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getFeaturedProducts();
        setProducts(data.slice(0, 8));
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Map product data to match ProductCard expected shape
  const mapProduct = (p) => ({
    ...p,
    image: p.images?.[0] || '/placeholder-product.jpg',
    isNew: p.tags?.includes('new-arrival'),
    isSale: p.discountPrice != null,
  });

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={staggerContainer}
      className="py-16 md:py-24 bg-surface-dark"
    >
      <div className="container-luxury">
        <SectionTitle
          title="Featured Collection"
          subtitle="Hand-picked pieces that define the ORVEN aesthetic — timeless, refined, and effortlessly stylish."
        />

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="skeleton aspect-product w-full" />
                <div className="skeleton h-3 w-2/3" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-3 w-1/3" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
          >
            {products.map((product) => (
              <motion.div key={product.id} variants={staggerItem}>
                <ProductCard product={mapProduct(product)} />
              </motion.div>
            ))}
          </motion.div>
        )}

        <motion.div variants={fadeInUp} className="text-center mt-12">
          <Link to="/shop">
            <Button variant="secondary" size="lg">
              View All Products
              <HiOutlineArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </motion.section>
  );
}

// ─── New Arrivals (Horizontal Scroll) ──────────────────────────

function NewArrivals() {
  const [products, setProducts] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getProducts({ tag: 'new-arrival' });
        setProducts(data || []);
      } catch {
        setProducts([]);
      }
    })();
  }, []);

  const mapProduct = (p) => ({
    ...p,
    image: p.images?.[0] || '/placeholder-product.jpg',
    isNew: true,
    isSale: p.discountPrice != null,
  });

  const scroll = (direction) => {
    if (scrollRef.current) {
      const amount = direction === 'left' ? -340 : 340;
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={staggerContainer}
      className="py-16 md:py-24 bg-surface"
    >
      <div className="container-luxury">
        <div className="flex items-end justify-between mb-12">
          <div>
            <motion.h2
              variants={fadeInUp}
              className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-primary"
            >
              New Arrivals
            </motion.h2>
            <div className="divider-accent !mx-0 mt-4" />
          </div>
          <motion.div variants={fadeInUp} className="hidden md:flex items-center gap-2">
            <button
              onClick={() => scroll('left')}
              className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all"
              aria-label="Scroll left"
            >
              <HiOutlineArrowLongRight className="w-5 h-5 rotate-180" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all"
              aria-label="Scroll right"
            >
              <HiOutlineArrowLongRight className="w-5 h-5" />
            </button>
          </motion.div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-4 md:gap-6 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="flex-shrink-0 w-[260px] sm:w-[280px] md:w-[300px] snap-start"
            >
              <ProductCard product={mapProduct(product)} />
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

// ─── Trust Factors ─────────────────────────────────────────────

const trustFactors = [
  {
    icon: HiOutlineShieldCheck,
    title: 'Premium Quality',
    description: 'Every piece is crafted from the finest materials, ensuring luxury you can feel.',
  },
  {
    icon: HiOutlineTruck,
    title: 'Fast Shipping',
    description: 'Free standard shipping on all orders. Express and overnight options available.',
  },
  {
    icon: HiOutlineLockClosed,
    title: 'Secure Payments',
    description: 'Your data is protected with bank-level encryption and secure checkout.',
  },
  {
    icon: HiOutlineArrowPath,
    title: 'Easy Returns',
    description: '30-day hassle-free returns. Not satisfied? Send it back, no questions asked.',
  },
];

function TrustFactors() {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={staggerContainer}
      className="py-16 md:py-24 bg-primary text-white"
    >
      <div className="container-luxury">
        <motion.div
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10"
        >
          {trustFactors.map((item, i) => (
            <motion.div
              key={i}
              variants={staggerItem}
              className="text-center group"
            >
              <div className="w-16 h-16 mx-auto mb-5 rounded-full border border-white/20 flex items-center justify-center group-hover:border-accent group-hover:bg-accent/10 transition-all duration-300">
                <item.icon className="w-7 h-7 text-accent" />
              </div>
              <h3 className="font-heading text-xl font-semibold mb-2">
                {item.title}
              </h3>
              <p className="text-white/60 text-sm leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}

// ─── Testimonials ──────────────────────────────────────────────

function Testimonials() {
  const testimonials = demoTestimonials;

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={staggerContainer}
      className="py-16 md:py-24 bg-surface"
    >
      <div className="container-luxury">
        <SectionTitle
          title="What Our Customers Say"
          subtitle="Hear from the community that makes ORVEN WEARS more than just a brand."
        />

        <motion.div
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {testimonials.slice(0, 6).map((t) => (
            <motion.div
              key={t.id}
              variants={staggerItem}
              whileHover={{ y: -4 }}
              className="bg-white border border-border rounded-sm p-6 md:p-8 transition-shadow hover:shadow-medium"
            >
              {/* Stars */}
              <div className="flex items-center gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <HiStar
                    key={i}
                    className={`w-4 h-4 ${
                      i < t.rating ? 'text-accent' : 'text-border'
                    }`}
                  />
                ))}
              </div>

              {/* Quote */}
              <p className="text-text-secondary text-sm leading-relaxed mb-6 line-clamp-3">
                &ldquo;{t.text}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t border-border">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-heading text-lg font-semibold flex-shrink-0">
                  {t.avatarInitial}
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary">{t.name}</p>
                  <p className="text-xs text-text-muted">{t.location}</p>
                </div>
              </div>

              {/* Product */}
              {t.productPurchased && (
                <p className="mt-3 text-[11px] tracking-wider uppercase text-accent font-medium">
                  Purchased: {t.productPurchased}
                </p>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}

// ─── Newsletter ────────────────────────────────────────────────

function Newsletter() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail('');
      setTimeout(() => setSubmitted(false), 4000);
    }
  };

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={fadeInUp}
      className="py-20 md:py-28 bg-gradient-to-br from-secondary via-primary to-secondary relative overflow-hidden"
    >
      {/* Decorative gold accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container-luxury relative z-10 text-center">
        <motion.span
          variants={fadeInUp}
          className="inline-block text-accent text-xs tracking-[0.3em] uppercase font-semibold mb-4"
        >
          Stay Connected
        </motion.span>

        <motion.h2
          variants={fadeInUp}
          className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-white mb-4"
        >
          Join the ORVEN Family
        </motion.h2>

        <motion.p
          variants={fadeInUp}
          className="text-white/60 text-sm md:text-base max-w-lg mx-auto mb-10 leading-relaxed"
        >
          Subscribe for exclusive access to new drops, styling tips, and members-only offers.
          Be the first to know.
        </motion.p>

        <motion.form
          variants={fadeInUp}
          onSubmit={handleSubmit}
          className="max-w-md mx-auto flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="flex-1 px-5 py-3.5 bg-white/10 border border-white/20 rounded-sm text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-all"
          />
          <Button
            type="submit"
            variant="accent"
            size="md"
            className="flex-shrink-0"
          >
            {submitted ? 'Subscribed!' : 'Subscribe'}
          </Button>
        </motion.form>

        {submitted && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-accent text-sm mt-4"
          >
            Welcome to the family! Check your inbox for a special welcome gift.
          </motion.p>
        )}
      </div>
    </motion.section>
  );
}

// ─── Home Page ──────────────────────────────────────────────────

export default function Home() {
  return (
    <>
      <Helmet>
        <title>ORVEN WEARS — Elevate Your Style | Premium Fashion & Lifestyle</title>
        <meta
          name="description"
          content="Discover premium clothing and accessories at ORVEN WEARS. Timeless craftsmanship meets contemporary design. Shop the latest collections, new arrivals, and best sellers."
        />
        <meta property="og:title" content="ORVEN WEARS — Elevate Your Style" />
        <meta
          property="og:description"
          content="Premium fashion & lifestyle clothing brand. Timeless craftsmanship meets contemporary design."
        />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="/" />
      </Helmet>

      <HeroCarousel />
      <HomeSearchBar />
      <FeaturedCategories />
      <FeaturedProducts />
      <NewArrivals />
      <TrustFactors />
      <Testimonials />
      <Newsletter />
    </>
  );
}
