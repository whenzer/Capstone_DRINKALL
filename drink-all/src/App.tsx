import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import ShopPage from './pages/ShopPage'
import CartPage from './pages/CartPage'
import PurchasesPage from './pages/PurchasesPage'
import CheckoutPage from './pages/CheckoutPage'
import ThankYouPage from './pages/ThankYouPage'
import ProductPage from './pages/ProductPage'
import BlogPage from './pages/BlogPage'
import MiniGame from './pages/MiniGame'
import RafflesPage from './pages/RafflesPage'
import TermsPage from './pages/TermsPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import AdminLayout from './admin/AdminLayout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
  <Route path="/shop" element={<ShopPage />} />
  <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/purchases" element={<PurchasesPage />} />
        <Route path="/thank-you" element={<ThankYouPage />} />
        <Route path="/blogs" element={<BlogPage />} />
        <Route path="/mini-game" element={<MiniGame />} />
        <Route path="/raffles" element={<RafflesPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/admin/*" element={<AdminLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
