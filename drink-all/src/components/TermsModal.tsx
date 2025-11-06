import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/terms-modal.css';
import { FiX, FiAlertCircle, FiShield, FiCheckCircle } from 'react-icons/fi';
import '../styles/terms-modal.css';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept?: () => void;
  showAcceptButton?: boolean;
}

const TermsModal: React.FC<TermsModalProps> = ({ 
  isOpen, 
  onClose, 
  onAccept,
  showAcceptButton = false 
}) => {
  const handleAccept = () => {
    if (onAccept) {
      onAccept();
    }
    onClose();
  };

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
                <h2 className="terms-title">Terms and Conditions</h2>
              </div>
              <button className="terms-close-button" onClick={onClose} aria-label="Close">
                <FiX />
              </button>
            </div>

            <div className="terms-modal-body">
              <div className="terms-content">
                {/* Last Updated */}
                <div className="terms-last-updated">
                  <FiAlertCircle className="update-icon" />
                  <span>Last Updated: November 6, 2025</span>
                </div>

                {/* Introduction */}
                <section className="terms-section">
                  <h3>1. Introduction and Acceptance</h3>
                  <p>
                    Welcome to DrinkAll Philippines ("DrinkAll," "we," "us," or "our"). These Terms and Conditions 
                    ("Terms") constitute a legally binding agreement between you ("User," "you," or "your") and 
                    DrinkAll Philippines, governing your access to and use of our e-commerce platform located at 
                    drinkall.vercel.app (the "Website" or "Platform").
                  </p>
                  <p>
                    By accessing, browsing, or making a purchase on our Platform, you acknowledge that you have read, 
                    understood, and agree to be bound by these Terms, our Privacy Policy, and all applicable laws and 
                    regulations of the Republic of the Philippines. If you do not agree with any part of these Terms, 
                    you must immediately cease using our Platform.
                  </p>
                </section>

                {/* Eligibility and Age Verification */}
                <section className="terms-section highlight-section">
                  <h3>2. Eligibility and Age Verification</h3>
                  <div className="age-requirement-box">
                    <FiAlertCircle className="warning-icon" />
                    <div>
                      <h4>Age Requirement: 18 Years and Above</h4>
                      <p>
                        In compliance with Republic Act No. 10351 (Sin Tax Reform Law) and Republic Act No. 9211 
                        (Tobacco Regulation Act), as well as local ordinances regulating the sale of alcoholic beverages:
                      </p>
                    </div>
                  </div>
                  <ul>
                    <li>
                      <strong>Minimum Age:</strong> You must be at least eighteen (18) years of age to create an account, 
                      browse alcoholic products, or make purchases of alcoholic beverages on our Platform.
                    </li>
                    <li>
                      <strong>Age Verification Process:</strong> During registration, you are required to provide your 
                      complete date of birth. Our system automatically calculates your age. You must also upload a valid 
                      government-issued ID (such as Driver's License, Passport, UMID, Postal ID, or any government-issued 
                      identification card) to verify your age before completing checkout for alcoholic products.
                    </li>
                    <li>
                      <strong>False Representation:</strong> Providing false information regarding your age constitutes 
                      fraud and is a violation of these Terms. We reserve the right to immediately terminate your account 
                      and report fraudulent activities to appropriate authorities.
                    </li>
                    <li>
                      <strong>Parental Responsibility:</strong> If you are a parent or guardian, you are responsible for 
                      monitoring and supervising any use of our Platform by minors under your care.
                    </li>
                  </ul>
                </section>

                {/* Account Registration and Security */}
                <section className="terms-section">
                  <h3>3. Account Registration and Security</h3>
                  <ul>
                    <li>
                      <strong>Account Creation:</strong> To make purchases, you must create an account by providing accurate, 
                      current, and complete information including your full name, email address, contact number, delivery address, 
                      and date of birth.
                    </li>
                    <li>
                      <strong>Email Verification:</strong> Upon registration, you will receive a verification email. You must 
                      verify your email address within 24 hours to activate your account.
                    </li>
                    <li>
                      <strong>Account Security:</strong> You are solely responsible for maintaining the confidentiality of your 
                      account credentials (email and password). You agree to notify us immediately of any unauthorized use of 
                      your account or any other breach of security.
                    </li>
                    <li>
                      <strong>Account Accuracy:</strong> You must keep your account information up-to-date. Failure to do so may 
                      result in delayed or failed deliveries, for which DrinkAll shall not be held liable.
                    </li>
                  </ul>
                </section>

                {/* Products and Pricing */}
                <section className="terms-section">
                  <h3>4. Products, Pricing, and Availability</h3>
                  <ul>
                    <li>
                      <strong>Product Categories:</strong> Our Platform offers alcoholic beverages (beer, wine, spirits) and 
                      non-alcoholic drinks. All product descriptions, images, and specifications are provided for informational 
                      purposes and may not be entirely accurate or complete.
                    </li>
                    <li>
                      <strong>Pricing:</strong> All prices are listed in Philippine Pesos (₱) and include applicable taxes unless 
                      otherwise stated. Shipping fees are calculated based on your delivery region (Luzon: ₱100, Visayas: ₱200, 
                      Mindanao: ₱250) and will be clearly displayed before checkout.
                    </li>
                    <li>
                      <strong>Price Modifications:</strong> We reserve the right to modify prices at any time without prior notice. 
                      However, price changes will not affect orders already confirmed and paid.
                    </li>
                    <li>
                      <strong>Stock Availability:</strong> Product availability is subject to real-time inventory. We make every 
                      effort to ensure stock accuracy, but we do not guarantee that all products displayed are in stock. If an item 
                      becomes unavailable after you place an order, we will notify you and offer a refund or replacement.
                    </li>
                    <li>
                      <strong>Product Authenticity:</strong> DrinkAll guarantees that all products sold are genuine and sourced from 
                      authorized distributors and licensed importers.
                    </li>
                  </ul>
                </section>

                {/* Orders and Payment */}
                <section className="terms-section">
                  <h3>5. Orders, Checkout, and Payment</h3>
                  <ul>
                    <li>
                      <strong>Order Placement:</strong> By placing an order, you are making an offer to purchase the selected products. 
                      All orders are subject to acceptance and confirmation by DrinkAll.
                    </li>
                    <li>
                      <strong>Payment Methods:</strong> We accept the following payment methods:
                      <ul className="sub-list">
                        <li><strong>Credit/Debit Card:</strong> Processed securely through Stripe payment gateway. We accept Visa, 
                        Mastercard, American Express, and other major cards.</li>
                        <li><strong>Cash on Delivery (COD):</strong> Payment is collected upon delivery of your order. COD is subject 
                        to verification and may not be available for all orders or locations.</li>
                      </ul>
                    </li>
                    <li>
                      <strong>Order Confirmation:</strong> Upon successful payment (or COD selection), you will receive an order 
                      confirmation email containing your order details and order ID. This email serves as acknowledgment of receipt 
                      of your order.
                    </li>
                    <li>
                      <strong>Order Processing:</strong> Orders are processed in the following sequence:
                      <ul className="sub-list">
                        <li>Pending (awaiting payment for Card orders; awaiting processing for COD)</li>
                        <li>Paid (payment confirmed via Stripe)</li>
                        <li>Processing (order is being prepared for shipment)</li>
                        <li>Shipped (order has been dispatched)</li>
                        <li>In Transit / Out for Delivery / Delivered</li>
                      </ul>
                    </li>
                    <li>
                      <strong>Payment Security:</strong> All card payments are processed through Stripe, a PCI DSS Level 1 certified 
                      payment processor. DrinkAll does not store your complete credit card information.
                    </li>
                  </ul>
                </section>

                {/* Shipping and Delivery */}
                <section className="terms-section">
                  <h3>6. Shipping, Delivery, and Tracking</h3>
                  <ul>
                    <li>
                      <strong>Delivery Coverage:</strong> We deliver to addresses within the Philippines, covering Luzon, Visayas, 
                      and Mindanao regions.
                    </li>
                    <li>
                      <strong>Shipping Fees:</strong> Regional shipping rates apply as follows:
                      <ul className="sub-list">
                        <li>Luzon: ₱100</li>
                        <li>Visayas: ₱200</li>
                        <li>Mindanao: ₱250</li>
                      </ul>
                    </li>
                    <li>
                      <strong>Delivery Timeframe:</strong> Standard delivery typically takes 3-7 business days from order confirmation, 
                      depending on your location. Delivery times are estimates and are not guaranteed.
                    </li>
                    <li>
                      <strong>Shipment Tracking:</strong> Once your order is shipped, you will receive tracking information via email. 
                      You can track your shipment in real-time through your account dashboard or via our courier partner's tracking system 
                      (powered by AfterShip).
                    </li>
                    <li>
                      <strong>Delivery Acceptance:</strong> Upon delivery, the recipient must present a valid government-issued ID to verify 
                      age (18+) for alcoholic beverage orders. Deliveries will not be completed if the recipient cannot provide valid identification 
                      or is visibly underage.
                    </li>
                    <li>
                      <strong>Failed Delivery:</strong> If delivery fails due to incorrect address, recipient unavailability, or refusal to 
                      present ID, the order may be returned to our warehouse, and re-delivery fees will apply. In cases of repeated failed 
                      deliveries, the order may be canceled without refund.
                    </li>
                  </ul>
                </section>

                {/* Returns, Refunds, and Cancellations */}
                <section className="terms-section">
                  <h3>7. Returns, Refunds, and Cancellations</h3>
                  <ul>
                    <li>
                      <strong>Cancellation Policy:</strong>
                      <ul className="sub-list">
                        <li><strong>Before Shipment:</strong> Orders may be canceled before they are marked as "Shipped." To cancel, contact 
                        our customer service immediately. Full refunds will be issued for card payments.</li>
                        <li><strong>After Shipment:</strong> Once an order has been shipped, it cannot be canceled. You may refuse delivery 
                        or initiate a return (subject to conditions below).</li>
                      </ul>
                    </li>
                    <li>
                      <strong>Return Policy:</strong> Due to the nature of alcoholic beverages and hygiene regulations, we have a strict 
                      return policy:
                      <ul className="sub-list">
                        <li><strong>Damaged or Defective Products:</strong> If you receive a damaged, defective, or incorrect product, you must 
                        notify us within 48 hours of delivery with photographic evidence. We will arrange for a replacement or issue a full refund.</li>
                        <li><strong>Unopened Products:</strong> Unopened products may be returned within 7 days of delivery if the product is in 
                        its original packaging and condition.</li>
                        <li><strong>Opened Products:</strong> Opened, consumed, or used products are not eligible for return or refund except in 
                        cases of genuine defects or contamination.</li>
                      </ul>
                    </li>
                    <li>
                      <strong>Refund Processing:</strong>
                      <ul className="sub-list">
                        <li>Approved refunds will be processed within 7-14 business days.</li>
                        <li>Refunds for card payments will be credited back to the original payment method.</li>
                        <li>COD refunds will be processed via bank transfer or GCash (subject to verification).</li>
                      </ul>
                    </li>
                    <li>
                      <strong>Non-Refundable Items:</strong> Promotional items, gift sets, and special orders are generally non-refundable 
                      unless defective.
                    </li>
                  </ul>
                </section>

                {/* User Conduct and Prohibited Activities */}
                <section className="terms-section">
                  <h3>8. User Conduct and Prohibited Activities</h3>
                  <p>You agree not to engage in any of the following prohibited activities:</p>
                  <ul>
                    <li>Providing false, inaccurate, or misleading information (including age falsification)</li>
                    <li>Impersonating another person or entity</li>
                    <li>Using the Platform for any illegal or unauthorized purpose</li>
                    <li>Attempting to breach or circumvent security measures</li>
                    <li>Engaging in any form of automated data collection (scraping, bots, etc.)</li>
                    <li>Reselling products purchased from DrinkAll for commercial purposes without authorization</li>
                    <li>Submitting fraudulent orders or payment information</li>
                    <li>Abusing promotional offers, discount codes, or referral programs</li>
                  </ul>
                  <p>
                    Violation of these prohibitions may result in immediate account termination, order cancellation, and legal action.
                  </p>
                </section>

                {/* Intellectual Property */}
                <section className="terms-section">
                  <h3>9. Intellectual Property Rights</h3>
                  <p>
                    All content on the DrinkAll Platform, including but not limited to text, graphics, logos, images, videos, software, 
                    and product descriptions, is the property of DrinkAll Philippines or its licensors and is protected by Philippine and 
                    international copyright, trademark, and intellectual property laws.
                  </p>
                  <ul>
                    <li>You may not reproduce, distribute, modify, or create derivative works without our prior written consent.</li>
                    <li>Product images and brand names are the property of their respective owners and are used with permission.</li>
                    <li>User-submitted content (reviews, ratings) grants DrinkAll a non-exclusive, royalty-free license to use, display, 
                    and distribute such content.</li>
                  </ul>
                </section>

                {/* Privacy and Data Protection */}
                <section className="terms-section">
                  <h3>10. Privacy and Data Protection</h3>
                  <p>
                    In compliance with Republic Act No. 10173 (Data Privacy Act of 2012), DrinkAll is committed to protecting your personal 
                    information. Our collection, use, storage, and disclosure of your data are governed by our Privacy Policy.
                  </p>
                  <ul>
                    <li><strong>Data Collection:</strong> We collect personal information necessary to process your orders, including name, 
                    email, phone number, delivery address, date of birth, and ID verification documents.</li>
                    <li><strong>Data Usage:</strong> Your data is used solely for order fulfillment, customer service, marketing communications 
                    (with consent), and legal compliance.</li>
                    <li><strong>Data Security:</strong> We implement industry-standard security measures including encryption, secure servers, 
                    and access controls to protect your data.</li>
                    <li><strong>Third-Party Sharing:</strong> We share necessary information with our service providers (payment processors, 
                    delivery couriers, cloud storage) only to the extent required for service delivery.</li>
                    <li><strong>Your Rights:</strong> You have the right to access, correct, or request deletion of your personal data by 
                    contacting our Data Privacy Officer.</li>
                  </ul>
                </section>

                {/* Consumer Rights */}
                <section className="terms-section">
                  <h3>11. Consumer Rights and Protection</h3>
                  <p>
                    In accordance with Republic Act No. 7394 (Consumer Act of the Philippines), you have the following rights:
                  </p>
                  <ul>
                    <li>Right to safety from hazardous products</li>
                    <li>Right to be informed about product quality, quantity, and price</li>
                    <li>Right to choose from a variety of products at competitive prices</li>
                    <li>Right to be heard and to have complaints addressed</li>
                    <li>Right to redress for damages caused by defective products</li>
                  </ul>
                  <p>
                    For consumer complaints, you may contact the Department of Trade and Industry (DTI) or file a complaint through 
                    their online platform.
                  </p>
                </section>

                {/* Limitation of Liability */}
                <section className="terms-section">
                  <h3>12. Limitation of Liability and Disclaimers</h3>
                  <ul>
                    <li>
                      <strong>No Warranty:</strong> The Platform and all products are provided "as is" and "as available" without warranties 
                      of any kind, either express or implied.
                    </li>
                    <li>
                      <strong>Platform Availability:</strong> We do not guarantee that the Platform will be uninterrupted, error-free, or 
                      free from viruses or other harmful components.
                    </li>
                    <li>
                      <strong>Liability Cap:</strong> To the fullest extent permitted by law, DrinkAll's total liability for any claims 
                      arising from your use of the Platform or purchase of products shall not exceed the amount paid by you for the specific 
                      order giving rise to the claim.
                    </li>
                    <li>
                      <strong>Indirect Damages:</strong> DrinkAll shall not be liable for any indirect, incidental, consequential, or punitive 
                      damages, including loss of profits, data, or goodwill.
                    </li>
                    <li>
                      <strong>Force Majeure:</strong> We are not liable for delays or failures in performance resulting from causes beyond our 
                      reasonable control, including natural disasters, pandemics, government actions, or logistics disruptions.
                    </li>
                  </ul>
                </section>

                {/* Indemnification */}
                <section className="terms-section">
                  <h3>13. Indemnification</h3>
                  <p>
                    You agree to indemnify, defend, and hold harmless DrinkAll Philippines, its directors, officers, employees, and agents 
                    from and against any claims, liabilities, damages, losses, costs, or expenses (including reasonable legal fees) arising 
                    from:
                  </p>
                  <ul>
                    <li>Your violation of these Terms</li>
                    <li>Your violation of any applicable laws or regulations</li>
                    <li>Your infringement of any third-party rights</li>
                    <li>Your misuse of the Platform or products</li>
                  </ul>
                </section>

                {/* Responsible Drinking */}
                <section className="terms-section highlight-section">
                  <h3>14. Responsible Drinking and Health Advisory</h3>
                  <div className="health-warning-box">
                    <FiAlertCircle className="warning-icon" />
                    <div>
                      <p>
                        <strong>GOVERNMENT WARNING:</strong> Excessive alcohol consumption is dangerous to your health.
                      </p>
                      <p>
                        DrinkAll Philippines advocates for responsible drinking. We encourage our customers to:
                      </p>
                    </div>
                  </div>
                  <ul>
                    <li>Drink responsibly and in moderation</li>
                    <li>Never drink and drive</li>
                    <li>Avoid alcohol consumption if pregnant or breastfeeding</li>
                    <li>Be aware of personal health conditions that may be affected by alcohol</li>
                    <li>Respect local ordinances regarding alcohol consumption hours and locations</li>
                  </ul>
                  <p>
                    If you or someone you know is struggling with alcohol dependency, please contact the Department of Health's 
                    National Center for Mental Health or seek professional help.
                  </p>
                </section>

                {/* Dispute Resolution and Governing Law */}
                <section className="terms-section">
                  <h3>15. Dispute Resolution and Governing Law</h3>
                  <ul>
                    <li>
                      <strong>Governing Law:</strong> These Terms shall be governed by and construed in accordance with the laws of the 
                      Republic of the Philippines, without regard to conflict of law principles.
                    </li>
                    <li>
                      <strong>Jurisdiction:</strong> Any disputes arising from these Terms or your use of the Platform shall be subject 
                      to the exclusive jurisdiction of the courts of Makati City, Philippines.
                    </li>
                    <li>
                      <strong>Dispute Resolution Process:</strong> Before initiating formal legal proceedings, parties agree to attempt 
                      to resolve disputes through good-faith negotiations. If negotiations fail, disputes may be submitted to mediation 
                      or arbitration as mutually agreed.
                    </li>
                  </ul>
                </section>

                {/* Modifications to Terms */}
                <section className="terms-section">
                  <h3>16. Modifications to Terms</h3>
                  <p>
                    DrinkAll reserves the right to modify, amend, or update these Terms at any time at our sole discretion. Material changes 
                    will be communicated via email or prominent notice on the Platform. Your continued use of the Platform after such 
                    modifications constitutes your acceptance of the revised Terms.
                  </p>
                  <p>
                    It is your responsibility to review these Terms periodically. The "Last Updated" date at the top of this document 
                    indicates when the Terms were last revised.
                  </p>
                </section>

                {/* Account Termination */}
                <section className="terms-section">
                  <h3>17. Account Termination and Suspension</h3>
                  <p>
                    DrinkAll reserves the right to suspend or terminate your account at any time, with or without notice, for:
                  </p>
                  <ul>
                    <li>Violation of these Terms</li>
                    <li>Fraudulent activity or suspected fraud</li>
                    <li>Abuse of our services or customer support</li>
                    <li>Chargebacks or payment disputes</li>
                    <li>Any reason deemed necessary to protect our business, customers, or reputation</li>
                  </ul>
                  <p>
                    Upon termination, your right to use the Platform will immediately cease, and any pending orders may be canceled.
                  </p>
                </section>

                {/* Contact Information */}
                <section className="terms-section">
                  <h3>18. Contact Information</h3>
                  <p>
                    For questions, concerns, or complaints regarding these Terms, our products, or services, please contact us:
                  </p>
                  <div className="contact-info-box">
                    <div className="contact-detail">
                      <strong>DrinkAll Philippines</strong>
                    </div>
                    <div className="contact-detail">
                      <strong>Email:</strong> <a href="mailto:legal@drinkall.ph">legal@drinkall.ph</a>
                    </div>
                    <div className="contact-detail">
                      <strong>Customer Service:</strong> <a href="mailto:hello@drinkall.ph">hello@drinkall.ph</a>
                    </div>
                    <div className="contact-detail">
                      <strong>Phone:</strong> +63 (2) 123-4567
                    </div>
                    <div className="contact-detail">
                      <strong>Address:</strong> Makati City, Philippines
                    </div>
                    <div className="contact-detail">
                      <strong>Business Hours:</strong> Monday - Saturday, 9:00 AM - 6:00 PM (GMT+8)
                    </div>
                  </div>
                </section>

                {/* Severability */}
                <section className="terms-section">
                  <h3>19. Severability</h3>
                  <p>
                    If any provision of these Terms is found to be invalid, illegal, or unenforceable by a court of competent jurisdiction, 
                    such provision shall be modified to the minimum extent necessary to make it valid and enforceable, or if such modification 
                    is not possible, the provision shall be severed. The remaining provisions shall continue in full force and effect.
                  </p>
                </section>

                {/* Entire Agreement */}
                <section className="terms-section">
                  <h3>20. Entire Agreement</h3>
                  <p>
                    These Terms, together with our Privacy Policy and any other legal notices published on the Platform, constitute the 
                    entire agreement between you and DrinkAll Philippines concerning your use of the Platform and supersede all prior 
                    agreements, understandings, and communications, whether oral or written.
                  </p>
                </section>

                {/* Acknowledgment */}
                <section className="terms-section final-acknowledgment">
                  <div className="acknowledgment-box">
                    <FiCheckCircle className="check-icon" />
                    <div>
                      <h4>Acknowledgment of Understanding</h4>
                      <p>
                        By clicking "I Accept" or by creating an account, making a purchase, or using our Platform, you acknowledge that:
                      </p>
                      <ul className="acknowledgment-list">
                        <li>You have read and understood these Terms and Conditions in their entirety</li>
                        <li>You agree to be legally bound by these Terms</li>
                        <li>You are at least 18 years of age</li>
                        <li>You have the legal capacity to enter into this binding agreement</li>
                        <li>All information provided by you is true, accurate, and complete</li>
                      </ul>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <div className="terms-modal-footer">
              {showAcceptButton ? (
                <div className="terms-footer-actions">
                  <button className="terms-button terms-decline" onClick={onClose}>
                    Decline
                  </button>
                  <button className="terms-button terms-accept" onClick={handleAccept}>
                    <FiCheckCircle />
                    I Accept the Terms & Conditions
                  </button>
                </div>
              ) : (
                <button className="terms-button terms-close-only" onClick={onClose}>
                  Close
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TermsModal;
