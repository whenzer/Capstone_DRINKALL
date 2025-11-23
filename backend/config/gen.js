// Email Template Generator
// const generateVerificationEmailTemplate = (firstName, verificationUrl, userEmail, isResend = false) => {
//     return `
// <!DOCTYPE html>
// <html lang="en">
// <head>
//     <meta charset="UTF-8">
//     <meta name="viewport" content="width=device-width, initial-scale=1.0">
//     <title>Verify Your Email</title>
// </head>
// <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: rgba(223, 223, 223, 1);">
//     <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background: linear-gradient(135deg, #fafafa 0%, #f0f0f0 100%); padding: 40px 5px;">
//         <tr>
//             <td align="center">
//                 <!-- Main Container -->
//                 <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width: 600px; background: #ffffff; border-radius: 16px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1); overflow: hidden;">
                    
//                     <!-- Header with Gold Gradient -->
//                     <tr>
//                         <td style="background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%); background-color: #1a1a1a; padding: 40px 30px; text-align: center; border-bottom: 3px solid #d4af37;">
//                             <h1 style="margin: 0 !important; color: #d4af37 !important; font-size: 32px; font-weight: 700; letter-spacing: 1px; text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3); mso-line-height-rule: exactly;">
//                                 <span style="color: #d4af37 !important; background-color: transparent !important;">DRINKALL</span>
//                             </h1>
//                             <p style="margin: 8px 0 0 0 !important; color: #d4af37 !important; font-size: 14px; font-weight: 500; letter-spacing: 2px; text-transform: uppercase;">
//                                 <span style="color: #d4af37 !important; background-color: transparent !important;">Premium Beverages</span>
//                             </p>
//                         </td>
//                     </tr>

//                     <!-- Content Section -->
//                     <tr>
//                         <td style="padding: 50px 40px;">
//                             <h2 style="margin: 0 0 20px 0; color: #1a1a1a; font-size: 26px; font-weight: 600; text-align: center;">
//                                 ${isResend ? 'Verify Your Email' : 'Welcome to DRINKALL!'}
//                             </h2>
                            
//                             <p style="margin: 0 0 20px 0; color: #2c2c2c; font-size: 16px; line-height: 1.6; text-align: center;">
//                                 Hi <strong>${firstName}</strong>,
//                             </p>
                            
//                             <p style="margin: 0 0 30px 0; color: #6b7280; font-size: 15px; line-height: 1.6; text-align: center;">
//                                 ${isResend 
//                                     ? 'You requested a new verification email. Please click the button below to verify your email address.'
//                                     : 'Thank you for joining our exclusive community. We\'re excited to have you! To complete your registration, please verify your email address.'}
//                             </p>

//                             <!-- CTA Button -->
//                             <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
//                                 <tr>
//                                     <td align="center" style="padding: 20px 0;">
//                                         <a href="${verificationUrl}" style="display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%); color: #1a1a1a; text-decoration: none; padding: 16px 48px; border-radius: 8px; font-size: 16px; font-weight: 600; letter-spacing: 0.5px; box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3); transition: all 0.3s ease;">
//                                             Verify Email Address
//                                         </a>
//                                     </td>
//                                 </tr>
//                             </table>

//                             <!-- Divider -->
//                             <div style="margin: 30px 0; height: 1px; background: linear-gradient(90deg, transparent 0%, #e5e7eb 50%, transparent 100%);"></div>

//                             <!-- Alternative Link -->
//                             <p style="margin: 20px 0 10px 0; color: #6b7280; font-size: 13px; line-height: 1.5; text-align: center;">
//                                 If the button doesn't work, copy and paste this link into your browser:
//                             </p>
//                             <p style="margin: 0; padding: 12px; background: #fafafa; border-left: 3px solid #d4af37; border-radius: 4px; word-break: break-all;">
//                                 <a href="${verificationUrl}" style="color: #d4af37; font-size: 13px; text-decoration: none;">${verificationUrl}</a>
//                             </p>

//                             <!-- Expiry Notice -->
//                             <div style="margin-top: 30px; padding: 16px; background: linear-gradient(135deg, #fff9e6 0%, #fff4d6 100%); border-left: 4px solid #d4af37; border-radius: 8px;">
//                                 <p style="margin: 0; color: #b8941f; font-size: 13px; font-weight: 500; display: flex; align-items: center;">
//                                     <span style="margin-right: 8px;"></span>
//                                     This verification link will expire in <strong> 24 hours</strong>.
//                                 </p>
//                             </div>
//                         </td>
//                     </tr>

//                     <!-- Footer -->
//                     <tr>
//                         <td style="background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%); background-color: #1a1a1a; padding: 30px 40px; border-top: 3px solid #d4af37;">
//                             <p style="margin: 0 0 10px 0 !important; color: #9ca3af !important; font-size: 12px; text-align: center; line-height: 1.5;">
//                                 <span style="color: #9ca3af !important;">
//                                 ${isResend 
//                                     ? 'If you didn\'t request this email, please ignore it.'
//                                     : 'If you didn\'t create this account, please ignore this email.'}
//                                 </span>
//                             </p>
//                             <p style="margin: 0 !important; color: #6b7280 !important; font-size: 11px; text-align: center;">
//                                 <span style="color: #6b7280 !important;">© ${new Date().getFullYear()} DRINKALL. All rights reserved.</span>
//                             </p>
//                         </td>
//                     </tr>

//                 </table>

//                 <!-- Bottom Spacing -->
//                 <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width: 600px;">
//                     <tr>
//                         <td style="padding: 20px; text-align: center;">
//                             <p style="margin: 0; color: #9ca3af; font-size: 11px;">
//                                 This email was sent to ${userEmail}
//                             </p>
//                         </td>
//                     </tr>
//                 </table>

//             </td>
//         </tr>
//     </table>
// </body>
// </html>
//     `;
// };

// Success Page Generator
export const generateSuccessPage = (title, message, extraScript = '') => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - DRINKALL</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        
        .container {
            max-width: 600px;
            width: 100%;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            overflow: hidden;
            animation: slideUp 0.6s ease-out;
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .header {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: 4px solid #d4af37;
        }
        
        .logo {
            color: #ffffff;
            font-size: 36px;
            font-weight: 700;
            letter-spacing: 1.5px;
            text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            margin-bottom: 8px;
        }
        
        .tagline {
            color: #d4af37;
            font-size: 13px;
            font-weight: 500;
            letter-spacing: 3px;
            text-transform: uppercase;
        }
        
        .content {
            padding: 60px 40px;
            text-align: center;
            background: rgb(255,255,255);
        }
        
        .icon-container {
            width: 100px;
            height: 100px;
            margin: 0 auto 30px;
            position: relative;
        }
        
        .checkmark {
            width: 100px;
            height: 100px;
            border-radius: 50%;
            display: block;
            stroke-width: 3;
            stroke: #ffffffff;
            stroke-miterlimit: 10;
            box-shadow: inset 0 0 0 #d4af37;
            animation: fill 0.4s ease-in-out 0.4s forwards, scale 0.3s ease-in-out 0.9s both;
        }
        
        .checkmark__circle {
            stroke-dasharray: 166;
            stroke-dashoffset: 166;
            stroke-width: 3;
            stroke-miterlimit: 10;
            stroke: #d4af37;
            fill: none;
            animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
        }
        
        .checkmark__check {
            transform-origin: 50% 50%;
            stroke-dasharray: 48;
            stroke-dashoffset: 48;
            animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
        }
        
        @keyframes stroke {
            100% {
                stroke-dashoffset: 0;
            }
        }
        
        @keyframes scale {
            0%, 100% {
                transform: none;
            }
            50% {
                transform: scale3d(1.1, 1.1, 1);
            }
        }
        
        @keyframes fill {
            100% {
                box-shadow: inset 0 0 0 50px #d4af37;
            }
        }
        
        .title {
            color: #1a1a1a;
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 16px;
            background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        .message {
            color: #6b7280;
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 40px;
        }
        
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%);
            color: #1a1a1a;
            text-decoration: none;
            padding: 16px 48px;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            letter-spacing: 0.5px;
            box-shadow: 0 8px 24px rgba(212, 175, 55, 0.3);
            transition: all 0.3s ease;
            border: none;
            cursor: pointer;
        }
        
        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 32px rgba(212, 175, 55, 0.4);
        }
        
        .footer {
            background: #fafafa;
            padding: 24px 40px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
        }
        
        .footer-text {
            color: #9ca3af;
            font-size: 13px;
        }
        
        /* Tablet and below */
        @media (max-width: 768px) {
            .header {
                padding: 32px 24px;
            }
            
            .logo {
                font-size: 32px;
            }
            
            .icon-container {
                width: 90px;
                height: 90px;
            }
            
            .checkmark {
                width: 90px;
                height: 90px;
            }
        }
        
        /* Mobile */
        @media (max-width: 640px) {
            body {
                padding: 12px;
            }
            
            .container {
                border-radius: 16px;
            }
            
            .header {
                padding: 28px 20px;
            }
            
            .logo {
                font-size: 28px;
                letter-spacing: 1px;
            }
            
            .tagline {
                font-size: 11px;
                letter-spacing: 2.5px;
            }
            
            .content {
                padding: 40px 24px;
            }
            
            .icon-container {
                width: 80px;
                height: 80px;
                margin-bottom: 24px;
            }
            
            .checkmark {
                width: 80px;
                height: 80px;
            }
            
            .title {
                font-size: 26px;
                margin-bottom: 12px;
            }
            
            .message {
                font-size: 15px;
                margin-bottom: 32px;
            }
            
            .button {
                padding: 14px 36px;
                font-size: 15px;
                border-radius: 10px;
            }
            
            .footer {
                padding: 20px 24px;
            }
            
            .footer-text {
                font-size: 12px;
            }
        }
        
        /* Small phones */
        @media (max-width: 480px) {
            .header {
                padding: 24px 16px;
            }
            
            .logo {
                font-size: 24px;
            }
            
            .tagline {
                font-size: 10px;
                letter-spacing: 2px;
            }
            
            .content {
                padding: 32px 20px;
            }
            
            .icon-container {
                width: 70px;
                height: 70px;
            }
            
            .checkmark {
                width: 70px;
                height: 70px;
            }
            
            .title {
                font-size: 22px;
            }
            
            .message {
                font-size: 14px;
                line-height: 1.5;
            }
            
            .button {
                padding: 12px 28px;
                font-size: 14px;
                width: 100%;
                max-width: 280px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">DRINKALL</div>
            <div class="tagline">Premium Beverages</div>
        </div>
        
        <div class="content">
            <div class="icon-container">
                <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                    <circle class="checkmark__circle" cx="26" cy="26" r="25" fill="none"/>
                    <path class="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                </svg>
            </div>
            
            <h1 class="title">${title}</h1>
            <p class="message">${message}</p>
            
            <a href="${process.env.FRONTEND_URL || 'https://drinkall.vercel.app'}" class="button">
                Go to Homepage
            </a>
        </div>
        
        <div class="footer">
            <p class="footer-text">© ${new Date().getFullYear()} DRINKALL. All rights reserved.</p>
        </div>
    </div>
    ${extraScript}
</body>
</html>
    `;
};

// Error Page Generator
export const generateErrorPage = (title, message) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - DRINKALL</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        
        .container {
            max-width: 600px;
            width: 100%;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            overflow: hidden;
            animation: slideUp 0.6s ease-out;
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .header {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: 4px solid #d4af37;
        }
        
        .logo {
            color: #ffffff;
            font-size: 36px;
            font-weight: 700;
            letter-spacing: 1.5px;
            text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            margin-bottom: 8px;
        }
        
        .tagline {
            color: #d4af37;
            font-size: 13px;
            font-weight: 500;
            letter-spacing: 3px;
            text-transform: uppercase;
        }
        
        .content {
            padding: 60px 40px;
            text-align: center;
            background: rgb(255,255,255);
        }
        
        .icon-container {
            width: 100px;
            height: 100px;
            margin: 0 auto 30px;
            position: relative;
        }
        
        .error-icon {
            width: 100px;
            height: 100px;
            border-radius: 50%;
            display: block;
            stroke-width: 3;
            stroke: #ffffffff;
            stroke-miterlimit: 10;
            animation: scale 0.3s ease-in-out 0.3s both;
        }
        
        .error-icon__circle {
            stroke-dasharray: 166;
            stroke-dashoffset: 166;
            stroke-width: 3;
            stroke-miterlimit: 10;
            stroke: #ef4444;
            fill: none;
            animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
        }
        
        .error-icon__line {
            stroke-dasharray: 54;
            stroke-dashoffset: 54;
            stroke-linecap: round;
            animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.6s forwards;
        }
        
        @keyframes stroke {
            100% {
                stroke-dashoffset: 0;
            }
        }
        
        @keyframes scale {
            0%, 100% {
                transform: none;
            }
            50% {
                transform: scale3d(1.1, 1.1, 1);
            }
        }
        
        .title {
            color: #1a1a1a;
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 16px;
        }
        
        .message {
            color: #6b7280;
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 40px;
        }
        
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%);
            color: #1a1a1a;
            text-decoration: none;
            padding: 16px 48px;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            letter-spacing: 0.5px;
            box-shadow: 0 8px 24px rgba(212, 175, 55, 0.3);
            transition: all 0.3s ease;
            border: none;
            cursor: pointer;
        }
        
        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 32px rgba(212, 175, 55, 0.4);
        }
        
        .footer {
            background: #fafafa;
            padding: 24px 40px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
        }
        
        .footer-text {
            color: #9ca3af;
            font-size: 13px;
        }
        
        /* Tablet and below */
        @media (max-width: 768px) {
            .header {
                padding: 32px 24px;
            }
            
            .logo {
                font-size: 32px;
            }
            
            .icon-container {
                width: 90px;
                height: 90px;
            }
            
            .error-icon {
                width: 90px;
                height: 90px;
            }
        }
        
        /* Mobile */
        @media (max-width: 640px) {
            body {
                padding: 12px;
            }
            
            .container {
                border-radius: 16px;
            }
            
            .header {
                padding: 28px 20px;
            }
            
            .logo {
                font-size: 28px;
                letter-spacing: 1px;
            }
            
            .tagline {
                font-size: 11px;
                letter-spacing: 2.5px;
            }
            
            .content {
                padding: 40px 24px;
            }
            
            .icon-container {
                width: 80px;
                height: 80px;
                margin-bottom: 24px;
            }
            
            .error-icon {
                width: 80px;
                height: 80px;
            }
            
            .title {
                font-size: 26px;
                margin-bottom: 12px;
            }
            
            .message {
                font-size: 15px;
                margin-bottom: 32px;
            }
            
            .button {
                padding: 14px 36px;
                font-size: 15px;
                border-radius: 10px;
            }
            
            .footer {
                padding: 20px 24px;
            }
            
            .footer-text {
                font-size: 12px;
            }
        }
        
        /* Small phones */
        @media (max-width: 480px) {
            .header {
                padding: 24px 16px;
            }
            
            .logo {
                font-size: 24px;
            }
            
            .tagline {
                font-size: 10px;
                letter-spacing: 2px;
            }
            
            .content {
                padding: 32px 20px;
            }
            
            .icon-container {
                width: 70px;
                height: 70px;
            }
            
            .error-icon {
                width: 70px;
                height: 70px;
            }
            
            .title {
                font-size: 22px;
            }
            
            .message {
                font-size: 14px;
                line-height: 1.5;
            }
            
            .button {
                padding: 12px 28px;
                font-size: 14px;
                width: 100%;
                max-width: 280px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">DRINKALL</div>
            <div class="tagline">Premium Beverages</div>
        </div>
        
        <div class="content">
            <div class="icon-container">
                <svg class="error-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                    <circle class="error-icon__circle" cx="26" cy="26" r="25" fill="none"/>
                    <line class="error-icon__line" x1="18" y1="18" x2="34" y2="34"/>
                    <line class="error-icon__line" x1="34" y1="18" x2="18" y2="34"/>
                </svg>
            </div>
            
            <h1 class="title">${title}</h1>
            <p class="message">${message}</p>
            
            <a href="${process.env.FRONTEND_URL || 'https://drinkall.vercel.app'}" class="button">
                Go to Homepage
            </a>
        </div>
        
        <div class="footer">
            <p class="footer-text">© ${new Date().getFullYear()} DRINKALL. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
};

export const generateVerificationEmailTemplate = (firstName, verificationUrl, userEmail, isResend = false) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify Your Email - DRINKALL</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #fafafa 0%, #f0f0f0 100%);
            min-height: 100vh;
            padding: 40px 20px;
        }
        
        .email-wrapper {
            max-width: 600px;
            margin: 0 auto;
        }
        
        .container {
            background: #ffffff;
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            animation: slideUp 0.6s ease-out;
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .header {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: 4px solid #d4af37;
        }
        
        .logo {
            color: #d4af37;
            font-size: 32px;
            font-weight: 700;
            letter-spacing: 1.5px;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            margin-bottom: 8px;
        }
        
        .tagline {
            color: #d4af37;
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 2px;
            text-transform: uppercase;
        }
        
        .content {
            padding: 50px 40px;
        }
        
        .title {
            color: #1a1a1a;
            font-size: 26px;
            font-weight: 600;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .greeting {
            color: #2c2c2c;
            font-size: 16px;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .greeting strong {
            color: #1a1a1a;
            font-weight: 600;
        }
        
        .message {
            color: #6b7280;
            font-size: 15px;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 30px;
        }
        
        .button-wrapper {
            text-align: center;
            padding: 20px 0;
        }
        
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%);
            color: #1a1a1a;
            text-decoration: none;
            padding: 16px 48px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            letter-spacing: 0.5px;
            box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
            transition: all 0.3s ease;
        }
        
        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
        }
        
        .divider {
            margin: 30px 0;
            height: 1px;
            background: linear-gradient(90deg, transparent 0%, #e5e7eb 50%, transparent 100%);
        }
        
        .alt-link-text {
            color: #6b7280;
            font-size: 13px;
            line-height: 1.5;
            text-align: center;
            margin-bottom: 10px;
        }
        
        .alt-link {
            background: #fafafa;
            border-left: 3px solid #d4af37;
            border-radius: 4px;
            padding: 12px;
            margin-bottom: 30px;
            word-break: break-all;
        }
        
        .alt-link a {
            color: #d4af37;
            font-size: 13px;
            text-decoration: none;
        }
        
        .notice-box {
            background: linear-gradient(135deg, #fff9e6 0%, #fff4d6 100%);
            border-left: 4px solid #d4af37;
            border-radius: 8px;
            padding: 16px;
        }
        
        .notice-text {
            color: #b8941f;
            font-size: 13px;
            font-weight: 500;
            margin: 0;
        }
        
        .notice-text strong {
            color: #1a1a1a;
        }
        
        .footer {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 30px 40px;
            border-top: 3px solid #d4af37;
        }
        
        .footer-text {
            color: #9ca3af;
            font-size: 12px;
            text-align: center;
            line-height: 1.5;
            margin-bottom: 10px;
        }
        
        .footer-copyright {
            color: #6b7280;
            font-size: 11px;
            text-align: center;
            margin: 0;
        }
        
        .bottom-info {
            text-align: center;
            padding: 20px;
        }
        
        .bottom-info-text {
            color: #9ca3af;
            font-size: 11px;
            margin: 0;
        }
        
        /* Mobile Responsive */
        @media (max-width: 640px) {
            body {
                padding: 20px 12px;
            }
            
            .header {
                padding: 32px 24px;
            }
            
            .logo {
                font-size: 28px;
                letter-spacing: 1px;
            }
            
            .tagline {
                font-size: 12px;
                letter-spacing: 1.5px;
            }
            
            .content {
                padding: 40px 24px;
            }
            
            .title {
                font-size: 22px;
            }
            
            .greeting {
                font-size: 15px;
            }
            
            .message {
                font-size: 14px;
            }
            
            .button {
                padding: 14px 36px;
                font-size: 15px;
                width: 100%;
                max-width: 300px;
            }
            
            .footer {
                padding: 24px 24px;
            }
        }
        
        @media (max-width: 480px) {
            .header {
                padding: 28px 20px;
            }
            
            .logo {
                font-size: 24px;
            }
            
            .tagline {
                font-size: 11px;
            }
            
            .content {
                padding: 32px 20px;
            }
            
            .title {
                font-size: 20px;
            }
            
            .button {
                padding: 12px 28px;
                font-size: 14px;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="container">
            <div class="header">
                <div class="logo">DRINKALL</div>
                <div class="tagline">Premium Beverages</div>
            </div>
            
            <div class="content">
                <h2 class="title">
                    ${isResend ? 'Verify Your Email' : 'Welcome to DRINKALL!'}
                </h2>
                
                <p class="greeting">
                    Hi <strong>${firstName}</strong>,
                </p>
                
                <p class="message">
                    ${isResend 
                        ? 'You requested a new verification email. Please click the button below to verify your email address.'
                        : 'Thank you for joining our exclusive community. We\'re excited to have you! To complete your registration, please verify your email address.'}
                </p>

                <div class="button-wrapper">
                    <a href="${verificationUrl}" style="display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%); color: #1a1a1a; text-decoration: none; padding: 16px 48px; border-radius: 8px; font-size: 16px; font-weight: 600; letter-spacing: 0.5px; box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3); transition: all 0.3s ease;">
                        Verify Email Address
                    </a>
                </div>

                <div class="divider"></div>

                <p class="alt-link-text">
                    If the button doesn't work, copy and paste this link into your browser:
                </p>
                <div class="alt-link">
                    <a href="${verificationUrl}">${verificationUrl}</a>
                </div>

                <div class="notice-box">
                    <p class="notice-text">
                        This verification link will expire in&nbsp;<strong>24 hours</strong>.
                    </p>
                </div>
            </div>
            
            <div class="footer">
                <p class="footer-text">
                    ${isResend 
                        ? 'If you didn\'t request this email, please ignore it.'
                        : 'If you didn\'t create this account, please ignore this email.'}
                </p>
                <p class="footer-copyright">
                    © ${new Date().getFullYear()} DRINKALL. All rights reserved.
                </p>
            </div>
        </div>
        
    `;
};

export const generateRaffleWinnerEmailTemplate = (fullName, ticket, raffleTitle, prizeDescription, userEmail) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Congratulations! You've Won a Raffle - DRINKALL</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #fafafa 0%, #f0f0f0 100%);
            min-height: 100vh;
            padding: 40px 20px;
        }
        
        .email-wrapper {
            max-width: 600px;
            margin: 0 auto;
        }
        
        .container {
            background: #ffffff;
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            animation: slideUp 0.6s ease-out;
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .header {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: 4px solid #d4af37;
        }
        
        .logo {
            color: #d4af37;
            font-size: 32px;
            font-weight: 700;
            letter-spacing: 1.5px;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            margin-bottom: 8px;
        }
        
        .tagline {
            color: #d4af37;
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 2px;
            text-transform: uppercase;
        }
        
        .content {
            padding: 50px 40px;
        }
        
        .title {
            color: #1a1a1a;
            font-size: 26px;
            font-weight: 600;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .greeting {
            color: #2c2c2c;
            font-size: 16px;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .greeting strong {
            color: #1a1a1a;
            font-weight: 600;
        }
        
        .message {
            color: #6b7280;
            font-size: 15px;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 30px;
        }
        
        .raffle-details {
            background: #fafafa;
            border-left: 3px solid #d4af37;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
        }
        
        .raffle-details h3 {
            color: #1a1a1a;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 10px;
        }
        
        .raffle-details p {
            color: #6b7280;
            font-size: 14px;
            line-height: 1.5;
            margin: 5px 0;
        }
        
        .button-wrapper {
            text-align: center;
            padding: 20px 0;
        }
        
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%);
            color: #1a1a1a;
            text-decoration: none;
            padding: 16px 48px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            letter-spacing: 0.5px;
            box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
            transition: all 0.3s ease;
        }
        
        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
        }
        
        .divider {
            margin: 30px 0;
            height: 1px;
            background: linear-gradient(90deg, transparent 0%, #e5e7eb 50%, transparent 100%);
        }
        
        .notice-box {
            background: linear-gradient(135deg, #fff9e6 0%, #fff4d6 100%);
            border-left: 4px solid #d4af37;
            border-radius: 8px;
            padding: 16px;
        }
        
        .notice-text {
            color: #b8941f;
            font-size: 13px;
            font-weight: 500;
            margin: 0;
        }
        
        .notice-text strong {
            color: #1a1a1a;
        }
        
        .footer {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 30px 40px;
            border-top: 3px solid #d4af37;
        }
        
        .footer-text {
            color: #9ca3af;
            font-size: 12px;
            text-align: center;
            line-height: 1.5;
            margin-bottom: 10px;
        }
        
        .footer-copyright {
            color: #6b7280;
            font-size: 11px;
            text-align: center;
            margin: 0;
        }
        
        .bottom-info {
            text-align: center;
            padding: 20px;
        }
        
        .bottom-info-text {
            color: #9ca3af;
            font-size: 11px;
            margin: 0;
        }
        
        /* Mobile Responsive */
        @media (max-width: 640px) {
            body {
                padding: 20px 12px;
            }
            
            .header {
                padding: 32px 24px;
            }
            
            .logo {
                font-size: 28px;
                letter-spacing: 1px;
            }
            
            .tagline {
                font-size: 12px;
                letter-spacing: 1.5px;
            }
            
            .content {
                padding: 40px 24px;
            }
            
            .title {
                font-size: 22px;
            }
            
            .greeting {
                font-size: 15px;
            }
            
            .message {
                font-size: 14px;
            }
            
            .raffle-details {
                padding: 16px;
            }
            
            .raffle-details h3 {
                font-size: 16px;
            }
            
            .raffle-details p {
                font-size: 13px;
            }
            
            .button {
                padding: 14px 36px;
                font-size: 15px;
                width: 100%;
                max-width: 300px;
            }
            
            .footer {
                padding: 24px 24px;
            }
        }
        
        @media (max-width: 480px) {
            .header {
                padding: 28px 20px;
            }
            
            .logo {
                font-size: 24px;
            }
            
            .tagline {
                font-size: 11px;
            }
            
            .content {
                padding: 32px 20px;
            }
            
            .title {
                font-size: 20px;
            }
            
            .raffle-details {
                padding: 12px;
            }
            
            .button {
                padding: 12px 28px;
                font-size: 14px;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="container">
            <div class="header">
                <div class="logo">DRINKALL</div>
                <div class="tagline">Premium Beverages</div>
            </div>
            
            <div class="content">
                <h2 class="title">Congratulations! You've Won a Raffle!</h2>
                
                <p class="greeting">Hi <strong>${fullName}</strong>,</p>
                
                <p class="message">We're thrilled to announce that you've won our raffle! Your ticket has been selected, and you're now the proud winner of an amazing prize.</p>
                
                <div class="raffle-details">
                    <h3>Raffle Details</h3>
                    <p><strong>Your Ticket:</strong> #${ticket}</p>
                    <br>
                    <p><strong>Raffle:</strong> ${raffleTitle}</p>
                    <p><strong>Prize:</strong> ${prizeDescription}</p>
                </div>
                
                
                <div class="divider"></div>
                
                <div class="notice-box">
                    <p class="notice-text">Instructions: We will contact you shortly with details on how to claim your prize. Please keep an eye on your email or phone for further updates.</p>
                </div>
            </div>
            
            <div class="footer">
                <p class="footer-text">Congratulations again on your win! If you have any questions, feel free to contact our support team.</p>
                <p class="footer-copyright">© ${new Date().getFullYear()} DRINKALL. All rights reserved.</p>
            </div>
        </div>
        
        <div class="bottom-info">
            <p class="bottom-info-text">This email was sent to ${userEmail}</p>
        </div>
    </div>
</body>
</html>
    `;
};
export const generateShipmentShippingEmailTemplate = (fullName, orderId, trackingId, carrier, userEmail) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Order Has Been Shipped - DRINKALL</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #fafafa 0%, #f0f0f0 100%);
            min-height: 100vh;
            padding: 40px 20px;
        }
        
        .email-wrapper {
            max-width: 600px;
            margin: 0 auto;
        }
        
        .container {
            background: #ffffff;
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            animation: slideUp 0.6s ease-out;
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .header {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: 4px solid #d4af37;
        }
        
        .logo {
            color: #d4af37;
            font-size: 32px;
            font-weight: 700;
            letter-spacing: 1.5px;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            margin-bottom: 8px;
        }
        
        .tagline {
            color: #d4af37;
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 2px;
            text-transform: uppercase;
        }
        
        .content {
            padding: 50px 40px;
        }
        
        .title {
            color: #1a1a1a;
            font-size: 26px;
            font-weight: 600;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .greeting {
            color: #2c2c2c;
            font-size: 16px;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .greeting strong {
            color: #1a1a1a;
            font-weight: 600;
        }
        
        .message {
            color: #6b7280;
            font-size: 15px;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 30px;
        }
        
        .shipment-details {
            background: #fafafa;
            border-left: 3px solid #d4af37;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
        }
        
        .shipment-details h3 {
            color: #1a1a1a;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 10px;
        }
        
        .shipment-details p {
            color: #6b7280;
            font-size: 14px;
            line-height: 1.5;
            margin: 5px 0;
        }
        
        .button-wrapper {
            text-align: center;
            padding: 20px 0;
        }
        
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%);
            color: #1a1a1a;
            text-decoration: none;
            padding: 16px 48px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            letter-spacing: 0.5px;
            box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
            transition: all 0.3s ease;
        }
        
        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
        }
        
        .divider {
            margin: 30px 0;
            height: 1px;
            background: linear-gradient(90deg, transparent 0%, #e5e7eb 50%, transparent 100%);
        }
        
        .notice-box {
            background: linear-gradient(135deg, #fff9e6 0%, #fff4d6 100%);
            border-left: 4px solid #d4af37;
            border-radius: 8px;
            padding: 16px;
        }
        
        .notice-text {
            color: #b8941f;
            font-size: 13px;
            font-weight: 500;
            margin: 0;
        }
        
        .notice-text strong {
            color: #1a1a1a;
        }
        
        .footer {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 30px 40px;
            border-top: 3px solid #d4af37;
        }
        
        .footer-text {
            color: #9ca3af;
            font-size: 12px;
            text-align: center;
            line-height: 1.5;
            margin-bottom: 10px;
        }
        
        .footer-copyright {
            color: #6b7280;
            font-size: 11px;
            text-align: center;
            margin: 0;
        }
        
        .bottom-info {
            text-align: center;
            padding: 20px;
        }
        
        .bottom-info-text {
            color: #9ca3af;
            font-size: 11px;
            margin: 0;
        }
        
        /* Mobile Responsive */
        @media (max-width: 640px) {
            body {
                padding: 20px 12px;
            }
            
            .header {
                padding: 32px 24px;
            }
            
            .logo {
                font-size: 28px;
                letter-spacing: 1px;
            }
            
            .tagline {
                font-size: 12px;
                letter-spacing: 1.5px;
            }
            
            .content {
                padding: 40px 24px;
            }
            
            .title {
                font-size: 22px;
            }
            
            .greeting {
                font-size: 15px;
            }
            
            .message {
                font-size: 14px;
            }
            
            .shipment-details {
                padding: 16px;
            }
            
            .shipment-details h3 {
                font-size: 16px;
            }
            
            .shipment-details p {
                font-size: 13px;
            }
            
            .button {
                padding: 14px 36px;
                font-size: 15px;
                width: 100%;
                max-width: 300px;
            }
            
            .footer {
                padding: 24px 24px;
            }
        }
        
        @media (max-width: 480px) {
            .header {
                padding: 28px 20px;
            }
            
            .logo {
                font-size: 24px;
            }
            
            .tagline {
                font-size: 11px;
            }
            
            .content {
                padding: 32px 20px;
            }
            
            .title {
                font-size: 20px;
            }
            
            .shipment-details {
                padding: 12px;
            }
            
            .button {
                padding: 12px 28px;
                font-size: 14px;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="container">
            <div class="header">
                <div class="logo">DRINKALL</div>
                <div class="tagline">Premium Beverages</div>
            </div>
            
            <div class="content">
                <h2 class="title">Your Order Has Been Shipped!</h2>
                
                <p class="greeting">Hi <strong>${fullName}</strong>,</p>
                
                <p class="message">Great news! Your order has been shipped and is on its way to you. You can track your package using the details below.</p>
                
                <div class="shipment-details">
                    <h3>Shipping Details</h3>
                    <p><strong>Order ID:</strong> ${orderId}</p>
                    <p><strong>Tracking Number:</strong> ${trackingId}</p>
                    <p><strong>Carrier:</strong> ${carrier}</p>
                </div>

                <div class="button-wrapper">
                    <a href="https://drinkall.aftership.com/${trackingId}" style="display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%); color: #1a1a1a; text-decoration: none; padding: 16px 48px; border-radius: 8px; font-size: 16px; font-weight: 600; letter-spacing: 0.5px; box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3); transition: all 0.3s ease;">
                        Track Your Package
                    </a>
                </div>
                
                <div class="divider"></div>
                
                <div class="notice-box">
                    <p class="notice-text">If you have any questions about your order, please contact our support team.</p>
                </div>
            </div>
            
            <div class="footer">
                <p class="footer-text">Thank you for shopping with DRINKALL! We hope you enjoy your premium beverages.</p>
                <p class="footer-copyright">© ${new Date().getFullYear()} DRINKALL. All rights reserved.</p>
            </div>
        </div>
        
        <div class="bottom-info">
            <p class="bottom-info-text">This email was sent to ${userEmail}</p>
        </div>
    </div>
</body>
</html>
    `;
};
export const generateResetPasswordEmailTemplate = (url, userEmail) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Order Has Been Shipped - DRINKALL</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #fafafa 0%, #f0f0f0 100%);
            min-height: 100vh;
            padding: 40px 20px;
        }
        
        .email-wrapper {
            max-width: 600px;
            margin: 0 auto;
        }
        
        .container {
            background: #ffffff;
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            animation: slideUp 0.6s ease-out;
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .header {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: 4px solid #d4af37;
        }
        
        .logo {
            color: #d4af37;
            font-size: 32px;
            font-weight: 700;
            letter-spacing: 1.5px;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            margin-bottom: 8px;
        }
        
        .tagline {
            color: #d4af37;
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 2px;
            text-transform: uppercase;
        }
        
        .content {
            padding: 50px 40px;
        }
        
        .title {
            color: #1a1a1a;
            font-size: 26px;
            font-weight: 600;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .greeting {
            color: #2c2c2c;
            font-size: 16px;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .greeting strong {
            color: #1a1a1a;
            font-weight: 600;
        }
        
        .message {
            color: #6b7280;
            font-size: 15px;
            line-height: 1.6;
            text-align: center;
            margin-bottom: 30px;
        }
        
        .shipment-details {
            background: #fafafa;
            border-left: 3px solid #d4af37;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
        }
        
        .shipment-details h3 {
            color: #1a1a1a;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 10px;
        }
        
        .shipment-details p {
            color: #6b7280;
            font-size: 14px;
            line-height: 1.5;
            margin: 5px 0;
        }
        
        .button-wrapper {
            text-align: center;
            padding: 20px 0;
        }
        
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%);
            color: #1a1a1a;
            text-decoration: none;
            padding: 16px 48px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            letter-spacing: 0.5px;
            box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
            transition: all 0.3s ease;
        }
        
        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
        }
        
        .divider {
            margin: 30px 0;
            height: 1px;
            background: linear-gradient(90deg, transparent 0%, #e5e7eb 50%, transparent 100%);
        }
        
        .notice-box {
            background: linear-gradient(135deg, #fff9e6 0%, #fff4d6 100%);
            border-left: 4px solid #d4af37;
            border-radius: 8px;
            padding: 16px;
        }
        
        .notice-text {
            color: #b8941f;
            font-size: 13px;
            font-weight: 500;
            margin: 0;
        }
        
        .notice-text strong {
            color: #1a1a1a;
        }
        
        .footer {
            background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
            padding: 30px 40px;
            border-top: 3px solid #d4af37;
        }
        
        .footer-text {
            color: #9ca3af;
            font-size: 12px;
            text-align: center;
            line-height: 1.5;
            margin-bottom: 10px;
        }
        
        .footer-copyright {
            color: #6b7280;
            font-size: 11px;
            text-align: center;
            margin: 0;
        }
        
        .bottom-info {
            text-align: center;
            padding: 20px;
        }
        
        .bottom-info-text {
            color: #9ca3af;
            font-size: 11px;
            margin: 0;
        }
        
        /* Mobile Responsive */
        @media (max-width: 640px) {
            body {
                padding: 20px 12px;
            }
            
            .header {
                padding: 32px 24px;
            }
            
            .logo {
                font-size: 28px;
                letter-spacing: 1px;
            }
            
            .tagline {
                font-size: 12px;
                letter-spacing: 1.5px;
            }
            
            .content {
                padding: 40px 24px;
            }
            
            .title {
                font-size: 22px;
            }
            
            .greeting {
                font-size: 15px;
            }
            
            .message {
                font-size: 14px;
            }
            
            .shipment-details {
                padding: 16px;
            }
            
            .shipment-details h3 {
                font-size: 16px;
            }
            
            .shipment-details p {
                font-size: 13px;
            }
            
            .button {
                padding: 14px 36px;
                font-size: 15px;
                width: 100%;
                max-width: 300px;
            }
            
            .footer {
                padding: 24px 24px;
            }
        }
        
        @media (max-width: 480px) {
            .header {
                padding: 28px 20px;
            }
            
            .logo {
                font-size: 24px;
            }
            
            .tagline {
                font-size: 11px;
            }
            
            .content {
                padding: 32px 20px;
            }
            
            .title {
                font-size: 20px;
            }
            
            .shipment-details {
                padding: 12px;
            }
            
            .button {
                padding: 12px 28px;
                font-size: 14px;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="container">
            <div class="header">
                <div class="logo">DRINKALL</div>
                <div class="tagline">Premium Beverages</div>
            </div>
            
            <div class="content">
                <h2 class="title">You have requested a password reset</h2>

                <div class="button-wrapper">
                    <a href="${url}" style="display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%); color: #1a1a1a; text-decoration: none; padding: 16px 48px; border-radius: 8px; font-size: 16px; font-weight: 600; letter-spacing: 0.5px; box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3); transition: all 0.3s ease;">
                        Reset Password
                    </a>
                </div>
                
                <div class="divider"></div>
                
                <div class="notice-box">
                    <p class="notice-text">If you have any other concerns, please contact our support team.</p>
                </div>
            </div>
            
            <div class="footer">
                <p class="footer-text">Thank you for choosing DRINKALL! We hope you enjoy your premium beverages.</p>
                <p class="footer-copyright">© ${new Date().getFullYear()} DRINKALL. All rights reserved.</p>
            </div>
        </div>
        
        <div class="bottom-info">
            <p class="bottom-info-text">This email was sent to ${userEmail}</p>
        </div>
    </div>
</body>
</html>
    `;
};