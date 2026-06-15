import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { IoLogoWhatsapp, IoLogoInstagram, IoLogoFacebook } from 'react-icons/io5';
import { HiOutlineEnvelope, HiOutlineMapPin, HiOutlinePhone } from 'react-icons/hi2';
import { getSiteSettings } from '../../services/settingsService';

const shopLinks = [
  { name: 'Men', path: '/shop?category=mens-collection' },
  { name: 'Women', path: '/shop?category=womens-collection' },
  { name: 'New Arrivals', path: '/shop?category=new-arrivals' },
  { name: 'Sale', path: '/shop?category=sale' },
];

const supportLinks = [
  { name: 'Track Order', path: '/track-order', clickable: true },
  { name: 'Shipping Info', path: '#', clickable: false },
  { name: 'Returns & Exchange', path: '#', clickable: false },
  { name: 'FAQ', path: '#', clickable: false },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const [social, setSocial] = useState({
    instagram: '',
    facebook: '',
    twitter: '',
    tiktok: '',
  });
  const [whatsapp, setWhatsapp] = useState({
    number: '923001234567',
  });
  const [general, setGeneral] = useState({
    siteName: 'ORVEN WEARS',
    phone: '+92 300 123 4567',
    email: 'hello@orvenwears.com',
    address: 'Lahore, Pakistan',
  });

  useEffect(() => {
    async function loadFooterSettings() {
      try {
        const [socData, waData, genData] = await Promise.all([
          getSiteSettings('social'),
          getSiteSettings('whatsapp'),
          getSiteSettings('general'),
        ]);
        setSocial(socData);
        setWhatsapp(waData);
        setGeneral(genData);
      } catch (err) {
        console.error('Error loading footer settings:', err);
      }
    }
    loadFooterSettings();
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setIsSubscribed(true);
      setEmail('');
      setTimeout(() => setIsSubscribed(false), 4000);
    }
  };

  const activeSocialLinks = [
    {
      name: 'WhatsApp',
      icon: IoLogoWhatsapp,
      url: `https://wa.me/${whatsapp.number || '923001234567'}`,
      color: 'hover:text-[#25D366]',
    },
    {
      name: 'Instagram',
      icon: IoLogoInstagram,
      url: social.instagram || 'https://instagram.com/orvenwears',
      color: 'hover:text-[#E4405F]',
    },
    {
      name: 'Facebook',
      icon: IoLogoFacebook,
      url: social.facebook || 'https://facebook.com/orvenwears',
      color: 'hover:text-[#1877F2]',
    },
  ];

  const companyLinks = [
    { name: 'About Us', path: '/about', external: false },
    { name: 'Contact', path: `https://wa.me/${whatsapp.number || '923001234567'}`, external: true },
  ];

  return (
    <footer className="bg-secondary text-text-inverse">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="container-luxury py-14 md:py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-xl mx-auto text-center"
          >
            <h3 className="font-heading text-2xl md:text-3xl font-semibold tracking-wide mb-2">
              Stay in the Loop
            </h3>
            <p className="text-white/60 text-sm mb-6">
              Subscribe to receive updates on new arrivals, exclusive offers, and styling tips.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-0">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-1 px-4 py-3 bg-white/10 border border-white/20 text-white placeholder:text-white/40 text-sm focus:outline-none focus:border-accent transition-colors rounded-l-md"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="px-6 py-3 bg-accent text-white text-sm font-semibold tracking-wider uppercase hover:bg-accent-light transition-colors rounded-r-md whitespace-nowrap"
              >
                {isSubscribed ? 'Subscribed ✓' : 'Subscribe'}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Main Footer */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="container-luxury py-14 md:py-16"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Brand Column */}
          <motion.div variants={itemVariants} className="lg:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <span className="font-heading text-2xl font-semibold tracking-[0.2em] uppercase text-white">
                ORVEN
              </span>
              <span className="block text-[9px] tracking-[0.4em] uppercase text-white/50 font-light -mt-1">
                Wears
              </span>
            </Link>
            <p className="text-white/50 text-sm leading-relaxed mb-6">
              Elevate your style with premium fashion crafted for the modern individual. Quality fabrics, timeless design.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {activeSocialLinks.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.15, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className={`w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/70 transition-colors duration-300 ${social.color}`}
                  aria-label={social.name}
                >
                  <social.icon className="w-4.5 h-4.5" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Shop Links */}
          <motion.div variants={itemVariants}>
            <h4 className="font-heading text-lg font-semibold tracking-wide mb-5 text-accent">
              Shop
            </h4>
            <ul className="space-y-3">
              {shopLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-white/50 text-sm hover:text-accent hover:pl-1 transition-all duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Company Links */}
          <motion.div variants={itemVariants}>
            <h4 className="font-heading text-lg font-semibold tracking-wide mb-5 text-accent">
              Company
            </h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  {link.external ? (
                    <a
                      href={link.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/50 text-sm hover:text-accent hover:pl-1 transition-all duration-300"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      to={link.path}
                      className="text-white/50 text-sm hover:text-accent hover:pl-1 transition-all duration-300"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Support Links */}
          <motion.div variants={itemVariants}>
            <h4 className="font-heading text-lg font-semibold tracking-wide mb-5 text-accent">
              Support
            </h4>
            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link.name}>
                  {link.clickable ? (
                    <Link
                      to={link.path}
                      className="text-white/50 text-sm hover:text-accent hover:pl-1 transition-all duration-300"
                    >
                      {link.name}
                    </Link>
                  ) : (
                    <span className="text-white/30 text-sm cursor-default select-none transition-all">
                      {link.name}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact Info */}
          <motion.div variants={itemVariants}>
            <h4 className="font-heading text-lg font-semibold tracking-wide mb-5 text-accent">
              Get in Touch
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <HiOutlineMapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span className="text-white/50 text-sm">
                  {general.address || 'Lahore, Pakistan'}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <HiOutlinePhone className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <a
                  href={`tel:${general.phone || '+923001234567'}`}
                  className="text-white/50 text-sm hover:text-accent transition-colors"
                >
                  {general.phone || '+92 300 123 4567'}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <HiOutlineEnvelope className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <a
                  href={`mailto:${general.email || 'hello@orvenwears.com'}`}
                  className="text-white/50 text-sm hover:text-accent transition-colors"
                >
                  {general.email || 'hello@orvenwears.com'}
                </a>
              </li>
            </ul>
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container-luxury py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-xs tracking-wide">
            © {new Date().getFullYear()} ORVEN WEARS. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              to="/privacy"
              className="text-white/40 text-xs hover:text-accent transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="text-white/40 text-xs hover:text-accent transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
