import { useState } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineHeart, HiHeart, HiOutlineShoppingBag } from 'react-icons/hi2';
import useCartStore from '../../store/cartStore';
import Badge from './Badge';

export default function ProductCard({ product }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const {
    id,
    name,
    price,
    discountPrice,
    image,
    category,
    isNew,
    isSale,
    slug,
  } = product;

  const discountPercent =
    discountPrice && price
      ? Math.round(((price - discountPrice) / price) * 100)
      : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted((prev) => !prev);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
    >
      <Link
        to={`/product/${slug || id}`}
        className="group block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Container */}
        <div className="relative aspect-product overflow-hidden rounded-sm bg-surface-dark mb-3">
          {/* Product Image */}
          <motion.img
            src={image}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover"
            animate={{ scale: isHovered ? 1.08 : 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {isNew && <Badge variant="accent">New</Badge>}
            {isSale && discountPercent > 0 && (
              <Badge variant="error">-{discountPercent}%</Badge>
            )}
          </div>

          {/* Wishlist Button */}
          <motion.button
            onClick={handleWishlist}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {isWishlisted ? (
              <HiHeart className="w-4.5 h-4.5 text-error" />
            ) : (
              <HiOutlineHeart className="w-4.5 h-4.5 text-primary" />
            )}
          </motion.button>

          {/* Add to Cart Overlay */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.25 }}
                className="absolute bottom-0 left-0 right-0 p-3 z-10"
              >
                <motion.button
                  onClick={handleAddToCart}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary/90 backdrop-blur-sm text-white text-xs font-semibold tracking-widest uppercase rounded-sm hover:bg-primary transition-colors"
                >
                  <HiOutlineShoppingBag className="w-4 h-4" />
                  Add to Cart
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Product Info */}
        <div className="space-y-1">
          {/* Category */}
          {category && (
            <p className="text-[11px] tracking-widest uppercase text-text-muted font-medium">
              {category}
            </p>
          )}

          {/* Name */}
          <h3 className="font-heading text-lg font-semibold text-primary line-clamp-1 group-hover:text-accent transition-colors duration-300">
            {name}
          </h3>

          {/* Price */}
          <div className="flex items-center gap-2">
            {discountPrice ? (
              <>
                <span className="text-sm font-semibold text-primary">
                  Rs. {discountPrice.toLocaleString()}
                </span>
                <span className="text-sm text-text-muted line-through">
                  Rs. {price.toLocaleString()}
                </span>
              </>
            ) : (
              <span className="text-sm font-semibold text-primary">
                Rs. {price?.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
