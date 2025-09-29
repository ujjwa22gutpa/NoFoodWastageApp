import React from 'react';
import { motion } from 'framer-motion';

/**
 * Footer Component
 * 
 * Professional footer with contact information, policy links, and social media.
 * Features:
 * - Contact information with icons
 * - Policy and legal links
 * - Social media icons with hover effects
 * - Responsive layout
 * - Smooth animations
 */

const Footer = () => {
  // Animation variants for footer sections
  const sectionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  // Social media links data
  const socialLinks = [
    {
      name: 'Facebook',
      icon: '📘',
      href: '#facebook',
      color: 'hover:text-blue-600'
    },
    {
      name: 'Twitter',
      icon: '🐦',
      href: '#twitter',
      color: 'hover:text-sky-500'
    },
    {
      name: 'Instagram',
      icon: '📸',
      href: '#instagram',
      color: 'hover:text-pink-500'
    },
    {
      name: 'LinkedIn',
      icon: '💼',
      href: '#linkedin',
      color: 'hover:text-blue-700'
    }
  ];

  // Contact information data
  const contactInfo = [
    {
      icon: '📧',
      label: 'Email',
      value: 'contact@foodconnect.org',
      href: 'mailto:contact@foodconnect.org'
    },
    {
      icon: '📞',
      label: 'Phone',
      value: '+91 98765 43210',
      href: 'tel:+919876543210'
    },
    {
      icon: '📍',
      label: 'Address',
      value: '123 Food Street, Mumbai, India',
      href: '#location'
    }
  ];

  // Policy links data
  const policyLinks = [
    { label: 'Privacy Policy', href: '#privacy' },
    { label: 'Terms of Service', href: '#terms' },
    { label: 'Cookie Policy', href: '#cookies' },
    { label: 'Refund Policy', href: '#refund' }
  ];

  return (
    <footer className="bg-gray-900 text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 text-6xl">🍽️</div>
        <div className="absolute top-20 right-20 text-4xl">🥗</div>
        <div className="absolute bottom-20 left-20 text-5xl">🍎</div>
        <div className="absolute bottom-10 right-10 text-3xl">🥕</div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Company Info Section */}
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-4"
          >
            <div className="flex items-center space-x-2">
              <div className="text-2xl">🍽️</div>
              <div className="text-xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                Food Connect
              </div>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              Connecting surplus food with those in need. Building a community 
              where no food goes to waste and no one goes hungry.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  className={`text-2xl transition-colors duration-200 ${social.color}`}
                  whileHover={{ scale: 1.2, y: -2 }}
                  whileTap={{ scale: 0.9 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  aria-label={`Follow us on ${social.name}`}
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Contact Information */}
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <h3 className="text-lg font-semibold text-green-400 mb-4">Contact Us</h3>
            <div className="space-y-3">
              {contactInfo.map((contact, index) => (
                <motion.a
                  key={contact.label}
                  href={contact.href}
                  className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200 group"
                  whileHover={{ x: 5 }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <span className="text-lg group-hover:scale-110 transition-transform duration-200">
                    {contact.icon}
                  </span>
                  <div>
                    <div className="text-xs text-gray-400">{contact.label}</div>
                    <div className="text-sm">{contact.value}</div>
                  </div>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            <h3 className="text-lg font-semibold text-green-400 mb-4">Quick Links</h3>
            <div className="space-y-2">
              {['About Us', 'How It Works', 'Success Stories', 'Blog', 'FAQ', 'Support'].map((link, index) => (
                <motion.a
                  key={link}
                  href={`#${link.toLowerCase().replace(' ', '-')}`}
                  className="block text-gray-300 hover:text-white transition-colors duration-200 text-sm"
                  whileHover={{ x: 5 }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {link}
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Legal & Policies */}
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="space-y-4"
          >
            <h3 className="text-lg font-semibold text-green-400 mb-4">Legal</h3>
            <div className="space-y-2">
              {policyLinks.map((policy, index) => (
                <motion.a
                  key={policy.label}
                  href={policy.href}
                  className="block text-gray-300 hover:text-white transition-colors duration-200 text-sm"
                  whileHover={{ x: 5 }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {policy.label}
                </motion.a>
              ))}
            </div>
            
            {/* Newsletter Signup */}
            <div className="mt-6 pt-4 border-t border-gray-700">
              <h4 className="text-sm font-medium text-green-400 mb-2">Stay Updated</h4>
              <div className="flex space-x-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-sm focus:outline-none focus:border-green-400 transition-colors duration-200"
                  aria-label="Email address for newsletter"
                />
                <motion.button
                  className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="Subscribe to newsletter"
                >
                  Subscribe
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          className="mt-12 pt-8 border-t border-gray-700 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8 }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              © 2025 Food Connect. All rights reserved. Made with ❤️ for a better world.
            </p>
            <div className="flex space-x-6 text-sm text-gray-400">
              <a href="#security" className="hover:text-white transition-colors duration-200">
                🔒 Secure
              </a>
              <a href="#verified" className="hover:text-white transition-colors duration-200">
                ✅ Verified
              </a>
              <a href="#support" className="hover:text-white transition-colors duration-200">
                🛠️ 24/7 Support
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;