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

export default function Privacy() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate">
      <Helmet>
        <title>Privacy Policy | ORVEN WEARS</title>
        <meta
          name="description"
          content="Learn about how ORVEN WEARS collects, uses, and protects your personal information when you shop on our online storefront."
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
              Privacy Policy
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
            <h2 className="font-heading text-2xl font-semibold text-primary">1. Information We Collect</h2>
            <p>
              When you purchase something from our store, as part of the buying and selling process, we collect the personal information you give us such as your name, contact phone number, shipping address, and email address.
            </p>
            <p>
              When you browse our store, we also automatically receive your computer’s internet protocol (IP) address in order to provide us with information that helps us learn about your browser and operating system.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">2. Consent & Usage</h2>
            <h3 className="font-heading text-lg font-medium text-primary mt-4">How do you get my consent?</h3>
            <p>
              When you provide us with personal information to complete a transaction, verify your credit details, place an order, arrange for a delivery or return a purchase, we imply that you consent to our collecting it and using it for that specific reason only.
            </p>
            <p>
              If we ask for your personal information for a secondary reason, like marketing, we will either ask you directly for your expressed consent, or provide you with an opportunity to say no.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">3. Disclosure & Security</h2>
            <p>
              We may disclose your personal information if we are required by law to do so or if you violate our Terms of Service.
            </p>
            <p>
              To protect your personal information, we take reasonable precautions and follow industry best practices to make sure it is not inappropriately lost, misused, accessed, disclosed, altered or destroyed.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">4. Third-Party Services</h2>
            <p>
              In general, the third-party providers used by us will only collect, use and disclose your information to the extent necessary to allow them to perform the services they provide to us (such as payment processing and delivery logistics).
            </p>
            <p>
              However, certain third-party service providers, such as payment gateways, have their own privacy policies in respect to the information we are required to provide to them for your purchase-related transactions.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">5. Cookies</h2>
            <p>
              Here is a list of cookies that we use. We’ve listed them here so you can choose if you want to opt-out of cookies or not:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>_session_id:</strong> unique token, sessional, allows us to store information about your session (referrer, landing page, etc).</li>
              <li><strong>_cart_unique:</strong> unique token, persistent for 2 weeks, stores cart items details.</li>
              <li><strong>_secure_session_id:</strong> unique token, sessional, used for security.</li>
            </ul>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-primary">6. Changes to this Privacy Policy</h2>
            <p>
              We reserve the right to modify this privacy policy at any time, so please review it frequently. Changes and clarifications will take effect immediately upon their posting on the website. If we make material changes to this policy, we will notify you here that it has been updated.
            </p>
          </motion.div>
          
        </div>
      </section>
    </motion.div>
  );
}
