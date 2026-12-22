import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ShopProvider } from './context/ShopContext'
import { StoreLayout } from './components/layout/StoreLayout'
import { HomePage } from './pages/HomePage'
import { CollectionsPage } from './pages/CollectionsPage'
import { ProductPage } from './pages/ProductPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { HelpPage } from './pages/HelpPage'
import { ReturnsPolicyPage } from './pages/ReturnsPolicyPage'
import { ShippingPolicyPage } from './pages/ShippingPolicyPage'
import { TermsPage } from './pages/TermsPage'
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage'
import { TrackOrderPage } from './pages/TrackOrderPage'
import { CartPage } from './pages/CartPage'
import { WishlistPage } from './pages/WishlistPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ProfilePage } from './pages/ProfilePage'
import { OrdersPage } from './pages/OrdersPage'
import { ReturnRequestPage } from './pages/ReturnRequestPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { AdminPage } from './pages/AdminPage'
import './App.css'

export default function App() {
  return <ShopProvider><BrowserRouter><Routes>
    <Route path="/admin/*" element={<AdminPage />} />
    <Route element={<StoreLayout />}>
    <Route index element={<HomePage />} />
    <Route path="shop" element={<CollectionsPage />} />
    <Route path="product/:id" element={<ProductPage />} />
    <Route path="about" element={<AboutPage />} />
    <Route path="contact" element={<ContactPage />} />
    <Route path="help" element={<HelpPage />} />
    <Route path="returns" element={<ReturnsPolicyPage />} />
    <Route path="shipping" element={<ShippingPolicyPage />} />
    <Route path="terms" element={<TermsPage />} />
    <Route path="privacy" element={<PrivacyPolicyPage />} />
    <Route path="track-order" element={<TrackOrderPage />} />
    <Route path="cart" element={<CartPage />} />
    <Route path="wishlist" element={<WishlistPage />} />
    <Route path="checkout" element={<CheckoutPage />} />
    <Route path="login" element={<LoginPage />} />
    <Route path="register" element={<RegisterPage />} />
    <Route path="profile" element={<ProfilePage />} />
    <Route path="orders" element={<OrdersPage />} />
    <Route path="orders/:number/return" element={<ReturnRequestPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route></Routes></BrowserRouter></ShopProvider>
}

