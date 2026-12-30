import TermsPage from "./pages/TermsPage.jsx";
import SolutionsWorkshopManagementPage from "./pages/SolutionsWorkshopManagementPage.jsx";
import SolutionsInventoryManagementPage from "./pages/SolutionsInventoryManagementPage.jsx";
import SolutionsCustomerManagementPage from "./pages/SolutionsCustomerManagementPage.jsx";
import SolutionsDealershipManagementPage from "./pages/SolutionsDealershipManagementPage.jsx";
import SolutionsInvoicingAccountingPage from "./pages/SolutionsInvoicingAccountingPage.jsx";
import SolutionsTechnicianProductivityPage from "./pages/SolutionsTechnicianProductivityPage.jsx";
import Home from "./pages/Home.jsx";
import SolutionsPage from "./pages/SolutionsPage.jsx";
import PlatformPage from "./pages/PlatformPage.jsx";
import HowItWorksPage from "./pages/HowItWorksPage.jsx";
import ValuePage from "./pages/ValuePage.jsx";
import FeaturesPage from "./pages/FeaturesPage.jsx";
import PricingPage from "./pages/PricingPage.jsx";
import ResourcesAutomationVersusDigitisationPage from "./pages/ResourcesAutomationVersusDigitisationPage.jsx";
import ResourcesInventoryToCashPage from "./pages/ResourcesInventoryToCashPage.jsx";
import ResourcesChoosingAutomotiveSoftwarePage from "./pages/ResourcesChoosingAutomotiveSoftwarePage.jsx";
import ResourcesPage from "./pages/ResourcesPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import NetworkPage from "./pages/NetworkPage.jsx";
import FuturePage from "./pages/FuturePage.jsx";
import PrivacyPage from "./pages/PrivacyPage.jsx";
import AccountLoginPage from "./pages/AccountLoginPage.jsx";
import AccountResetPage from "./pages/AccountResetPage.jsx";
import AccountSignupPage from "./pages/AccountSignupPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
export const pages = {
  "/solutions/workshop-management/": SolutionsWorkshopManagementPage,
  "/solutions/inventory-management/": SolutionsInventoryManagementPage,
  "/solutions/customer-management/": SolutionsCustomerManagementPage,
  "/solutions/dealership-management/": SolutionsDealershipManagementPage,
  "/solutions/invoicing-accounting/": SolutionsInvoicingAccountingPage,
  "/solutions/technician-productivity/": SolutionsTechnicianProductivityPage,
  "/": Home,
  "/solutions/": SolutionsPage,
  "/platform.html": PlatformPage,
  "/how-it-works.html": HowItWorksPage,
  "/value.html": ValuePage,
  "/features/": FeaturesPage,
  "/pricing/": PricingPage,
  "/resources/automation-versus-digitisation/":
    ResourcesAutomationVersusDigitisationPage,
  "/resources/inventory-to-cash/": ResourcesInventoryToCashPage,
  "/resources/choosing-automotive-software/":
    ResourcesChoosingAutomotiveSoftwarePage,
  "/resources/": ResourcesPage,
  "/contact/": ContactPage,
  "/network.html": NetworkPage,
  "/future.html": FuturePage,
  "/start.html": AccountSignupPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/account/login/": AccountLoginPage,
  "/account/reset/": AccountResetPage,
  "/account/signup/": AccountSignupPage,
  "/404.html": NotFoundPage,
};
