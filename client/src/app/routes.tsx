import { createBrowserRouter } from "react-router";
import React, { Suspense, lazy } from 'react';
import { CustomerLayout } from "./components/layouts/CustomerLayout";
import { ProviderLayout } from "./components/layouts/ProviderLayout";
import { AdminLayout } from "./components/layouts/AdminLayout";
import { PageWrapper } from "./components/layouts/PageWrapper";

// Lazy Loaded Components
const LandingPage = lazy(() => import("./components/LandingPage").then(module => ({ default: module.LandingPage })));
const Login = lazy(() => import("./components/auth/Login").then(module => ({ default: module.Login })));
const Signup = lazy(() => import("./components/auth/Signup").then(module => ({ default: module.Signup })));
const CustomerDashboard = lazy(() => import("./components/customer/CustomerDashboard").then(module => ({ default: module.CustomerDashboard })));
const ServiceListing = lazy(() => import("./components/customer/ServiceListing").then(module => ({ default: module.ServiceListing })));
const BookingPage = lazy(() => import("./components/customer/BookingPage").then(module => ({ default: module.BookingPage })));
const BookingStatus = lazy(() => import("./components/customer/BookingStatus").then(module => ({ default: module.BookingStatus })));
const Favorites = lazy(() => import("./components/customer/Favorites").then(module => ({ default: module.Favorites })));
const ProfileSettings = lazy(() => import("./components/customer/ProfileSettings").then(module => ({ default: module.ProfileSettings })));
const HelpCenter = lazy(() => import("./components/customer/HelpCenter").then(module => ({ default: module.HelpCenter })));
const ProviderDashboard = lazy(() => import("./components/provider/ProviderDashboard").then(module => ({ default: module.ProviderDashboard })));
const BookingManagement = lazy(() => import("./components/provider/BookingManagement").then(module => ({ default: module.BookingManagement })));
const ScheduleView = lazy(() => import("./components/provider/ScheduleView").then(module => ({ default: module.ScheduleView })));
const ServiceManagement = lazy(() => import("./components/provider/ServiceManagement").then(module => ({ default: module.ServiceManagement })));
const ProviderAnalytics = lazy(() => import("./components/provider/ProviderAnalytics").then(module => ({ default: module.ProviderAnalytics })));
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard").then(module => ({ default: module.AdminDashboard })));
const ProviderApproval = lazy(() => import("./components/admin/ProviderApproval").then(module => ({ default: module.ProviderApproval })));
const LocationManagement = lazy(() => import("./components/admin/LocationManagement").then(module => ({ default: module.LocationManagement })));
const CategoryManagement = lazy(() => import("./components/admin/CategoryManagement").then(module => ({ default: module.CategoryManagement })));
const BookingMonitoring = lazy(() => import("./components/admin/BookingMonitoring").then(module => ({ default: module.BookingMonitoring })));
const AdminProfile = lazy(() => import("./components/admin/AdminProfile").then(module => ({ default: module.AdminProfile })));
const AdminSettings = lazy(() => import("./components/admin/AdminSettings").then(module => ({ default: module.AdminSettings })));
const ServiceApproval = lazy(() => import("./components/admin/ServiceApproval").then(module => ({ default: module.ServiceApproval })));
const HelpManagement = lazy(() => import("./components/admin/HelpManagement").then(module => ({ default: module.HelpManagement })));
const VerificationSettings = lazy(() => import("./components/admin/VerificationSettings").then(module => ({ default: module.VerificationSettings })));
const IdentityReview = lazy(() => import("./components/admin/IdentityReview").then(module => ({ default: module.IdentityReview })));
const VerificationCenter = lazy(() => import("./components/provider/VerificationCenter").then(module => ({ default: module.VerificationCenter })));
const NotFound = lazy(() => import("./components/NotFound").then(module => ({ default: module.NotFound })));
const Offline = lazy(() => import("./components/Offline").then(module => ({ default: module.Offline })));

const Loading = () => (
  <div className="flex items-center justify-center p-8 min-h-[400px]">
    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Suspense fallback={<Loading />}><PageWrapper><LandingPage /></PageWrapper></Suspense>,
  },
  {
    path: "/help",
    element: <Suspense fallback={<Loading />}><PageWrapper><HelpCenter /></PageWrapper></Suspense>,
  },
  {
    path: "/login",
    element: <Suspense fallback={<Loading />}><PageWrapper><Login /></PageWrapper></Suspense>,
  },
  {
    path: "/signup",
    element: <Suspense fallback={<Loading />}><PageWrapper><Signup /></PageWrapper></Suspense>,
  },
  {
    path: "/offline",
    element: <Suspense fallback={<Loading />}><PageWrapper><Offline /></PageWrapper></Suspense>,
  },
  {
    path: "/customer",
    element: <CustomerLayout />,
    children: [
      { index: true, element: <Suspense fallback={<Loading />}><PageWrapper><CustomerDashboard /></PageWrapper></Suspense> },
      { path: "services", element: <Suspense fallback={<Loading />}><PageWrapper><ServiceListing /></PageWrapper></Suspense> },
      { path: "services/:category", element: <Suspense fallback={<Loading />}><PageWrapper><ServiceListing /></PageWrapper></Suspense> },
      { path: "book/:serviceId", element: <Suspense fallback={<Loading />}><PageWrapper><BookingPage /></PageWrapper></Suspense> },
      { path: "bookings", element: <Suspense fallback={<Loading />}><PageWrapper><BookingStatus /></PageWrapper></Suspense> },
      { path: "favorites", element: <Suspense fallback={<Loading />}><PageWrapper><Favorites /></PageWrapper></Suspense> },
      { path: "settings", element: <Suspense fallback={<Loading />}><PageWrapper><ProfileSettings /></PageWrapper></Suspense> },
      { path: "help", element: <Suspense fallback={<Loading />}><PageWrapper><HelpCenter /></PageWrapper></Suspense> },
    ],
  },
  {
    path: "/provider",
    element: <ProviderLayout />,
    children: [
      { index: true, element: <Suspense fallback={<Loading />}><PageWrapper><ProviderDashboard /></PageWrapper></Suspense> },
      { path: "bookings", element: <Suspense fallback={<Loading />}><PageWrapper><BookingManagement /></PageWrapper></Suspense> },
      { path: "schedule", element: <Suspense fallback={<Loading />}><PageWrapper><ScheduleView /></PageWrapper></Suspense> },
      { path: "services", element: <Suspense fallback={<Loading />}><PageWrapper><ServiceManagement /></PageWrapper></Suspense> },
      { path: "analytics", element: <Suspense fallback={<Loading />}><PageWrapper><ProviderAnalytics /></PageWrapper></Suspense> },
      { path: "profile", element: <Suspense fallback={<Loading />}><PageWrapper><ProfileSettings /></PageWrapper></Suspense> },
      { path: "verification", element: <Suspense fallback={<Loading />}><PageWrapper><VerificationCenter /></PageWrapper></Suspense> },
      { path: "help", element: <Suspense fallback={<Loading />}><PageWrapper><HelpCenter /></PageWrapper></Suspense> },
    ],
  },
  {
    path: "/admin",
    element: <AdminLayout />,
    children: [
      { index: true, element: <Suspense fallback={<Loading />}><PageWrapper><AdminDashboard /></PageWrapper></Suspense> },
      { path: "providers", element: <Suspense fallback={<Loading />}><PageWrapper><ProviderApproval /></PageWrapper></Suspense> },
      { path: "locations", element: <Suspense fallback={<Loading />}><PageWrapper><LocationManagement /></PageWrapper></Suspense> },
      { path: "categories", element: <Suspense fallback={<Loading />}><PageWrapper><CategoryManagement /></PageWrapper></Suspense> },
      { path: "bookings", element: <Suspense fallback={<Loading />}><PageWrapper><BookingMonitoring /></PageWrapper></Suspense> },
      { path: "services", element: <Suspense fallback={<Loading />}><PageWrapper><ServiceApproval /></PageWrapper></Suspense> },
      { path: "verification-setup", element: <Suspense fallback={<Loading />}><PageWrapper><VerificationSettings /></PageWrapper></Suspense> },
      { path: "identity-review", element: <Suspense fallback={<Loading />}><PageWrapper><IdentityReview /></PageWrapper></Suspense> },
      { path: "profile", element: <Suspense fallback={<Loading />}><PageWrapper><AdminProfile /></PageWrapper></Suspense> },
      { path: "settings", element: <Suspense fallback={<Loading />}><PageWrapper><AdminSettings /></PageWrapper></Suspense> },
      { path: "help", element: <Suspense fallback={<Loading />}><PageWrapper><HelpManagement /></PageWrapper></Suspense> },
    ],
  },
  {
    path: "*",
    element: <Suspense fallback={<Loading />}><PageWrapper><NotFound /></PageWrapper></Suspense>,
  },
]);