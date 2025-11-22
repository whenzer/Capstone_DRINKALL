import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/terms-modal.css';
import { FiX, FiShield, FiLock, FiEye, FiCheckCircle } from 'react-icons/fi';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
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
                <FiShield className="terms-header-icon" />
                <h2 className="terms-title">Privacy Policy</h2>
              </div>
              <button className="terms-close-button" onClick={onClose} aria-label="Close">
                <FiX />
              </button>
            </div>

            <div className="terms-modal-body">
              <div className="terms-content">
                {/* Last Updated */}
                <div className="terms-last-updated">
                  <FiEye className="update-icon" />
                  <span><strong>Last Updated:</strong> November 6, 2025</span>
                </div>

                {/* Introduction */}
                <section className="terms-section">
                  <h3>1. Introduction</h3>
                  <p>
                    At <strong>DrinkAll Wine and Liquor</strong> ("we," "us," or "our"), we are committed to protecting your 
                    privacy and ensuring the security of your personal information. This Privacy Policy explains how we 
                    collect, use, disclose, and safeguard your information when you use our website, mobile application, 
                    and services (collectively, the "Platform").
                  </p>
                  <p>
                    This Privacy Policy is governed by and complies with the <strong>Data Privacy Act of 2012 (Republic 
                    Act No. 10173)</strong> of the Philippines and its implementing rules and regulations.
                  </p>
                  <p>
                    By using our Platform, you consent to the collection and use of your information as described in this 
                    Privacy Policy. If you do not agree with our policies and practices, please do not use our Platform.
                  </p>
                </section>

                {/* Information We Collect */}
                <section className="terms-section highlight-section">
                  <h3>2. Information We Collect</h3>
                  <p>We collect several types of information from and about users of our Platform:</p>

                  <h4>2.1 Personal Information You Provide</h4>
                  <p>When you register for an account or place an order, we collect:</p>
                  <ul>
                    <li><strong>Identity Information:</strong> First name, middle name, last name, date of birth</li>
                    <li><strong>Contact Information:</strong> Email address, phone number, delivery address</li>
                    <li><strong>Account Credentials:</strong> Username (email) and encrypted password</li>
                    <li><strong>Age Verification:</strong> Government-issued ID card image (for alcoholic beverage purchases)</li>
                    <li><strong>Payment Information:</strong> For card payments, payment card details are processed securely via Stripe (we never store complete card information). For Cash on Delivery, no payment information is collected online.</li>
                    <li><strong>Order History:</strong> Products purchased, quantities, prices, delivery details, payment method used</li>
                  </ul>

                  <h4>2.2 Automatically Collected Information</h4>
                  <p>When you access our Platform, we automatically collect:</p>
                  <ul>
                    <li><strong>Device Information:</strong> IP address, browser type and version, operating system</li>
                    <li><strong>Usage Data:</strong> Pages viewed, time spent on pages, links clicked, search queries</li>
                    <li><strong>Shopping Behavior:</strong> Products viewed, items added to cart, checkout abandonment</li>
                    <li><strong>Location Data:</strong> General geographic location based on IP address</li>
                  </ul>

                  <h4>2.3 Information from Third Parties</h4>
                  <ul>
                    <li><strong>Payment Processors:</strong> Stripe provides payment confirmation and transaction details</li>
                    <li><strong>Shipping Partners:</strong> AfterShip provides delivery tracking and shipment status updates</li>
                    <li><strong>Email Service:</strong> Gmail (via Nodemailer) handles email verification and order notifications</li>
                  </ul>
                </section>

                {/* How We Use Your Information */}
                <section className="terms-section">
                  <h3>3. How We Use Your Information</h3>
                  <p>We use the information we collect for the following purposes:</p>

                  <h4>3.1 Account Management</h4>
                  <ul>
                    <li>Create and manage your user account</li>
                    <li>Verify your email address through email verification links (valid for 24 hours)</li>
                    <li>Authenticate your identity using JWT (JSON Web Tokens)</li>
                    <li>Calculate your age automatically from your date of birth for age verification</li>
                  </ul>

                  <h4>3.2 Age Verification & Compliance</h4>
                  <ul>
                    <li>Verify you are 18 years or older to purchase alcoholic beverages</li>
                    <li>Store your government-issued ID securely on Cloudinary cloud storage</li>
                    <li>Prevent underage sales as required by Philippine law (RA 10351)</li>
                  </ul>

                  <h4>3.3 Order Processing & Fulfillment</h4>
                  <ul>
                    <li>Process and fulfill your orders</li>
                    <li>Accept Cash on Delivery (COD) payments upon successful delivery</li>
                    <li>Process card payments securely through Stripe (PCI DSS Level 1 certified) for online transactions</li>
                    <li>Calculate shipping fees based on your location (Luzon: ₱100, Visayas: ₱200, Mindanao: ₱250)</li>
                    <li>Arrange delivery and track shipments via AfterShip integration</li>
                    <li>Send order confirmations, shipping notifications, and delivery updates</li>
                  </ul>

                  <h4>3.4 Communication</h4>
                  <ul>
                    <li>Send transactional emails (order confirmations, password resets, account verification)</li>
                    <li>Respond to your inquiries and customer support requests</li>
                    <li>Send promotional emails and newsletters (only if you subscribe)</li>
                  </ul>

                  <h4>3.5 Security & Fraud Prevention</h4>
                  <ul>
                    <li>Protect against unauthorized access and fraudulent transactions</li>
                    <li>Monitor and prevent security threats</li>
                    <li>Enforce our Terms & Conditions and detect violations</li>
                  </ul>

                  <h4>3.6 Platform Improvement</h4>
                  <ul>
                    <li>Analyze user behavior to improve our Platform and services</li>
                    <li>Develop new features and product recommendations</li>
                    <li>Optimize user experience and navigation</li>
                  </ul>
                </section>

                {/* How We Protect Your Information */}
                <section className="terms-section highlight-section">
                  <h3>4. How We Protect Your Information</h3>
                  
                  <div className="age-requirement-box">
                    <FiLock className="warning-icon" style={{ color: '#4cd964' }} />
                    <div>
                      <h4 style={{ color: '#4cd964' }}>Enterprise-Grade Security</h4>
                      <p>
                        We implement industry-standard security measures to protect your personal information from 
                        unauthorized access, disclosure, alteration, or destruction.
                      </p>
                    </div>
                  </div>

                  <h4>4.1 Password Security</h4>
                  <ul>
                    <li><strong>Bcrypt Hashing:</strong> All passwords are encrypted using bcrypt with salt rounds (10 iterations) before storage</li>
                    <li><strong>No Plain Text Storage:</strong> We never store passwords in plain text or reversible format</li>
                    <li><strong>One-Way Encryption:</strong> Even our administrators cannot see your actual password</li>
                  </ul>

                  <h4>4.2 Authentication & Session Management</h4>
                  <ul>
                    <li><strong>JWT Tokens:</strong> We use JSON Web Tokens for secure authentication</li>
                    <li><strong>Access Tokens:</strong> Short-lived tokens (15 minutes) for API access</li>
                    <li><strong>Refresh Tokens:</strong> Longer-lived tokens (7 days) stored in database for session renewal</li>
                    <li><strong>Token Verification:</strong> All protected routes require valid authentication tokens</li>
                  </ul>

                  <h4>4.3 Payment Security</h4>
                  <ul>
                    <li><strong>Cash on Delivery (COD):</strong> No online payment information required. Payment is collected securely by delivery personnel upon successful delivery.</li>
                    <li><strong>Stripe Integration:</strong> For card payments, all payment card data is processed by Stripe, a PCI DSS Level 1 certified payment processor</li>
                    <li><strong>No Card Storage:</strong> We never store your complete credit card information on our servers</li>
                    <li><strong>Encrypted Transmission:</strong> All card payment data is transmitted over HTTPS with TLS encryption</li>
                    <li><strong>Tokenization:</strong> Card details are tokenized by Stripe for secure processing</li>
                    <li><strong>Supported Cards:</strong> We accept Visa, Mastercard, and American Express for online card payments</li>
                  </ul>

                  <h4>4.4 Data Storage & Transmission</h4>
                  <ul>
                    <li><strong>MongoDB Atlas:</strong> User data stored in secure, encrypted MongoDB cloud database</li>
                    <li><strong>Cloudinary:</strong> ID card images stored on Cloudinary with secure URLs and access controls</li>
                    <li><strong>HTTPS Encryption:</strong> All data transmitted between your device and our servers uses SSL/TLS encryption</li>
                    <li><strong>Environment Variables:</strong> Sensitive API keys and secrets stored in environment variables, not in code</li>
                  </ul>

                  <h4>4.5 Access Controls</h4>
                  <ul>
                    <li><strong>Role-Based Access:</strong> User accounts separated into 'user' and 'admin' roles with different permissions</li>
                    <li><strong>Authentication Middleware:</strong> Protected routes require valid authentication before access</li>
                    <li><strong>Admin Verification:</strong> Admin actions require additional authentication layers</li>
                  </ul>
                </section>

                {/* Information Sharing */}
                <section className="terms-section">
                  <h3>5. How We Share Your Information</h3>
                  <p>We do not sell, rent, or trade your personal information to third parties. We only share your information in the following limited circumstances:</p>

                  <h4>5.1 Service Providers</h4>
                  <ul>
                    <li><strong>Stripe:</strong> Payment processing for card transactions (Visa, Mastercard, American Express) and refunds</li>
                    <li><strong>AfterShip:</strong> Shipment tracking and delivery notifications</li>
                    <li><strong>Cloudinary:</strong> ID card image storage and hosting</li>
                    <li><strong>Gmail (Nodemailer):</strong> Email delivery for verifications and notifications</li>
                    <li><strong>MongoDB Atlas:</strong> Database hosting and management</li>
                    <li><strong>Delivery Partners:</strong> Cash on Delivery (COD) payment collection upon successful delivery</li>
                  </ul>
                  <p>
                    These service providers are bound by contractual obligations to keep your information confidential and 
                    use it only for the purposes we specify.
                  </p>

                  <h4>5.2 Legal Requirements</h4>
                  <p>We may disclose your information if required by law or in response to:</p>
                  <ul>
                    <li>Court orders or legal processes</li>
                    <li>Government or regulatory requests</li>
                    <li>Law enforcement investigations</li>
                    <li>Protection of our rights, property, or safety</li>
                    <li>Prevention of fraud or illegal activities</li>
                  </ul>

                  <h4>5.3 Business Transfers</h4>
                  <p>
                    In the event of a merger, acquisition, or sale of assets, your information may be transferred to the 
                    acquiring entity. You will be notified of any such change via email.
                  </p>
                </section>

                {/* Data Retention */}
                <section className="terms-section">
                  <h3>6. Data Retention</h3>
                  <p>We retain your personal information for as long as necessary to fulfill the purposes outlined in this Privacy Policy:</p>
                  <ul>
                    <li><strong>Active Accounts:</strong> Account data retained while your account is active</li>
                    <li><strong>Order History:</strong> Transaction records retained for 5 years for accounting and tax purposes</li>
                    <li><strong>ID Cards:</strong> Government ID images retained for compliance with age verification laws</li>
                    <li><strong>Email Verification Tokens:</strong> Expire and are deleted after 24 hours</li>
                    <li><strong>Access Tokens:</strong> Expire after 15 minutes</li>
                    <li><strong>Refresh Tokens:</strong> Expire after 7 days</li>
                    <li><strong>Inactive Accounts:</strong> May be deleted after 3 years of inactivity with prior notice</li>
                  </ul>
                </section>

                {/* Your Rights */}
                <section className="terms-section highlight-section">
                  <h3>7. Your Privacy Rights</h3>
                  <p>
                    Under the Data Privacy Act of 2012 (RA 10173), you have the following rights regarding your personal information:
                  </p>

                  <h4>7.1 Right to Access</h4>
                  <p>
                    You have the right to request access to the personal information we hold about you. You can view your 
                    account information by logging into your account.
                  </p>

                  <h4>7.2 Right to Rectification</h4>
                  <p>
                    You can update your personal information (name, email, contact) through your account settings. Delivery addresses
                    are managed separately and can be added/updated during checkout or using saved shipping addresses.
                    For information you cannot update yourself, contact us at drinkallwineandliquor@gmail.com.
                  </p>

                  <h4>7.3 Right to Erasure ("Right to be Forgotten")</h4>
                  <p>
                    You can request deletion of your account and personal data. However, we may retain certain information 
                    as required by law (e.g., transaction records for tax purposes).
                  </p>

                  <h4>7.4 Right to Object</h4>
                  <p>
                    You can object to the processing of your personal information for marketing purposes by unsubscribing 
                    from our newsletters or contacting us.
                  </p>

                  <h4>7.5 Right to Data Portability</h4>
                  <p>
                    You can request a copy of your personal data in a structured, commonly used, and machine-readable format.
                  </p>

                  <h4>7.6 Right to File a Complaint</h4>
                  <p>
                    If you believe your privacy rights have been violated, you can file a complaint with the National Privacy 
                    Commission (NPC) of the Philippines.
                  </p>

                  <div className="contact-info-box">
                    <div className="contact-detail">
                      <strong>National Privacy Commission:</strong>
                    </div>
                    <div className="contact-detail">
                      Website: <a href="https://www.privacy.gov.ph" target="_blank" rel="noopener noreferrer">www.privacy.gov.ph</a>
                    </div>
                    <div className="contact-detail">
                      Email: <a href="mailto:info@privacy.gov.ph">info@privacy.gov.ph</a>
                    </div>
                    <div className="contact-detail">
                      Hotline: 1-8889
                    </div>
                  </div>
                </section>

                {/* Cookies and Tracking */}
                <section className="terms-section">
                  <h3>8. Cookies and Tracking Technologies</h3>
                  <p>
                    Our Platform uses browser local storage to enhance your experience:
                  </p>

                  <h4>8.1 Local Storage</h4>
                  <ul>
                    <li><strong>Authentication Tokens:</strong> Access and refresh tokens stored locally for session management</li>
                    <li><strong>Guest Cart:</strong> Shopping cart items stored locally for non-logged-in users</li>
                    <li><strong>User Preferences:</strong> Settings and preferences for personalized experience</li>
                  </ul>

                  <h4>8.2 Analytics</h4>
                  <p>
                    We may use analytics tools to understand how users interact with our Platform. This helps us improve 
                    our services and user experience.
                  </p>

                  <p>
                    <strong>Managing Storage:</strong> You can clear local storage through your browser settings. However, 
                    this will log you out and clear your guest cart.
                  </p>
                </section>

                {/* Children's Privacy */}
                <section className="terms-section">
                  <h3>9. Children's Privacy</h3>
                  <p>
                    Our Platform is not intended for individuals under 18 years of age. We do not knowingly collect personal 
                    information from minors. Our age verification system automatically prevents users under 18 from creating 
                    accounts or purchasing alcoholic beverages.
                  </p>
                  <p>
                    If we discover that we have inadvertently collected information from a minor, we will delete such 
                    information immediately.
                  </p>
                </section>

                {/* Third-Party Links */}
                <section className="terms-section">
                  <h3>10. Third-Party Links and Services</h3>
                  <p>
                    Our Platform may contain links to third-party websites and services (e.g., social media, payment processors). 
                    We are not responsible for the privacy practices of these external sites.
                  </p>
                  <p>
                    We encourage you to read the privacy policies of any third-party services you interact with through our Platform.
                  </p>
                </section>

                {/* International Data Transfers */}
                <section className="terms-section">
                  <h3>11. International Data Transfers</h3>
                  <p>
                    Some of our service providers (e.g., Stripe, Cloudinary, MongoDB Atlas) may store or process your data 
                    outside the Philippines. We ensure that appropriate safeguards are in place to protect your information 
                    in accordance with the Data Privacy Act.
                  </p>
                </section>

                {/* Changes to Privacy Policy */}
                <section className="terms-section">
                  <h3>12. Changes to This Privacy Policy</h3>
                  <p>
                    We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. 
                    We will notify you of any material changes by:
                  </p>
                  <ul>
                    <li>Posting the new Privacy Policy on this page</li>
                    <li>Updating the "Last Updated" date at the top of this policy</li>
                    <li>Sending an email notification to registered users (for significant changes)</li>
                  </ul>
                  <p>
                    Your continued use of our Platform after any changes indicates your acceptance of the updated Privacy Policy.
                  </p>
                </section>

                {/* Contact Us */}
                <section className="terms-section">
                  <h3>13. Contact Information</h3>
                  <p>
                    If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, 
                    please contact us:
                  </p>
                  <div className="contact-info-box">
                    <div className="contact-detail">
                      <strong>Data Protection Officer:</strong>
                    </div>
                    <div className="contact-detail">
                      <strong>Email:</strong> <a href="mailto:drinkallwineandliquor@gmail.com">drinkallwineandliquor@gmail.com</a>
                    </div>
                    <div className="contact-detail">
                      <strong>Phone:</strong> <a href="tel:+639995431650">(+63) 9995431650</a>
                    </div>
                    <div className="contact-detail">
                      <strong>Address:</strong> Unit 12 Millennium Commercial Center Emilio Aguinaldo Highway Palico 3, Imus, Philippines
                    </div>
                    <div className="contact-detail">
                      <strong>Business Hours:</strong> Monday - Saturday, 9:00 AM - 6:00 PM (GMT+8)
                    </div>
                  </div>
                </section>

                {/* Final Acknowledgment */}
                <section className="terms-section final-acknowledgment">
                  <h3>14. Your Consent and Acknowledgment</h3>
                  <div className="acknowledgment-box">
                    <FiCheckCircle className="check-icon" />
                    <div>
                      <h4>Data Privacy Acknowledgment</h4>
                      <p>
                        By using DrinkAll Wine and Liquor, you acknowledge that you have read, understood, and agree to the
                        collection, use, and disclosure of your personal information as described in this Privacy Policy.
                      </p>
                      <p>You understand and consent to:</p>
                      <ul className="acknowledgment-list">
                        <li>Collection of your personal information for account creation and order processing</li>
                        <li>Age verification through date of birth calculation and government ID upload</li>
                        <li>Secure password encryption using bcrypt hashing</li>
                        <li>Payment processing through Stripe with PCI DSS Level 1 security</li>
                        <li>Email communications for account verification and order updates</li>
                        <li>ID card storage on Cloudinary for age verification compliance</li>
                        <li>Shipment tracking through AfterShip integration</li>
                        <li>Data protection in accordance with RA 10173 (Data Privacy Act of 2012)</li>
                      </ul>
                      <p>
                        <strong>Your privacy is important to us. We are committed to protecting your personal information and 
                        handling it responsibly.</strong>
                      </p>
                    </div>
                  </div>
                </section>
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

export default PrivacyModal;
