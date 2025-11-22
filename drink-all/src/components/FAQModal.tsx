import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/terms-modal.css';
import { FiX, FiHelpCircle, FiChevronDown, FiChevronUp } from 'react-icons/fi';

interface FAQModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FAQItem {
  question: string;
  answer: string | React.ReactNode;
}

const FAQModal: React.FC<FAQModalProps> = ({ isOpen, onClose }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs: FAQItem[] = [
    {
      question: "Do I need to be 18 years old to order from DrinkAll?",
      answer: "Yes, you must be at least 18 years old to purchase alcoholic beverages in the Philippines. During registration, you'll need to provide your date of birth and upload a government-issued ID (such as a driver's license, passport, or UMID) for age verification. Our system automatically calculates your age to ensure compliance with Philippine law (RA 10351)."
    },
    {
      question: "What areas do you deliver to in the Philippines?",
      answer: (
        <>
          <p>We deliver nationwide across the Philippines! Shipping fees vary by region:</p>
          <ul>
            <li><strong>Luzon:</strong> ₱100</li>
            <li><strong>Visayas:</strong> ₱200</li>
            <li><strong>Mindanao:</strong> ₱250</li>
          </ul>
          <p>Delivery times typically range from 3-7 business days depending on your location. You can track your order in real-time through your account dashboard using our AfterShip integration.</p>
        </>
      )
    },
    {
      question: "What payment methods do you accept?",
      answer: (
        <>
          <p>We offer two convenient payment options:</p>
          <ul>
            <li><strong>Cash on Delivery (COD):</strong> Pay with cash when your order arrives. Available for all delivery areas.</li>
            <li><strong>Card Payment via Stripe:</strong> Pay securely online using Visa, Mastercard, or American Express. All card payments are processed through Stripe, a PCI DSS Level 1 certified payment processor.</li>
          </ul>
          <p>We do not store your complete credit card information on our servers for your security. All card transactions are encrypted with HTTPS/TLS.</p>
        </>
      )
    },
    {
      question: "Is my personal information safe?",
      answer: "Absolutely! We take data security very seriously. Your passwords are encrypted using bcrypt hashing (10 salt rounds), and we use JWT (JSON Web Tokens) for secure authentication. All data transmission is encrypted with HTTPS/TLS, and we comply with the Philippine Data Privacy Act (RA 10173). Your ID card images are stored securely on Cloudinary with access controls. We never share your personal information with third parties except for essential service providers (payment processing, shipping, etc.)."
    },
    {
      question: "How do I track my order?",
      answer: "You can track your order in real-time by logging into your account and visiting the 'My Purchases' or 'My Orders' section. We use AfterShip integration to provide live tracking updates from the moment your order is shipped until it reaches your doorstep. You'll be able to see the current status and delivery progress directly in your dashboard."
    },
    {
      question: "What is your return and refund policy?",
      answer: (
        <>
          <p>We want you to be completely satisfied with your purchase. Here's our policy:</p>
          <ul>
            <li><strong>Damaged Products:</strong> If you receive a damaged product, contact us within 48 hours with photos. We'll arrange for a replacement or full refund.</li>
            <li><strong>Wrong Items:</strong> If you receive the wrong product, we'll replace it at no additional cost.</li>
            <li><strong>Quality Issues:</strong> If the product quality doesn't meet your expectations, contact us within 7 days for a resolution.</li>
            <li><strong>Change of Mind:</strong> Due to the nature of alcoholic beverages, we cannot accept returns for opened bottles. Unopened items may be returned within 7 days in original packaging.</li>
          </ul>
          <p>Refunds are processed within 5-10 business days and will be returned to your original payment method.</p>
        </>
      )
    },
    {
      question: "Can I cancel or modify my order?",
      answer: "You can cancel or modify your order within 2 hours of placing it by contacting our customer support at drinkallwineandliquor@gmail.com or calling +639995431650. Once your order is being prepared for shipment, we cannot make changes. However, you may refuse delivery and we'll process a refund (minus shipping fees)."
    },
    {
      question: "Do you offer gift wrapping or special packaging?",
      answer: "Yes! We offer premium gift wrapping services for special occasions. You can add gift wrapping during checkout for an additional fee. We also include a personalized gift message if you'd like. All our products are packaged securely to prevent damage during shipping, with extra care for fragile bottles."
    },
    {
      question: "How long does delivery take?",
      answer: "Standard delivery times are 3-7 business days depending on your location. Metro Manila and nearby areas typically receive orders within 3-4 days, while provincial deliveries may take 5-7 days. You'll receive email updates at every stage: order confirmation, order processing, shipped, and delivered. Expedited shipping options may be available for certain areas."
    },
    {
      question: "What if I'm not home during delivery?",
      answer: "Our delivery partners will attempt delivery 2-3 times. If you're not available, they'll leave a notice with instructions for rescheduling or arranging pickup. You can also provide delivery instructions during checkout (e.g., 'leave with security guard' or 'call before delivery'). Please note that someone 18 years or older must be present to receive alcoholic beverage deliveries."
    },
    {
      question: "Do you offer bulk or corporate orders?",
      answer: "Yes! We welcome bulk orders for events, corporate gifts, restaurants, and bars. For orders of 10+ bottles or corporate inquiries, please contact us at drinkallwineandliquor@gmail.com or call +639995431650. We can offer special pricing, customized packaging, and dedicated account management for business customers."
    },
    {
      question: "Are your products authentic?",
      answer: "Absolutely! We are a licensed importer and all our products are 100% authentic and sourced directly from authorized distributors and brand representatives. We guarantee the quality and authenticity of every bottle we sell. Each product comes with proper tax stamps and certifications as required by Philippine law."
    },
    {
      question: "How do I create an account?",
      answer: "Click the 'Sign Up' button in the header and fill in your details: name, email, password, date of birth and contact number. You'll need to upload a government-issued ID for age verification. Delivery addresses are added during checkout. After submitting, check your email for a verification link (valid for 24 hours). Once verified, you can start shopping immediately!"
    },
    {
      question: "I forgot my password. How do I reset it?",
      answer: "Click the 'Forgot Password?' link on the login form. Enter your registered email address and we'll send you a password reset link. For security reasons, this link expires after 24 hours. If you don't receive the email, check your spam folder or contact support."
    },
    {
      question: "Can I shop without creating an account?",
      answer: "Yes, you can browse our products and add items to your cart as a guest. However, you'll need to create an account to complete your purchase due to age verification requirements for alcoholic beverages. Creating an account also allows you to track orders, save your favorite products, and access exclusive member benefits."
    },
    {
      question: "Do you have a physical store?",
      answer: "Yes, we also have a physical store located at Unit 12 Millennium Commercial Center, Emilio Aguinaldo Highway Palico 3, Imus, Philippines. You can visit us anytime during our business hours - no appointment necessary! For inquiries, you can also call us at +63 (2) 9123-4567."
    },
    {
      question: "What are your customer service hours?",
      answer: "Our customer service team is available Monday to Saturday, 9:00 AM - 6:00 PM (GMT+8, Philippine Time). You can reach us via email at drinkallwineandliquor@gmail.com or call +63 (2) 9123-4567. We typically respond to emails within 24 hours during business days."
    },
    {
      question: "Do you offer recommendations or help choosing products?",
      answer: "Absolutely! Our team of liquor enthusiasts is happy to help you find the perfect bottle for any occasion. Whether you're looking for a smooth whiskey, a celebratory champagne, or a gift for a liquor lover, just reach out via email or phone. You can also check our blog for tasting notes, pairing suggestions, and product reviews."
    },
    {
      question: "Are there any promotions or loyalty programs?",
      answer: "Yes! We regularly offer promotions, seasonal discounts, and exclusive deals. Subscribe to our newsletter to be the first to know about special offers, new arrivals, and limited-time sales. We're also developing a loyalty rewards program where you can earn points on every purchase - stay tuned for updates!"
    },
    {
      question: "What happens if my ID verification is rejected?",
      answer: "If your ID verification is rejected, you'll receive an email explaining the reason (e.g., blurry image, expired ID, underage). You can re-upload a clearer photo or different government-issued ID. Make sure the ID is valid, clearly shows your photo and date of birth, and all corners are visible. If you continue to have issues, contact our support team for assistance."
    },
    {
      question: "How do you package bottles to prevent breakage?",
      answer: "We take extra care to ensure your bottles arrive safely! Each bottle is individually wrapped in bubble wrap, surrounded by protective foam or packing materials, and placed in a sturdy corrugated box. Fragile items are clearly marked on the outside. In the rare event of breakage during shipping, please contact us immediately with photos for a replacement or refund."
    },
    {
      question: "Can I order for delivery to a different address?",
      answer: "Yes! During checkout, you can specify a different delivery address from your billing address. This is perfect for sending gifts or having orders delivered to your office. Just make sure someone 18 years or older will be available to receive the delivery."
    },
    {
      question: "Do you sell non-alcoholic beverages?",
      answer: "Currently, we specialize in premium alcoholic beverages including beer, wine, spirits, whiskey, vodka, rum, gin, tequila, and liqueurs. However, we're always expanding our product range based on customer demand. Subscribe to our newsletter to stay updated on new product categories!"
    },
    {
      question: "What if I receive a defective or incorrect product?",
      answer: "We sincerely apologize if this happens! Please contact us within 48 hours at drinkallwineandliquor@gmail.com with your order number and photos of the issue. We'll arrange for a replacement or full refund immediately, including any shipping costs. Customer satisfaction is our top priority."
    },
    {
      question: "Is it safe to upload my government ID?",
      answer: "Yes, it's completely safe. Your ID is uploaded securely over HTTPS encryption and stored on Cloudinary, a trusted cloud storage provider with enterprise-grade security. We only use your ID for age verification purposes and never share it with third parties. Your ID image is protected by access controls and complies with the Philippine Data Privacy Act (RA 10173)."
    },
    {
      question: "Can I cancel my account?",
      answer: "Yes, you can request account deletion by contacting us at drinkallwineandliquor@gmail.com. Please note that we're required to retain certain information (such as transaction records) for 5 years for accounting and tax purposes as mandated by law. All other personal data will be permanently deleted upon your request, in accordance with the Data Privacy Act."
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="terms-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="terms-modal-container"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="terms-modal-header">
              <div className="terms-header-content">
                <FiHelpCircle className="terms-header-icon" />
                <h2 className="terms-title">Frequently Asked Questions</h2>
              </div>
              <button className="terms-close-button" onClick={onClose} aria-label="Close">
                <FiX />
              </button>
            </div>

            <div className="terms-modal-body">
              <div className="terms-content">
                <div className="faq-intro">
                  <p>
                    Welcome to DrinkAll's FAQ section! Find answers to the most common questions about ordering, 
                    shipping, payments, and more. If you can't find what you're looking for, feel free to contact 
                    our customer support team.
                  </p>
                </div>

                <div className="faq-container">
                  {faqs.map((faq, index) => (
                    <motion.div
                      key={index}
                      className={`faq-item ${openIndex === index ? 'active' : ''}`}
                      initial={false}
                    >
                      <button
                        className="faq-question"
                        onClick={() => toggleFAQ(index)}
                        aria-expanded={openIndex === index}
                      >
                        <span className="faq-question-text">{faq.question}</span>
                        <span className="faq-icon">
                          {openIndex === index ? <FiChevronUp /> : <FiChevronDown />}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {openIndex === index && (
                          <motion.div
                            className="faq-answer"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                          >
                            <div className="faq-answer-content">
                              {typeof faq.answer === 'string' ? <p>{faq.answer}</p> : faq.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>

                <div className="faq-contact-section">
                  <h3>Still have questions?</h3>
                  <p>
                    Our customer support team is here to help! Reach out to us and we'll get back to you as soon as possible.
                  </p>
                  <div className="faq-contact-options">
                    <a href="mailto:drinkallwineandliquor@gmail.com" className="faq-contact-button">
                      Email Us
                    </a>
                    <a href="tel:+639995431650" className="faq-contact-button">
                      Call Us
                    </a>
                  </div>
                  <p className="faq-hours">
                    <strong>Customer Service Hours:</strong> Monday - Saturday, 9:00 AM - 6:00 PM (GMT+8)
                  </p>
                </div>
              </div>
            </div>

            <div className="terms-modal-footer">
              <div className="terms-footer-actions">
                <button className="terms-button terms-close-only" onClick={onClose}>
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FAQModal;
