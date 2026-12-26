import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  QrCode,
  Settings,
  SlidersHorizontal,
  Tag,
  Users,
} from 'lucide-react';
import type {
  AdminSessionState,
  AdminStats,
  Banner,
  Category,
  Customer,
  GalleryItem,
  Offer,
  Product,
  SiteConfig,
} from '../types';
import { navigateTo } from '../lib/format';
import { adminFetch, setAdminToken } from '../components/admin/adminApi';
import { CategoriesPanel, ProductsPanel } from '../components/admin/CatalogPanels';
import { BannersPanel, OffersPanel } from '../components/admin/PromotionsPanels';
import { CustomersPanel, QrCodesPanel } from '../components/admin/AudiencePanels';
import { GalleryPanel, SettingsPanel } from '../components/admin/ContentPanels';
import { PlannerSettingsPanel } from '../components/admin/PlannerSettingsPanel';

interface AdminOverviewData {
  stats: AdminStats;
  categories: Category[];
  products: Product[];
  offers: Offer[];
  banners: Banner[];
  customers: Customer[];
  gallery: GalleryItem[];
  siteConfig: SiteConfig;
  serverTimeIst: string;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'offers'
  | 'banners'
  | 'planners'
  | 'customers'
  | 'qr'
  | 'gallery'
  | 'settings';

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
  { id: 'offers', label: 'Offers', icon: Tag },
  { id: 'banners', label: 'Banners', icon: Megaphone },
  { id: 'planners', label: 'Planners & Discounts', icon: SlidersHorizontal },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'qr', label: 'QR Codes', icon: QrCode },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminPage({ onSiteUpdated }: { onSiteUpdated: () => void }) {
  const [session, setSession] = useState<AdminSessionState | null>(null);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Auth form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadSession = useCallback(async () => {
    try {
      const state = await adminFetch<AdminSessionState>('/api/admin/session');
      setSession(state);
      return state;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadOverview = useCallback(async () => {
    const data = await adminFetch<AdminOverviewData>('/api/admin/overview');
    setOverview(data);
    onSiteUpdated();
  }, [onSiteUpdated]);

  useEffect(() => {
    loadSession().then((s) => {
      if (s?.authenticated) {
        loadOverview().catch(() => {});
      }
    });
  }, [loadSession, loadOverview]);

  useEffect(() => {
    const onExpired = () => {
      setOverview(null);
      setAuthError('Your session ended. Please sign in again.');
      loadSession();
    };
    // Delete and toggle buttons have no error box of their own; never fail silently.
    const onRejected = (e: PromiseRejectionEvent) => {
      if ((e.reason as { status?: number })?.status !== 401) {
        window.alert(e.reason instanceof Error ? e.reason.message : 'That action failed.');
      }
    };
    window.addEventListener('admin-session-expired', onExpired);
    window.addEventListener('unhandledrejection', onRejected);
    return () => {
      window.removeEventListener('admin-session-expired', onExpired);
      window.removeEventListener('unhandledrejection', onRejected);
    };
  }, [loadSession]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await adminFetch<{ token: string; admin: { email: string; name: string } }>(
        '/api/admin/setup',
        {
          method: 'POST',
          body: JSON.stringify({ name, email, password }),
        }
      );
      setAdminToken(res.token);
      setPassword('');
      await loadSession();
      await loadOverview();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await adminFetch<{ token: string; admin: { email: string; name: string } }>(
        '/api/admin/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );
      setAdminToken(res.token);
      setPassword('');
      await loadSession();
      await loadOverview();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminFetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // Ignore logout network error
    }
    setAdminToken(null);
    setOverview(null);
    await loadSession();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#101010] text-[#A5A19A] flex items-center justify-center text-sm">
        Loading Owner Portal...
      </div>
    );
  }

  // First-run setup or Sign-in view
  if (!session?.authenticated) {
    const isSetup = Boolean(session?.requiresSetup);
    return (
      <div className="min-h-screen bg-[#101010] text-[#F6F0E5] flex flex-col">
        <header className="px-6 h-16 flex items-center justify-between border-b border-[#C9A45C]/15">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="font-display text-2xl font-semibold text-[#F6F0E5]"
          >
            Richie Rich
          </a>
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="inline-flex items-center gap-1.5 text-xs text-[#A5A19A] hover:text-[#F6F0E5] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Website
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-5">
          <div className="w-full max-w-md p-7 sm:p-8 bg-[#181715] border border-[#C9A45C]/25 rounded-sm">
            <p className="text-xs tracking-[0.14em] uppercase text-[#C9A45C] font-medium">
              Owner Portal
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F6F0E5]">
              {isSetup ? 'Claim Owner Access' : 'Sign In'}
            </h1>
            <p className="mt-2 text-xs text-[#A5A19A] leading-relaxed">
              {isSetup
                ? 'First-time setup: choose your owner email and password to lock the admin dashboard. This form disables automatically once saved.'
                : 'Enter your owner credentials to manage menu items, offers, banners, gallery, and customer opt-ins.'}
            </p>

            <form onSubmit={isSetup ? handleSetup : handleLogin} className="mt-6 space-y-4">
              {isSetup && (
                <div>
                  <label htmlFor="admin-name" className="block text-xs text-[#A5A19A] mb-1.5">
                    Owner Name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-11 px-3.5 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-xs text-[#A5A19A] mb-1.5">
                  Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@richierich.in"
                  className="w-full h-11 px-3.5 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs text-[#A5A19A] mb-1.5">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={isSetup ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSetup ? 'Minimum 8 characters' : 'Enter your password'}
                  className="w-full h-11 px-3.5 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs text-[#F2A6A6] bg-[#3A1B1B]/60 border border-[#F2A6A6]/25 px-3 py-2 rounded-sm">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 text-sm font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'Please wait...'
                  : isSetup
                  ? 'Create Owner Account'
                  : 'Sign In to Dashboard'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#101010] text-[#F6F0E5] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-[#141311] border-b lg:border-b-0 lg:border-r border-[#C9A45C]/15 flex flex-col">
        <div className="px-5 h-16 flex items-center justify-between border-b border-[#F6F0E5]/8">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="font-display text-2xl font-semibold text-[#F6F0E5] hover:text-[#E5C98A] cursor-pointer"
          >
            Richie Rich
          </button>
          <span className="text-[11px] text-[#C9A45C]">Admin</span>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C9A45C]/15 text-[#E5C98A] border border-[#C9A45C]/30'
                    : 'text-[#A5A19A] hover:text-[#F6F0E5] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#F6F0E5]/8 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="text-[#A5A19A] hover:text-[#F6F0E5] cursor-pointer whitespace-nowrap"
          >
            View Site
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
        {!overview ? (
          <p className="text-sm text-[#A5A19A]">Loading dashboard data...</p>
        ) : (
          <div className="max-w-5xl mx-auto">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-[#F6F0E5]/8">
                  <div>
                    <p className="text-xs text-[#C9A45C] tracking-wide">Dashboard Overview</p>
                    <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#F6F0E5]">
                      Welcome, {session.name || 'Owner'}
                    </h1>
                  </div>
                  <p className="font-mono tabular-nums text-xs text-[#A5A19A]">
                    {overview.serverTimeIst}
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Customers', value: overview.stats.totalCustomers },
                    { label: 'WhatsApp Opt-ins', value: overview.stats.whatsappOptIns },
                    { label: 'Menu Products', value: overview.stats.totalProducts },
                    { label: 'Active Offers', value: overview.stats.activeOffers },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-5 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm"
                    >
                      <p className="text-xs text-[#A5A19A]">{stat.label}</p>
                      <p className="mt-2 font-mono tabular-nums text-3xl text-[#E5C98A]">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Scheduled Offers', value: overview.stats.scheduledOffers },
                    { label: 'Draft Offers', value: overview.stats.draftOffers },
                    { label: 'Expired Offers', value: overview.stats.expiredOffers },
                    { label: 'Categories', value: overview.stats.totalCategories },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-4 bg-[#141311] border border-[#F6F0E5]/8 rounded-sm"
                    >
                      <p className="text-xs text-[#A5A19A]">{stat.label}</p>
                      <p className="mt-1.5 font-mono tabular-nums text-xl text-[#F6F0E5]">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="bg-[#181715] border border-[#F6F0E5]/10 rounded-sm">
                  <div className="px-5 py-4 border-b border-[#F6F0E5]/8 flex items-center justify-between">
                    <h2 className="font-display text-xl font-semibold text-[#F6F0E5]">
                      Recent Registrations
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('customers')}
                      className="text-xs text-[#C9A45C] hover:text-[#E5C98A] cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  {overview.stats.recentRegistrations.length === 0 ? (
                    <p className="p-6 text-xs text-[#A5A19A]">
                      No registrations yet. Generate a counter QR code from the QR Codes tab to start building your customer list.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#F6F0E5]/6">
                      {overview.stats.recentRegistrations.map((c) => (
                        <div key={c.id} className="px-5 py-3 flex items-center justify-between text-xs">
                          <div>
                            <p className="text-[#F6F0E5] font-medium">{c.name}</p>
                            <p className="text-[#A5A19A] font-mono tabular-nums">{c.mobile}</p>
                          </div>
                          <span className="text-[#A5A19A] capitalize">{c.registrationSource}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <ProductsPanel
                products={overview.products}
                categories={overview.categories}
                onRefresh={loadOverview}
              />
            )}

            {activeTab === 'categories' && (
              <CategoriesPanel
                categories={overview.categories}
                products={overview.products}
                onRefresh={loadOverview}
              />
            )}

            {activeTab === 'offers' && (
              <OffersPanel
                offers={overview.offers}
                categories={overview.categories}
                serverTimeIst={overview.serverTimeIst}
                onRefresh={loadOverview}
              />
            )}

            {activeTab === 'banners' && (
              <BannersPanel banners={overview.banners} onRefresh={loadOverview} />
            )}

            {activeTab === 'planners' && (
              <PlannerSettingsPanel
                config={overview.siteConfig}
                categories={overview.categories}
                onRefresh={loadOverview}
              />
            )}

            {activeTab === 'customers' && (
              <CustomersPanel customers={overview.customers} onRefresh={loadOverview} />
            )}

            {activeTab === 'qr' && <QrCodesPanel />}

            {activeTab === 'gallery' && (
              <GalleryPanel items={overview.gallery} onRefresh={loadOverview} />
            )}

            {activeTab === 'settings' && (
              <SettingsPanel
                config={overview.siteConfig}
                categories={overview.categories}
                onRefresh={loadOverview}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
