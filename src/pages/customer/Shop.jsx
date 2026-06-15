import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  HiOutlineAdjustmentsHorizontal,
  HiOutlineXMark,
  HiOutlineChevronRight,
  HiOutlineSquares2X2,
  HiOutlineListBullet,
  HiOutlineMagnifyingGlass,
  HiOutlineFunnel,
  HiOutlineShoppingBag,
} from 'react-icons/hi2';

import ProductCard from '../../components/ui/ProductCard';
import Button from '../../components/ui/Button';
import { getProducts, getCategories } from '../../services/productService';
import { sortOptions } from '../../lib/demoData';

// ─── Animation Variants ────────────────────────────────────────

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

// ─── Constants ─────────────────────────────────────────────────

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const PRICE_RANGES = [
  { label: 'All Prices', value: null },
  { label: 'Under Rs. 50', value: [0, 50] },
  { label: 'Rs. 50 – Rs. 100', value: [50, 100] },
  { label: 'Rs. 100 – Rs. 150', value: [100, 150] },
  { label: 'Rs. 150 – Rs. 200', value: [150, 200] },
  { label: 'Over Rs. 200', value: [200, 999] },
];

// ─── Skeleton Loader ───────────────────────────────────────────

function ProductSkeleton({ view }) {
  if (view === 'list') {
    return (
      <div className="flex gap-4 p-4 border border-border rounded-sm">
        <div className="skeleton w-28 h-36 flex-shrink-0" />
        <div className="flex-1 space-y-3 py-2">
          <div className="skeleton h-3 w-1/4" />
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
          <div className="skeleton h-3 w-1/3" />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="skeleton aspect-product w-full" />
      <div className="skeleton h-3 w-2/3" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-3 w-1/3" />
    </div>
  );
}

// ─── No Products Found ────────────────────────────────────────

function EmptyState({ onClear }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-20 col-span-full"
    >
      <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-surface-dark flex items-center justify-center">
        <HiOutlineShoppingBag className="w-10 h-10 text-text-muted" />
      </div>
      <h3 className="font-heading text-2xl font-semibold text-primary mb-2">
        No Products Found
      </h3>
      <p className="text-text-secondary text-sm mb-6 max-w-sm mx-auto">
        We couldn&apos;t find any products matching your current filters. Try adjusting your
        search criteria or browse all products.
      </p>
      <Button variant="secondary" size="md" onClick={onClear}>
        Clear All Filters
      </Button>
    </motion.div>
  );
}

// ─── Filter Sidebar ────────────────────────────────────────────

function FilterSidebar({
  categories,
  selectedCategories,
  toggleCategory,
  selectedSizes,
  toggleSize,
  priceRange,
  setPriceRange,
  clearAll,
  totalActive,
}) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-xl font-semibold text-primary flex items-center gap-2">
          <HiOutlineFunnel className="w-5 h-5" />
          Filters
        </h3>
        {totalActive > 0 && (
          <button
            onClick={clearAll}
            className="text-xs text-accent font-semibold tracking-wider uppercase hover:underline"
          >
            Clear All ({totalActive})
          </button>
        )}
      </div>

      {/* Categories */}
      <div>
        <h4 className="text-xs tracking-widest uppercase font-semibold text-text-muted mb-4">
          Categories
        </h4>
        <div className="space-y-2.5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => toggleCategory(cat.slug)}
              className="flex items-center gap-3 w-full text-left cursor-pointer group"
              type="button"
            >
              <div
                className={`w-4.5 h-4.5 rounded-sm border-2 flex items-center justify-center transition-all ${
                  selectedCategories.includes(cat.slug)
                    ? 'bg-primary border-primary'
                    : 'border-border group-hover:border-text-muted'
                }`}
              >
                {selectedCategories.includes(cat.slug) && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className="text-sm text-text-secondary group-hover:text-primary transition-colors">
                {cat.name}
              </span>
              <span className="ml-auto text-xs text-text-muted">
                ({cat.productCount})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Sizes */}
      <div>
        <h4 className="text-xs tracking-widest uppercase font-semibold text-text-muted mb-4">
          Size
        </h4>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() => toggleSize(size)}
              className={`w-11 h-11 text-xs font-semibold tracking-wider rounded-sm border-2 transition-all ${
                selectedSizes.includes(size)
                  ? 'bg-primary border-primary text-white'
                  : 'border-border text-text-secondary hover:border-primary hover:text-primary'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-xs tracking-widest uppercase font-semibold text-text-muted mb-4">
          Price Range
        </h4>
        <div className="space-y-2">
          {PRICE_RANGES.map((range, i) => (
            <button
              key={i}
              onClick={() => setPriceRange(range.value)}
              className="flex items-center gap-3 w-full text-left cursor-pointer group"
              type="button"
            >
              <div
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                  JSON.stringify(priceRange) === JSON.stringify(range.value)
                    ? 'border-primary'
                    : 'border-border group-hover:border-text-muted'
                }`}
              >
                {JSON.stringify(priceRange) === JSON.stringify(range.value) && (
                  <div className="w-2 h-2 rounded-full bg-primary" />
                )}
              </div>
              <span className="text-sm text-text-secondary group-hover:text-primary transition-colors">
                {range.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Mobile Filter Drawer ──────────────────────────────────────

function MobileFilterDrawer({ isOpen, onClose, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
          {/* Drawer */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-white z-50 lg:hidden overflow-y-auto"
          >
            <div className="sticky top-0 bg-white border-b border-border px-6 py-4 flex items-center justify-between z-10">
              <h3 className="font-heading text-lg font-semibold">Filters</h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-surface-dark flex items-center justify-center transition-colors"
                aria-label="Close filters"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Shop Page ─────────────────────────────────────────────────

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ── State ─────────────────────────────────────────────
  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const firstLoad = useRef(true);

  // ── Read URL params ───────────────────────────────────
  const urlCategory = searchParams.get('category') || '';
  const urlSearch = searchParams.get('search') || '';
  const urlSort = searchParams.get('sort') || 'newest';
  const urlPrice = searchParams.get('price') || '';

  const [selectedCategories, setSelectedCategories] = useState(
    urlCategory ? urlCategory.split(',') : []
  );
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [priceRange, setPriceRange] = useState(
    urlPrice ? [Number(urlPrice.split('-')[0]), Number(urlPrice.split('-')[1])] : null
  );
  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [sortBy, setSortBy] = useState(urlSort);

  // ── Load categories once ──────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
      } catch {
        setCategories([]);
      }
    })();
  }, []);

  // ── Sync URL → state when URL params change externally
  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    setSelectedCategories(urlCategory ? urlCategory.split(',') : []);
    setSearchQuery(urlSearch);
    setSortBy(urlSort);
    setPriceRange(urlPrice ? [Number(urlPrice.split('-')[0]), Number(urlPrice.split('-')[1])] : null);
  }, [urlCategory, urlSearch, urlSort, urlPrice]);

  // ── Fetch products ────────────────────────────────────
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const filters = {
        sort: sortBy,
      };

      if (selectedCategories.length === 1) {
        filters.category = selectedCategories[0];
      }

      if (searchQuery.trim()) {
        filters.search = searchQuery.trim();
      }

      if (selectedSizes.length === 1) {
        filters.size = selectedSizes[0];
      }

      if (priceRange) {
        filters.priceRange = priceRange;
      }

      const { data, count } = await getProducts(filters);

      // Client-side multi-category & multi-size filtering
      let filtered = data || [];

      if (selectedCategories.length > 1) {
        filtered = filtered.filter((p) =>
          selectedCategories.some((slug) => {
            if (slug === 'new-arrivals') return p.tags?.includes('new-arrival');
            if (slug === 'best-sellers') return p.tags?.includes('best-seller');
            if (slug === 'sale') return p.discountPrice !== null;
            return p.categorySlug === slug;
          })
        );
      }

      if (selectedSizes.length > 1) {
        filtered = filtered.filter((p) =>
          p.sizes?.some(
            (s) => selectedSizes.includes(s.size) && s.stock > 0
          )
        );
      }

      setProducts(filtered);
      setTotalCount(filtered.length);
    } catch {
      setProducts([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [selectedCategories, selectedSizes, priceRange, searchQuery, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ── Update URL params ─────────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategories.length > 0) {
      params.set('category', selectedCategories.join(','));
    }
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (priceRange) params.set('price', `${priceRange[0]}-${priceRange[1]}`);

    setSearchParams(params, { replace: true });
  }, [selectedCategories, searchQuery, sortBy, priceRange, setSearchParams]);

  // ── Filter helpers ────────────────────────────────────
  const toggleCategory = (slug) => {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? [] : [slug]
    );
  };

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const totalActiveFilters =
    selectedCategories.length + selectedSizes.length + (priceRange ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedSizes([]);
    setPriceRange(null);
    setSearchQuery('');
    setSortBy('newest');
  };

  // ── Map product for ProductCard ───────────────────────
  const mapProduct = (p) => ({
    ...p,
    image: p.images?.[0] || '/placeholder-product.jpg',
    isNew: p.tags?.includes('new-arrival'),
    isSale: p.discountPrice != null,
  });

  // ── Search handler ────────────────────────────────────
  const handleSearch = (e) => {
    e.preventDefault();
    // Searching is reactive via useEffect
  };

  // ── Category label for breadcrumb ─────────────────────
  const activeCategoryName =
    selectedCategories.length === 1
      ? categories.find((c) => c.slug === selectedCategories[0])?.name
      : null;

  return (
    <>
      <Helmet>
        <title>
          {activeCategoryName
            ? `${activeCategoryName} — ORVEN WEARS`
            : 'Shop All — ORVEN WEARS'}
        </title>
        <meta
          name="description"
          content="Browse the complete ORVEN WEARS collection. Premium clothing, timeless design, exceptional quality. Filter by category, size, and price."
        />
        <link rel="canonical" href="/shop" />
      </Helmet>

      <div className="min-h-screen bg-surface">
        {/* ── Page Header ─────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-primary text-white py-12 md:py-16"
        >
          <div className="container-luxury">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs tracking-wider text-white/50 mb-4">
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <HiOutlineChevronRight className="w-3 h-3" />
              <span className="text-white">Shop</span>
              {activeCategoryName && (
                <>
                  <HiOutlineChevronRight className="w-3 h-3" />
                  <span className="text-accent">{activeCategoryName}</span>
                </>
              )}
            </nav>

            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold">
              {activeCategoryName || 'All Products'}
            </h1>
            {searchQuery && (
              <p className="mt-2 text-white/60 text-sm">
                Search results for &ldquo;{searchQuery}&rdquo;
              </p>
            )}
          </div>
        </motion.div>

        {/* ── Top Bar ─────────────────────────────────────── */}
        <div className="border-b border-border bg-white sticky top-0 z-30">
          <div className="container-luxury py-3 flex items-center justify-between gap-4">
            {/* Left: Filter button (mobile) + Result count */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden flex items-center gap-2 px-3 py-2 border border-border rounded-sm text-xs font-semibold tracking-wider uppercase hover:bg-surface-dark transition-colors"
              >
                <HiOutlineAdjustmentsHorizontal className="w-4 h-4" />
                Filters
                {totalActiveFilters > 0 && (
                  <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] flex items-center justify-center">
                    {totalActiveFilters}
                  </span>
                )}
              </button>

              <p className="text-sm text-text-muted hidden sm:block">
                <span className="font-semibold text-primary">{totalCount}</span>{' '}
                {totalCount === 1 ? 'product' : 'products'} found
              </p>
            </div>

            {/* Center: Search (desktop) */}
            <form
              onSubmit={handleSearch}
              className="hidden md:flex items-center flex-1 max-w-xs mx-4"
            >
              <div className="relative w-full">
                <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-sm focus:outline-none focus:border-accent transition-colors bg-surface-dark"
                />
              </div>
            </form>

            {/* Right: Sort + View toggles */}
            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-sm border border-border rounded-sm px-3 py-2 bg-white focus:outline-none focus:border-accent cursor-pointer"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <div className="hidden sm:flex items-center border border-border rounded-sm overflow-hidden">
                <button
                  onClick={() => setView('grid')}
                  className={`p-2 transition-colors ${
                    view === 'grid'
                      ? 'bg-primary text-white'
                      : 'text-text-muted hover:text-primary'
                  }`}
                  aria-label="Grid view"
                >
                  <HiOutlineSquares2X2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setView('list')}
                  className={`p-2 transition-colors ${
                    view === 'list'
                      ? 'bg-primary text-white'
                      : 'text-text-muted hover:text-primary'
                  }`}
                  aria-label="List view"
                >
                  <HiOutlineListBullet className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Content ────────────────────────────────── */}
        <div className="container-luxury py-8 md:py-12">
          <div className="flex gap-8 lg:gap-12">
            {/* Sidebar (Desktop) */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-[73px]">
                <FilterSidebar
                  categories={categories}
                  selectedCategories={selectedCategories}
                  toggleCategory={toggleCategory}
                  selectedSizes={selectedSizes}
                  toggleSize={toggleSize}
                  priceRange={priceRange}
                  setPriceRange={setPriceRange}
                  clearAll={clearAllFilters}
                  totalActive={totalActiveFilters}
                />
              </div>
            </aside>

            {/* Product Grid */}
            <main className="flex-1 min-w-0">
              {/* Active Filters Tags */}
              {totalActiveFilters > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap items-center gap-2 mb-6"
                >
                  {selectedCategories.map((slug) => {
                    const cat = categories.find((c) => c.slug === slug);
                    return (
                      <button
                        key={slug}
                        onClick={() => toggleCategory(slug)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-dark border border-border rounded-full text-xs font-medium hover:bg-primary hover:text-white hover:border-primary transition-all"
                      >
                        {cat?.name || slug}
                        <HiOutlineXMark className="w-3 h-3" />
                      </button>
                    );
                  })}
                  {selectedSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-dark border border-border rounded-full text-xs font-medium hover:bg-primary hover:text-white hover:border-primary transition-all"
                    >
                      Size: {size}
                      <HiOutlineXMark className="w-3 h-3" />
                    </button>
                  ))}
                  {priceRange && (
                    <button
                      onClick={() => setPriceRange(null)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-dark border border-border rounded-full text-xs font-medium hover:bg-primary hover:text-white hover:border-primary transition-all"
                    >
                      Rs. {priceRange[0]}–Rs. {priceRange[1]}
                      <HiOutlineXMark className="w-3 h-3" />
                    </button>
                  )}
                </motion.div>
              )}

              {/* Mobile result count */}
              <p className="text-sm text-text-muted sm:hidden mb-4">
                <span className="font-semibold text-primary">{totalCount}</span>{' '}
                {totalCount === 1 ? 'product' : 'products'} found
              </p>

              {/* Loading */}
              {loading ? (
                <div
                  className={
                    view === 'grid'
                      ? 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6'
                      : 'flex flex-col gap-4'
                  }
                >
                  {Array.from({ length: 8 }).map((_, i) => (
                    <ProductSkeleton key={i} view={view} />
                  ))}
                </div>
              ) : products.length === 0 ? (
                <EmptyState onClear={clearAllFilters} />
              ) : view === 'grid' ? (
                /* Grid View */
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={staggerContainer}
                  className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6"
                >
                  {products.map((product) => (
                    <motion.div key={product.id} variants={staggerItem}>
                      <ProductCard product={mapProduct(product)} />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                /* List View */
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={staggerContainer}
                  className="flex flex-col gap-4"
                >
                  {products.map((product) => (
                    <motion.div key={product.id} variants={staggerItem}>
                      <Link
                        to={`/product/${product.slug || product.id}`}
                        className="group flex gap-4 md:gap-6 p-4 border border-border rounded-sm hover:shadow-soft transition-all bg-white"
                      >
                        {/* Image */}
                        <div className="w-28 sm:w-36 md:w-44 flex-shrink-0 overflow-hidden rounded-sm bg-surface-dark">
                          <motion.img
                            src={product.images?.[0] || '/placeholder-product.jpg'}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-cover aspect-product"
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.4 }}
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 py-1 flex flex-col justify-between">
                          <div>
                            <p className="text-[11px] tracking-widest uppercase text-text-muted font-medium mb-1">
                              {product.category}
                            </p>
                            <h3 className="font-heading text-lg md:text-xl font-semibold text-primary group-hover:text-accent transition-colors mb-2">
                              {product.name}
                            </h3>
                            <p className="text-text-secondary text-sm line-clamp-2 hidden sm:block">
                              {product.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 mt-3">
                            {product.discountPrice ? (
                              <>
                                <span className="text-base font-semibold text-primary">
                                  Rs. {product.discountPrice.toLocaleString()}
                                </span>
                                <span className="text-sm text-text-muted line-through">
                                  Rs. {product.price.toLocaleString()}
                                </span>
                              </>
                            ) : (
                              <span className="text-base font-semibold text-primary">
                                Rs. {product.price?.toLocaleString()}
                              </span>
                            )}

                            {product.rating && (
                              <span className="text-xs text-text-muted ml-auto">
                                ★ {product.rating} ({product.reviewCount})
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <MobileFilterDrawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
      >
        <FilterSidebar
          categories={categories}
          selectedCategories={selectedCategories}
          toggleCategory={toggleCategory}
          selectedSizes={selectedSizes}
          toggleSize={toggleSize}
          priceRange={priceRange}
          setPriceRange={setPriceRange}
          clearAll={clearAllFilters}
          totalActive={totalActiveFilters}
        />
        <div className="mt-8 pt-6 border-t border-border">
          <Button
            fullWidth
            variant="primary"
            size="lg"
            onClick={() => setMobileFiltersOpen(false)}
          >
            Show {totalCount} {totalCount === 1 ? 'Result' : 'Results'}
          </Button>
        </div>
      </MobileFilterDrawer>
    </>
  );
}
