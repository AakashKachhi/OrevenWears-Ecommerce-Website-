import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';

const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.5 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-50px' },
  transition: { duration: 0.6, ease: 'easeOut' },
};

export default function Terms() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate">
      <Helmet>
        <title>Terms of Service | ORVEN WEARS</title>
        <meta
          name="description"
          content="Review the terms and conditions governing the use of the ORVEN WEARS website, orders, and payment terms."
        />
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
              Terms of Service
            </h1>
            <p className="text-white/60 text-base md:text-lg max-w-md mx-auto">
              Last updated: June 15, 2026
            </p>
          </motion.div>
        </div>
      </section>

      {/* ═══ CONTENT ═══ */}
      <section className="container-luxury py-16 md:py-24">
        <div className="max-w-3xl mx-auto prose prose-luxury text-text-secondary leading-relaxed space-y-10">
          
          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">1. Overview</h2>
            <p>
              This website is operated by ORVEN WEARS. Throughout the site, the terms “we”, “us” and “our” refer to ORVEN WEARS. ORVEN WEARS offers this website, including all information, tools and services available from this site to you, the user, conditioned upon your acceptance of all terms, conditions, policies and notices stated here.
            </p>
            <p>
              By visiting our site and/ or purchasing something from us, you engage in our “Service” and agree to be bound by the following terms and conditions (“Terms of Service”, “Terms”).
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">2. Online Store Terms</h2>
            <p>
              By agreeing to these Terms of Service, you represent that you are at least the age of majority in your state or province of residence, or that you are the age of majority in your state or province of residence and you have given us your consent to allow any of your minor dependents to use this site.
            </p>
            <p>
              You may not use our products for any illegal or unauthorized purpose nor may you, in the use of the Service, violate any laws in your jurisdiction (including but not limited to copyright laws).
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">3. Modifications to Prices & Services</h2>
            <p>
              Prices for our products are subject to change without notice. We reserve the right at any time to modify or discontinue the Service (or any part or content thereof) without notice at any time. We shall not be liable to you or to any third-party for any modification, price change, suspension or discontinuance of the Service.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">4. Accuracy of Billing & Account Information</h2>
            <p>
              We reserve the right to refuse any order you place with us. We may, in our sole discretion, limit or cancel quantities purchased per person, per household or per order. These restrictions may include orders placed by or under the same customer account, the same credit card, and/or orders that use the same billing and/or shipping address.
            </p>
            <p>
              You agree to provide current, complete and accurate purchase and account information for all purchases made at our store. You agree to promptly update your account and other information, including your email address and payment details, so that we can complete your transactions and contact you as needed.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">5. User Feedback & Submissions</h2>
            <p>
              If, at our request, you send certain specific submissions (for example contest entries) or without a request from us you send creative ideas, suggestions, proposals, plans, or other materials (collectively, 'comments'), you agree that we may, at any time, without restriction, edit, copy, publish, distribute, translate and otherwise use in any medium any comments that you forward to us.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">6. Governing Law</h2>
            <p>
              These Terms of Service and any separate agreements whereby we provide you Services shall be governed by and construed in accordance with the laws of Lahore, Pakistan.
            </p>
          </motion.div>
          
        </div>
      </section>
    </motion.div>
  );
}
