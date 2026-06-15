import { Link } from 'react-router';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#fafafa] px-4 py-16">
      <div className="max-w-xl w-full text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-[120px] sm:text-[180px] font-heading font-black leading-none text-[#1a1a1a] tracking-tighter">
            4<span className="text-[#C9A96E]">0</span>4
          </h1>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#1a1a1a]">
            Page Not Found
          </h2>
          <p className="text-base text-[#666] max-w-md mx-auto">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="pt-6"
        >
          <Link
            to="/"
            className="inline-flex items-center justify-center px-8 py-3.5 bg-[#1a1a1a] text-white text-sm font-semibold tracking-widest uppercase hover:bg-[#C9A96E] transition-colors duration-300 rounded-none group"
          >
            <span>Return to Home</span>
            <svg 
              className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
