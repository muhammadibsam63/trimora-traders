import { motion } from 'motion/react'
import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'

import { AdminShell } from './components/AdminShell'
import { CartDrawer } from './components/CartDrawer'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { CartProvider } from './lib/cart'
import { WishlistProvider } from './lib/wishlist'
import { About } from './pages/About'
import { Account } from './pages/Account'
import { AccountOrder } from './pages/AccountOrder'
import { AdminActivity } from './pages/admin/AdminActivity'
import { AdminAdmins } from './pages/admin/AdminAdmins'
import { AdminContent } from './pages/admin/AdminContent'
import { AdminCoupons } from './pages/admin/AdminCoupons'
import { AdminCustomers, AdminCategories, AdminReviews } from './pages/admin/AdminCustomers'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminInventory } from './pages/admin/AdminInventory'
import { AdminLogin } from './pages/admin/AdminLogin'
import { AdminNewsletter } from './pages/admin/AdminNewsletter'
import { AdminOrders } from './pages/admin/AdminOrders'
import { AdminPayments } from './pages/admin/AdminPayments'
import { AdminProducts } from './pages/admin/AdminProducts'
import { AdminReturns } from './pages/admin/AdminReturns'
import { AdminSettings } from './pages/admin/AdminSettings'
import { AdminCouriers, AdminShipping } from './pages/admin/AdminShipping'
import { Cart } from './pages/Cart'
import { Checkout, OrderConfirmed } from './pages/Checkout'
import { Collections } from './pages/Collections'
import { Contact } from './pages/Contact'
import { ForgotPassword } from './pages/ForgotPassword'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Policy } from './pages/Policy'
import { Product } from './pages/Product'
import { ResetPassword } from './pages/ResetPassword'
import { Shop } from './pages/Shop'
import { Signup } from './pages/Signup'
import { TrackOrder } from './pages/TrackOrder'
import { VerifyEmail } from './pages/VerifyEmail'
import { Wishlist } from './pages/Wishlist'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function Pages() {
  const location = useLocation()
  // No exit animation: an unfinished exit transition can leave the previous
  // page mounted and block navigation entirely.
  return (
    <motion.main
      key={location.pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-[70vh]"
    >
      <Routes location={location}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="new-arrivals" element={<Shop />} />
        <Route path="best-sellers" element={<Shop />} />
        <Route path="offers" element={<Shop />} />
        <Route path="search" element={<Shop />} />
        <Route path="collections" element={<Collections />} />
        <Route path="collections/:slug" element={<Shop />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="order/:reference" element={<OrderConfirmed />} />
        <Route path="track-order" element={<TrackOrder />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="shipping-policy" element={<Policy pageKey="shipping-policy" />} />
        <Route path="return-policy" element={<Policy pageKey="return-policy" />} />
        <Route path="privacy-policy" element={<Policy pageKey="privacy-policy" />} />
        <Route path="terms" element={<Policy pageKey="terms" />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        <Route path="account" element={<Account />} />
        <Route path="account/orders" element={<Account section="orders" />} />
        <Route path="account/orders/:id" element={<AccountOrder mode="order" />} />
        <Route path="account/tracking/:id" element={<AccountOrder mode="tracking" />} />
        <Route path="account/addresses" element={<Account section="addresses" />} />
        <Route path="account/profile" element={<Account section="profile" />} />
        <Route path="account/security" element={<Account section="security" />} />
        <Route path="account/notifications" element={<Account section="notifications" />} />
        <Route path="account/returns" element={<Account section="returns" />} />
        <Route path="account/reviews" element={<Account section="reviews" />} />
        <Route path="account/invoices" element={<Account section="orders" />} />
        <Route path="account/wishlist" element={<Wishlist />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="admin" element={<AdminLogin />} />
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin/*" element={<AdminShell />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="returns" element={<AdminReturns />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="shipments" element={<AdminShipping />} />
          <Route path="couriers" element={<AdminCouriers />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="newsletter" element={<AdminNewsletter />} />
          <Route path="content" element={<AdminContent />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="admins" element={<AdminAdmins />} />
          <Route path="activity" element={<AdminActivity />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </motion.main>
  )
}

function Chrome() {
  const { pathname } = useLocation()
  const admin = pathname.startsWith('/admin')
  return (
    <>
      <ScrollToTop />
      {!admin && <Nav />}
      <Pages />
      {!admin && <Footer />}
      {!admin && <CartDrawer />}
    </>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <WishlistProvider>
          <Chrome />
        </WishlistProvider>
      </CartProvider>
    </BrowserRouter>
  )
}
