import React from 'react';
import { motion } from 'framer-motion';
import { FiFileText, FiClock, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import '../styles/terms-page.css';

const TermsPage: React.FC = () => {
  return (
    <div className="terms-page">
      <motion.div
        className="terms-page-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="terms-page-header">
          <div className="header-icon-wrapper">
            <FiFileText className="header-icon" />
          </div>
          <h1 className="terms-page-title">Terms & Conditions</h1>
          <p className="terms-page-subtitle">
            Please read these terms carefully before using DrinkAll Philippines
          </p>
          <div className="last-updated-badge">
            <FiClock className="update-icon" />
            <span>Last Updated: December 2024</span>
          </div>
        </div>

        {/* Content */}
        <div className="terms-page-content">
          {/* Introduction */}
          <section className="terms-section">
            <h3>1. Introduction and Acceptance</h3>
            <p>
              Welcome to <strong>DrinkAll Wine and Liquor</strong> ("DrinkAll," "we," "us," or "our"). These Terms and 
              Conditions ("Terms") govern your access to and use of our website, mobile application, and services 
              (collectively, the "Platform"). By creating an account, placing an order, or otherwise using our Platform, 
              you agree to be bound by these Terms, our Privacy Policy, and all applicable laws and regulations.
            </p>
            <p>
              If you do not agree with any part of these Terms, you must not use our Platform or purchase any products 
              from us.
            </p>
          </section>

          {/* Age Eligibility */}
          <section className="terms-section highlight-section">
            <h3>2. Eligibility and Age Verification</h3>
            <div className="age-requirement-box">
              <FiAlertCircle className="warning-icon" />
              <div>
                <h4>Strict 18+ Requirement</h4>
                <p>
                  You must be <strong>at least 18 years of age</strong> to create an account and purchase alcoholic 
                  beverages from DrinkAll Philippines. We comply with Philippine law regarding the sale of alcoholic 
                  beverages and tobacco products.
                </p>
              </div>
            </div>
            <h4>Age Verification Process:</h4>
            <ul>
              <li>
                <strong>Date of Birth:</strong> During registration, you are required to provide your accurate date of 
                birth. Our system will automatically calculate your age to ensure compliance.
              </li>
              <li>
                <strong>Government-Issued ID:</strong> For orders containing alcoholic beverages, you must upload a 
                clear, legible copy of a valid government-issued photo ID (e.g., Driver's License, Passport, National ID).
              </li>
              <li>
                <strong>Delivery Verification:</strong> Our delivery personnel reserve the right to request to see your 
                physical ID upon delivery. If you cannot provide valid identification proving you are 18 years or older, 
                the order will not be handed over, and you will forfeit any delivery fees.
              </li>
              <li>
                <strong>False Information:</strong> Providing false information regarding your age or identity constitutes 
                fraud and will result in immediate account termination and may be reported to law enforcement authorities.
              </li>
            </ul>
          </section>

          {/* Account Registration */}
          <section className="terms-section">
            <h3>3. Account Registration and Security</h3>
            <p>
              To purchase products from DrinkAll, you must create an account by providing accurate, complete, and current 
              information including:
            </p>
            <ul>
              <li>Full legal name (first, middle, last)</li>
              <li>Valid email address</li>
              <li>Contact phone number</li>
              <li>Delivery address (you can add or save shipping addresses during checkout)</li>
              <li>Date of birth</li>
              <li>Valid government-issued ID (for alcohol purchases)</li>
            </ul>
            <h4>Account Security:</h4>
            <ul>
              <li>
                <strong>Email Verification:</strong> Upon registration, you will receive a verification email. You must 
                verify your email address within 24 hours to activate your account.
              </li>
              <li>
                <strong>Password Security:</strong> You are responsible for maintaining the confidentiality of your 
                password. Choose a strong password with at least 6 characters.
              </li>
              <li>
                <strong>Account Activity:</strong> You are responsible for all activities that occur under your account. 
                Notify us immediately of any unauthorized use.
              </li>
              <li>
                <strong>Account Suspension:</strong> We reserve the right to suspend or terminate your account if we 
                suspect fraudulent activity, violation of these Terms, or misuse of our Platform.
              </li>
            </ul>
          </section>

          {/* Products and Pricing */}
          <section className="terms-section">
            <h3>4. Products, Pricing, and Availability</h3>
            <h4>Product Information:</h4>
            <ul>
              <li>
                We make every effort to display accurate product descriptions, images, and pricing. However, we do not 
                warrant that product descriptions, images, or other content is accurate, complete, or error-free.
              </li>
              <li>
                Product availability is subject to change without notice. We reserve the right to limit quantities and 
                discontinue products at any time.
              </li>
              <li>
                Prices are displayed in Philippine Pesos (₱) and are subject to change without prior notice.
              </li>
            </ul>
            <h4>Product Categories:</h4>
            <ul>
              <li><strong>Beer:</strong> Domestic and imported beers (requires age verification)</li>
              <li><strong>Wine:</strong> Red, white, rosé, and sparkling wines (requires age verification)</li>
              <li><strong>Spirits:</strong> Whiskey, vodka, rum, gin, tequila, etc. (requires age verification)</li>
              <li><strong>Non-Alcoholic:</strong> Mixers, sodas, and non-alcoholic beverages</li>
            </ul>
          </section>

          {/* Orders and Checkout */}
          <section className="terms-section">
            <h3>5. Orders, Checkout, and Payment</h3>
            <h4>Order Process:</h4>
            <ul>
              <li>
                All orders are subject to acceptance and availability. We reserve the right to refuse or cancel any order 
                for any reason, including suspected fraud, product unavailability, or pricing errors.
              </li>
              <li>
                Once you submit an order, you will receive an order confirmation email. This does not constitute our 
                acceptance of your order. Acceptance occurs when we ship the product.
              </li>
              <li>
                For orders containing alcoholic beverages, our system will automatically verify your age. If you are under 
                18, the checkout process will be blocked.
              </li>
            </ul>
            <h4>Payment Methods:</h4>
            <ul>
              <li>
                <strong>Credit/Debit Card (via Stripe):</strong> We use Stripe, a PCI DSS Level 1 certified payment 
                processor. Your card information is encrypted and never stored on our servers.
              </li>
              <li>
                <strong>Cash on Delivery (COD):</strong> Available for select orders. Payment must be made in full upon 
                delivery in Philippine Pesos.
              </li>
            </ul>
            <h4>Order Cancellation:</h4>
            <ul>
              <li>
                You may cancel your order within 1 hour of placement by contacting customer support. Once an order enters 
                "Processing" status, it cannot be cancelled.
              </li>
              <li>
                If we cancel your order due to product unavailability or other reasons, you will receive a full refund 
                within 5-7 business days.
              </li>
            </ul>
          </section>

          {/* Shipping and Delivery */}
          <section className="terms-section">
            <h3>6. Shipping, Delivery, and Tracking</h3>
            <h4>Shipping Fees:</h4>
            <p>Shipping fees are calculated based on your delivery location within the Philippines:</p>
            <ul>
              <li><strong>Luzon:</strong> ₱100</li>
              <li><strong>Visayas:</strong> ₱200</li>
              <li><strong>Mindanao:</strong> ₱250</li>
            </ul>
            <h4>Delivery Process:</h4>
            <ul>
              <li>
                <strong>Processing Time:</strong> Orders are typically processed within 1-2 business days after payment 
                confirmation.
              </li>
              <li>
                <strong>Delivery Time:</strong> Standard delivery takes 3-7 business days depending on your location.
              </li>
              <li>
                <strong>Order Tracking:</strong> Once shipped, you will receive a tracking number via email. You can track 
                your order in real-time through AfterShip integration.
              </li>
              <li>
                <strong>Delivery Verification:</strong> For orders containing alcohol, our delivery personnel will verify 
                your age and ID at the door. Failure to provide valid ID will result in order rejection.
              </li>
              <li>
                <strong>Failed Delivery:</strong> If delivery fails due to incorrect address, refusal to provide ID, or 
                unavailability, you will be responsible for return shipping fees.
              </li>
            </ul>
          </section>

          {/* Returns and Refunds */}
          <section className="terms-section">
            <h3>7. Returns, Refunds, and Cancellations</h3>
            <h4>Return Policy:</h4>
            <ul>
              <li>
                <strong>Damaged Products:</strong> If you receive a damaged or defective product, notify us within 
                <strong> 48 hours</strong> of delivery with photographic evidence. We will arrange a replacement or full 
                refund.
              </li>
              <li>
                <strong>Wrong Products:</strong> If you receive the wrong product, contact us within 48 hours. We will 
                arrange for return pickup and send the correct item at no additional cost.
              </li>
              <li>
                <strong>Unopened Returns:</strong> Unopened products may be returned within <strong>7 days</strong> of 
                delivery for a refund, minus shipping costs. Alcoholic beverages must remain sealed.
              </li>
              <li>
                <strong>Non-Returnable:</strong> Opened or consumed products cannot be returned for health and safety 
                reasons.
              </li>
            </ul>
            <h4>Refund Process:</h4>
            <ul>
              <li>
                Approved refunds will be processed within 5-7 business days to your original payment method.
              </li>
              <li>
                For Cash on Delivery orders, refunds will be issued via bank transfer or GCash (you must provide account 
                details).
              </li>
            </ul>
          </section>

          {/* User Conduct */}
          <section className="terms-section">
            <h3>8. User Conduct and Prohibited Activities</h3>
            <p>You agree NOT to:</p>
            <ul>
              <li>Provide false or misleading information during registration or checkout</li>
              <li>Use the Platform if you are under 18 years of age</li>
              <li>Purchase products with the intent to resell without our prior written consent</li>
              <li>Attempt to circumvent age verification or security measures</li>
              <li>Use automated tools (bots, scrapers) to access or interact with our Platform</li>
              <li>Post or transmit harmful, offensive, or illegal content</li>
              <li>Interfere with the proper functioning of our Platform</li>
              <li>Engage in fraudulent transactions or chargebacks</li>
            </ul>
            <p>
              Violation of these prohibitions may result in immediate account termination and legal action.
            </p>
          </section>

          {/* Intellectual Property */}
          <section className="terms-section">
            <h3>9. Intellectual Property Rights</h3>
            <p>
              All content on the DrinkAll Platform, including but not limited to text, graphics, logos, images, product 
              descriptions, and software, is the property of DrinkAll Philippines or our licensors and is protected by 
              Philippine and international copyright, trademark, and intellectual property laws.
            </p>
            <p>
              You may not reproduce, distribute, modify, create derivative works, publicly display, or exploit any content 
              from our Platform without our express written permission.
            </p>
          </section>

          {/* Privacy and Data Protection */}
          <section className="terms-section">
            <h3>10. Privacy and Data Protection</h3>
            <p>
              We are committed to protecting your personal information in accordance with the <strong>Data Privacy Act of 
              2012 (Republic Act No. 10173)</strong> of the Philippines.
            </p>
            <h4>Data We Collect:</h4>
            <ul>
              <li>Personal identification information (name, email, phone, date of birth). Delivery addresses are collected during checkout or via saved shipping addresses.</li>
              <li>Government-issued ID for age verification</li>
              <li>Order and payment information</li>
              <li>Delivery tracking and communication records</li>
            </ul>
            <h4>How We Use Your Data:</h4>
            <ul>
              <li>Process and fulfill your orders</li>
              <li>Verify your age and identity for legal compliance</li>
              <li>Send order confirmations, tracking updates, and customer support communications</li>
              <li>Improve our Platform and customer experience</li>
              <li>Comply with legal obligations and prevent fraud</li>
            </ul>
            <p>
              We will never sell, rent, or share your personal data with third parties for marketing purposes without your 
              explicit consent. For full details, please review our Privacy Policy.
            </p>
          </section>

          {/* Consumer Rights */}
          <section className="terms-section">
            <h3>11. Consumer Rights and Protection</h3>
            <p>
              Your rights as a consumer are protected under the <strong>Consumer Act of the Philippines (Republic Act No. 
              7394)</strong>. You have the right to:
            </p>
            <ul>
              <li>Receive accurate product information and fair pricing</li>
              <li>Safe and quality products free from defects</li>
              <li>Timely delivery of products as described</li>
              <li>Protection against fraudulent and deceptive practices</li>
              <li>Privacy and data security</li>
            </ul>
            <p>
              If you believe your consumer rights have been violated, you may file a complaint with the Department of Trade 
              and Industry (DTI) or the National Privacy Commission (NPC).
            </p>
          </section>

          {/* Limitation of Liability */}
          <section className="terms-section">
            <h3>12. Limitation of Liability and Disclaimers</h3>
            <p>
              To the fullest extent permitted by Philippine law, DrinkAll Philippines, its officers, directors, employees, 
              and agents shall not be liable for:
            </p>
            <ul>
              <li>Indirect, incidental, special, consequential, or punitive damages</li>
              <li>Loss of profits, revenue, data, or goodwill</li>
              <li>Service interruptions, delays, or technical failures</li>
              <li>Third-party conduct, including delivery service providers</li>
              <li>Product defects caused by manufacturers</li>
              <li>Health effects resulting from alcohol consumption</li>
            </ul>
            <p>
              Our total liability to you for any claim arising from your use of our Platform shall not exceed the amount 
              you paid for the product in question.
            </p>
            <p>
              <strong>Disclaimer:</strong> Our Platform and products are provided "AS IS" without warranties of any kind, 
              express or implied. We do not guarantee that our Platform will be error-free, secure, or uninterrupted.
            </p>
          </section>

          {/* Indemnification */}
          <section className="terms-section">
            <h3>13. Indemnification</h3>
            <p>
              You agree to indemnify, defend, and hold harmless DrinkAll Philippines, its affiliates, officers, directors, 
              employees, and agents from and against any claims, liabilities, damages, losses, costs, or expenses (including 
              reasonable attorney's fees) arising out of or related to:
            </p>
            <ul>
              <li>Your violation of these Terms</li>
              <li>Your use or misuse of our Platform</li>
              <li>Your purchase or consumption of products</li>
              <li>Your violation of any third-party rights</li>
              <li>Fraudulent activity or false information provided by you</li>
            </ul>
          </section>

          {/* Responsible Drinking */}
          <section className="terms-section highlight-section">
            <h3>14. Responsible Drinking and Health Advisory</h3>
            <div className="health-warning-box">
              <FiAlertCircle className="warning-icon" />
              <div>
                <p>
                  <strong>GOVERNMENT WARNING:</strong> Drinking alcoholic beverages during pregnancy can cause birth defects. 
                  Excessive drinking is harmful to your health. Drink responsibly.
                </p>
              </div>
            </div>
            <h4>Responsible Drinking Guidelines:</h4>
            <ul>
              <li>Do not drink and drive. Always arrange for a designated driver or transportation.</li>
              <li>Avoid excessive consumption. Know your limits and drink in moderation.</li>
              <li>Do not drink if you are pregnant, breastfeeding, taking medication, or have health conditions.</li>
              <li>Do not provide alcohol to minors under any circumstances.</li>
              <li>If you or someone you know has a drinking problem, seek help from medical professionals.</li>
            </ul>
            <p>
              DrinkAll Philippines promotes responsible drinking and does not encourage alcohol abuse or underage drinking.
            </p>
          </section>

          {/* Dispute Resolution */}
          <section className="terms-section">
            <h3>15. Dispute Resolution and Governing Law</h3>
            <h4>Governing Law:</h4>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the <strong>Republic of the 
              Philippines</strong>, without regard to its conflict of law principles.
            </p>
            <h4>Dispute Resolution:</h4>
            <ul>
              <li>
                <strong>Informal Resolution:</strong> If you have a dispute with us, please contact our customer support 
                team first. We will attempt to resolve the issue amicably within 30 days.
              </li>
              <li>
                <strong>Arbitration:</strong> If we cannot resolve the dispute informally, the dispute shall be submitted 
                to binding arbitration in Makati City, Philippines, in accordance with the rules of the Philippine Dispute 
                Resolution Center, Inc. (PDRCI).
              </li>
              <li>
                <strong>Jurisdiction:</strong> For any disputes that cannot be resolved through arbitration, the courts of 
                Makati City, Philippines shall have exclusive jurisdiction.
              </li>
            </ul>
          </section>

          {/* Modifications */}
          <section className="terms-section">
            <h3>16. Modifications to Terms</h3>
            <p>
              We reserve the right to modify, update, or replace these Terms at any time. Changes will be effective 
              immediately upon posting on our Platform. Your continued use of the Platform after any changes constitutes 
              acceptance of the new Terms.
            </p>
            <p>
              We will notify you of significant changes via email or through a prominent notice on our Platform. We 
              encourage you to review these Terms periodically.
            </p>
          </section>

          {/* Account Termination */}
          <section className="terms-section">
            <h3>17. Account Termination and Suspension</h3>
            <p>
              We reserve the right to suspend or terminate your account and access to our Platform, without prior notice, 
              for any of the following reasons:
            </p>
            <ul>
              <li>Violation of these Terms or any applicable laws</li>
              <li>Fraudulent activity or providing false information</li>
              <li>Attempting to purchase products while underage</li>
              <li>Abusive behavior toward our staff or delivery personnel</li>
              <li>Excessive chargebacks or payment disputes</li>
              <li>Any conduct that we deem harmful to our Platform or other users</li>
            </ul>
            <p>
              Upon termination, you must cease all use of our Platform. Any outstanding orders or payments will be handled 
              on a case-by-case basis.
            </p>
          </section>

          {/* Contact Information */}
          <section className="terms-section">
            <h3>18. Contact Information</h3>
            <p>
              If you have any questions, concerns, or complaints regarding these Terms or our services, please contact us:
            </p>
            <div className="contact-info-box">
              <div className="contact-detail">
                <strong>Email:</strong> <a href="mailto:support@drinkall.ph">drinkallwineandliquorshop@gmail.com</a>
              </div>
              <div className="contact-detail">
                <strong>Phone:</strong> +63 (2) 123-4567
              </div>
              <div className="contact-detail">
                <strong>Address:</strong> Unit 12 Millennium Commercial Center Emilio Aguinaldo Highway Palico 3, Imus, Philippines
              </div>
            </div>
          </section>

          {/* Severability */}
          <section className="terms-section">
            <h3>19. Severability</h3>
            <p>
              If any provision of these Terms is found to be invalid, illegal, or unenforceable by a court of competent 
              jurisdiction, the remaining provisions shall continue in full force and effect. The invalid provision shall be 
              modified to the minimum extent necessary to make it valid and enforceable.
            </p>
          </section>

          {/* Entire Agreement */}
          <section className="terms-section final-acknowledgment">
            <h3>20. Entire Agreement and Acknowledgment</h3>
            <div className="acknowledgment-box">
              <FiCheckCircle className="check-icon" />
              <div>
                <h4>Acknowledgment</h4>
                <p>
                  These Terms, together with our Privacy Policy and any additional terms referenced herein, constitute the 
                  entire agreement between you and DrinkAll Philippines regarding your use of our Platform.
                </p>
                <p>By using our Platform, you acknowledge that you have read, understood, and agree to be bound by:</p>
                <ul className="acknowledgment-list">
                  <li>All provisions of these Terms & Conditions</li>
                  <li>Our age verification and ID upload requirements</li>
                  <li>Our shipping, delivery, and return policies</li>
                  <li>Our payment terms and refund procedures</li>
                  <li>Our privacy practices and data handling</li>
                  <li>Philippine laws governing e-commerce and alcohol sales</li>
                  <li>Responsible drinking guidelines and health warnings</li>
                </ul>
                <p>
                  <strong>Thank you for choosing DrinkAll Philippines. Drink Responsibly. Enjoy Responsibly.</strong>
                </p>
              </div>
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
};

export default TermsPage;
