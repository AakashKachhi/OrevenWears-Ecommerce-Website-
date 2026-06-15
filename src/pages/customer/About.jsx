import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  HiOutlineSparkles,
  HiOutlineGlobeAlt,
  HiOutlineHeart,
  HiOutlineLightBulb,
  HiOutlineCube,
  HiOutlineShieldCheck,
  HiOutlineChatBubbleLeftRight,
  HiOutlineTruck,
  HiOutlineCheckBadge,
} from 'react-icons/hi2';

/* ───────── Framer Motion helpers ───────── */
const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.5 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: 'easeOut' },
};

const fadeLeft = {
  initial: { opacity: 0, x: -40 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: 'easeOut' },
};

const fadeRight = {
  initial: { opacity: 0, x: 40 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: 'easeOut' },
};

const stagger = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true },
  transition: { staggerChildren: 0.15 },
};

const staggerChild = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5 },
};

/* ═══════════════════════════════════════════
   ABOUT PAGE
   ═══════════════════════════════════════════ */
export default function About() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate">
      <Helmet>
        <title>About Us | ORVEN WEARS — Elevate Your Style</title>
        <meta
          name="description"
          content="Discover the story behind ORVEN WEARS — a premium fashion brand dedicated to quality craftsmanship, sustainable fashion, and elevating everyday style."
        />
      </Helmet>

      {/* ═══ HERO ═══ */}
      <section className="relative h-[50vh] md:h-[60vh] flex items-center justify-center overflow-hidden bg-secondary">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div
            className="w-full h-full"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.05) 35px, rgba(255,255,255,.05) 70px)',
            }}
          />
        </div>

        <div className="relative z-10 text-center px-6">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '60px' }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="h-0.5 bg-accent mx-auto mb-6"
          />
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-heading text-4xl md:text-6xl lg:text-7xl font-semibold text-white mb-4"
          >
            About <span className="text-gradient-gold">ORVEN WEARS</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto font-light"
          >
            Where timeless craftsmanship meets contemporary design
          </motion.p>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '60px' }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="h-0.5 bg-accent mx-auto mt-6"
          />
        </div>
      </section>

      {/* ═══ OUR STORY ═══ */}
      <section className="py-20 md:py-28">
        <div className="container-luxury">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Image */}
            <motion.div {...fadeLeft}>
              <div className="relative">
                <div className="aspect-[4/5] bg-surface-dark rounded-sm overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-br from-secondary via-secondary/80 to-accent/20 flex items-center justify-center">
                    <span className="font-heading text-6xl md:text-8xl text-white/10 font-bold tracking-widest">
                      OW
                    </span>
                  </div>
                </div>
                {/* Decorative accent block */}
                <div className="absolute -bottom-4 -right-4 w-32 h-32 border-2 border-accent rounded-sm -z-10" />
              </div>
            </motion.div>

            {/* Content */}
            <motion.div {...fadeRight}>
              <span className="text-[11px] tracking-[0.3em] uppercase text-accent font-semibold">
                Our Story
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mt-3 mb-6">
                Born from a Passion for Exceptional Clothing
              </h2>
              <div className="space-y-4 text-text-secondary leading-relaxed">
                <p>
                  ORVEN WEARS was founded with a singular vision: to create clothing that
                  doesn't just look exceptional — it <em>feels</em> exceptional. In a world of
                  fast fashion and fleeting trends, we chose a different path. A path of
                  deliberate design, premium materials, and meticulous craftsmanship.
                </p>
                <p>
                  Our journey began with a simple question: <em>"What would it take to make the
                  perfect wardrobe staple?"</em> The answer led us to source the finest fabrics
                  from around the world — Pima cotton from Peru, Egyptian cotton from the Nile
                  Delta, organic textiles from Japan — and partner with artisan manufacturers
                  who share our obsession with detail.
                </p>
                <p>
                  Every stitch, every seam, every button is a decision we've considered
                  carefully. Because we believe that when you put on an ORVEN piece, you should
                  feel the difference from the very first moment. That's not luxury for
                  luxury's sake — that's respect for the people who wear our clothes.
                </p>
              </div>
              <div className="flex items-center gap-8 mt-8">
                <div>
                  <span className="block font-heading text-3xl font-bold text-accent">5K+</span>
                  <span className="text-xs tracking-wider text-text-muted uppercase">Happy Customers</span>
                </div>
                <div className="w-px h-12 bg-border" />
                <div>
                  <span className="block font-heading text-3xl font-bold text-accent">50+</span>
                  <span className="text-xs tracking-wider text-text-muted uppercase">Premium Styles</span>
                </div>
                <div className="w-px h-12 bg-border" />
                <div>
                  <span className="block font-heading text-3xl font-bold text-accent">4.8</span>
                  <span className="text-xs tracking-wider text-text-muted uppercase">Avg Rating</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ MISSION & VISION ═══ */}
      <section className="bg-surface-dark py-20 md:py-28">
        <div className="container-luxury">
          <motion.div {...fadeUp} className="text-center mb-14">
            <span className="text-[11px] tracking-[0.3em] uppercase text-accent font-semibold">
              What Drives Us
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mt-3">
              Mission & Vision
            </h2>
            <div className="divider-accent" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Mission */}
            <motion.div
              {...fadeUp}
              className="bg-white rounded-sm p-8 md:p-10 border border-border hover:shadow-medium transition-shadow duration-500"
            >
              <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mb-6">
                <HiOutlineCheckBadge className="w-7 h-7 text-accent" />
              </div>
              <h3 className="font-heading text-2xl font-semibold text-primary mb-4">
                Our Mission
              </h3>
              <p className="text-text-secondary leading-relaxed">
                To redefine everyday fashion by delivering premium-quality clothing that
                combines timeless design with modern comfort — making luxury accessible
                without compromising on craftsmanship. We strive to make every person who
                wears ORVEN feel confident, refined, and effortlessly stylish.
              </p>
            </motion.div>

            {/* Vision */}
            <motion.div
              {...fadeUp}
              className="bg-white rounded-sm p-8 md:p-10 border border-border hover:shadow-medium transition-shadow duration-500"
            >
              <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mb-6">
                <HiOutlineGlobeAlt className="w-7 h-7 text-accent" />
              </div>
              <h3 className="font-heading text-2xl font-semibold text-primary mb-4">
                Our Vision
              </h3>
              <p className="text-text-secondary leading-relaxed">
                To become the most trusted premium fashion brand for the modern generation
                — recognized globally for quality, sustainability, and an unwavering
                commitment to customer experience. We envision a world where great style
                and ethical responsibility go hand in hand.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ VALUES ═══ */}
      <section className="py-20 md:py-28">
        <div className="container-luxury">
          <motion.div {...fadeUp} className="text-center mb-14">
            <span className="text-[11px] tracking-[0.3em] uppercase text-accent font-semibold">
              What We Stand For
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mt-3">
              Our Core Values
            </h2>
            <div className="divider-accent" />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <HiOutlineSparkles className="w-7 h-7" />,
                title: 'Quality Craftsmanship',
                description:
                  'Every piece is meticulously crafted with premium materials and attention to detail that transcends ordinary fashion.',
              },
              {
                icon: <HiOutlineGlobeAlt className="w-7 h-7" />,
                title: 'Sustainable Fashion',
                description:
                  'We prioritize eco-friendly fabrics, ethical manufacturing, and packaging that respects our planet for future generations.',
              },
              {
                icon: <HiOutlineHeart className="w-7 h-7" />,
                title: 'Customer First',
                description:
                  'Your satisfaction is our obsession. From shopping experience to unboxing, every touchpoint is designed with you in mind.',
              },
              {
                icon: <HiOutlineLightBulb className="w-7 h-7" />,
                title: 'Innovation',
                description:
                  "We blend traditional techniques with modern technology to create clothing that's both timeless and forward-thinking.",
              },
            ].map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="group text-center p-8 bg-white border border-border rounded-sm hover:shadow-medium hover:border-accent/30 transition-all duration-500"
              >
                <div className="w-16 h-16 mx-auto rounded-full bg-surface-dark flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all duration-500 mb-5">
                  {value.icon}
                </div>
                <h3 className="font-heading text-xl font-semibold text-primary mb-3">
                  {value.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ WAREHOUSE & PACKAGING ═══ */}
      <section className="bg-secondary text-white py-20 md:py-28">
        <div className="container-luxury">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Content */}
            <motion.div {...fadeLeft}>
              <span className="text-[11px] tracking-[0.3em] uppercase text-accent font-semibold">
                Behind the Scenes
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-white mt-3 mb-6">
                Warehouse & Premium Packaging
              </h2>
              <div className="space-y-4 text-white/70 leading-relaxed">
                <p>
                  Our state-of-the-art warehouse is designed for precision. Every order is
                  carefully inspected, hand-folded, and wrapped in our signature packaging
                  before it reaches your doorstep.
                </p>
                <p>
                  We believe the unboxing experience is an extension of the brand. Each
                  order arrives in our custom matte-black box with gold foil branding,
                  wrapped in acid-free tissue paper, and sealed with our embossed sticker.
                  A hand-written thank-you note accompanies every package because we believe
                  every customer deserves to feel special.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 mt-8">
                {[
                  { icon: <HiOutlineCube className="w-5 h-5" />, text: 'Premium Matte-Black Packaging' },
                  { icon: <HiOutlineShieldCheck className="w-5 h-5" />, text: 'Quality Inspected' },
                  { icon: <HiOutlineTruck className="w-5 h-5" />, text: 'Fast & Careful Dispatch' },
                  { icon: <HiOutlineCheckBadge className="w-5 h-5" />, text: 'Hand-Written Thank You Note' },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-3">
                    <span className="text-accent mt-0.5">{item.icon}</span>
                    <span className="text-sm text-white/80">{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Visual */}
            <motion.div {...fadeRight}>
              <div className="relative">
                <div className="aspect-square bg-white/5 rounded-sm overflow-hidden flex items-center justify-center">
                  <div className="text-center">
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <HiOutlineCube className="w-24 h-24 text-accent/30 mx-auto mb-4" />
                    </motion.div>
                    <p className="text-white/20 font-heading text-xl">Premium Packaging</p>
                  </div>
                </div>
                <div className="absolute -top-4 -left-4 w-20 h-20 border-2 border-accent/30 rounded-sm" />
                <div className="absolute -bottom-4 -right-4 w-20 h-20 border-2 border-accent/30 rounded-sm" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ SUPPORT TEAM ═══ */}
      <section className="py-20 md:py-28">
        <div className="container-luxury">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Visual */}
            <motion.div {...fadeLeft} className="order-2 lg:order-1">
              <div className="relative">
                <div className="aspect-[4/3] bg-surface-dark rounded-sm overflow-hidden flex items-center justify-center">
                  <div className="text-center">
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <HiOutlineChatBubbleLeftRight className="w-24 h-24 text-accent/20 mx-auto mb-4" />
                    </motion.div>
                    <p className="text-text-muted font-heading text-xl">Always Here For You</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Content */}
            <motion.div {...fadeRight} className="order-1 lg:order-2">
              <span className="text-[11px] tracking-[0.3em] uppercase text-accent font-semibold">
                We're Here to Help
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mt-3 mb-6">
                Dedicated Support Team
              </h2>
              <div className="space-y-4 text-text-secondary leading-relaxed">
                <p>
                  Our customer support team is more than a help desk — they're your personal
                  style advisors. Whether you need help with sizing, styling recommendations,
                  or order tracking, our team is available around the clock to ensure your
                  experience is nothing short of extraordinary.
                </p>
                <p>
                  We respond to every inquiry within hours, not days. Because when you invest
                  in premium clothing, you deserve premium service. Reach us via WhatsApp,
                  email, or phone — however you prefer to connect, we're there.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 mt-8">
                <div className="flex items-center gap-3 bg-surface-dark px-5 py-3 rounded-sm">
                  <span className="text-accent text-xl">💬</span>
                  <div>
                    <span className="block text-xs text-text-muted">WhatsApp</span>
                    <span className="text-sm font-semibold text-primary">24/7 Support</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-surface-dark px-5 py-3 rounded-sm">
                  <span className="text-accent text-xl">📧</span>
                  <div>
                    <span className="block text-xs text-text-muted">Email</span>
                    <span className="text-sm font-semibold text-primary">Quick Response</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-surface-dark px-5 py-3 rounded-sm">
                  <span className="text-accent text-xl">📞</span>
                  <div>
                    <span className="block text-xs text-text-muted">Phone</span>
                    <span className="text-sm font-semibold text-primary">Mon–Sat</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ CTA BANNER ═══ */}
      <section className="bg-accent py-16 md:py-20">
        <div className="container-luxury text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-white mb-4">
              Ready to Elevate Your Style?
            </h2>
            <p className="text-white/80 mb-8 max-w-lg mx-auto">
              Explore our curated collection of premium clothing designed for those who
              appreciate the finer things in life.
            </p>
            <a href="/shop">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-2 px-10 py-4 bg-white text-primary font-semibold text-sm tracking-widest uppercase rounded-sm hover:bg-surface-dark transition-colors cursor-pointer"
              >
                Shop Now
              </motion.button>
            </a>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}
