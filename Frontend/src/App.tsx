import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { Product, User, SiteSettings } from './types';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Catalog } from './components/Catalog';
import { ContactSection } from './components/ContactSection';
import { AdminPanel } from './components/AdminPanel';
import { Chatbot } from './components/Chatbot';
import { Footer } from './components/Footer';
import { VirtualTryOnModal } from './components/VirtualTryOnModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AuthForm } from './components/AuthForm';
import { ResetPasswordForm } from './components/ResetPasswordForm';
import { supabase } from './supabaseClient';
import { api } from './services/api';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from './utils/whatsapp';

const isAdminPath = (pathname: string) =>
  pathname === '/admin' || pathname.startsWith('/admin/');

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [activeSection, setActiveSection] = useState('home');
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [tryOnProduct, setTryOnProduct] = useState<Product | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    whatsapp_number: '',
    whatsapp_message: DEFAULT_WHATSAPP_MESSAGE,
  });

  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  const adminRoute = isAdminPath(pathname);

  const navigateToPath = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
  }, []);

  const loadSettings = useCallback(async () => {
    const settings = await api.getSiteSettings();
    setSiteSettings(settings);
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    const clearAdminSession = () => {
      setLoggedInUser(null);
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
    };

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        const { data: userData } = await supabase
          .from('users')
          .select('role, full_name, address, payment_method, id')
          .eq('auth_id', session.user.id)
          .single();

        if (userData && userData.role === 'admin') {
          const user: User = {
            id: session.user.id,
            email: session.user.email || '',
            role: userData.role,
            full_name: userData.full_name || '',
            address: userData.address || '',
            payment_method: userData.payment_method || '',
          };
          setLoggedInUser(user);
          localStorage.setItem('adminUser', JSON.stringify(user));
          localStorage.setItem('adminToken', session.access_token);
        } else {
          clearAdminSession();
        }
      } else {
        clearAdminSession();
      }
      setSessionLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        navigateToPath('/admin');
      } else if (event === 'SIGNED_OUT') {
        clearAdminSession();
      }
    });

    const handlePopState = (e: PopStateEvent) => {
      setPathname(window.location.pathname);
      if (!e.state?.productId) setDetailProduct(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      subscription.unsubscribe();
    };
  }, [navigateToPath]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setLoggedInUser(null);
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
  };

  const handleNavigateSection = (section: string) => {
    setActiveSection(section);
    if (isAdminPath(window.location.pathname)) {
      navigateToPath('/');
    }
    const targetId =
      section === 'catalog'
        ? 'catalog-section'
        : section === 'contact'
        ? 'contact-section'
        : 'home-section';

    window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 30);
  };

  const handleOpenDetail = (product: Product) => {
    setDetailProduct(product);
    const urlSlug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    window.history.pushState({ productId: product.id }, '', `/producto/${urlSlug}`);
    setPathname(`/producto/${urlSlug}`);
  };

  const handleCloseDetail = () => {
    setDetailProduct(null);
    navigateToPath('/');
  };

  // --- Ruta /admin ---
  if (adminRoute) {
    if (isPasswordRecovery) {
      return (
        <ResetPasswordForm
          onComplete={async () => {
            await handleLogout();
            setIsPasswordRecovery(false);
            navigateToPath('/admin');
          }}
        />
      );
    }

    if (sessionLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f4f4f4]">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-ink/60 text-sm">Verificando sesión...</p>
          </div>
        </div>
      );
    }

    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return (
        <AuthForm
          onLogin={(token, user) => {
            if (user.role !== 'admin') return;
            setLoggedInUser(user);
            localStorage.setItem('adminToken', token);
            localStorage.setItem('adminUser', JSON.stringify(user));
          }}
          onBackHome={() => navigateToPath('/')}
        />
      );
    }

    return (
      <AdminPanel
        loggedInUser={loggedInUser}
        onLogout={handleLogout}
        onSettingsUpdated={(updated) => setSiteSettings(updated)}
        onGoToSite={() => {
          loadSettings();
          navigateToPath('/');
        }}
      />
    );
  }

  // --- Sitio público ---
  const floatingWhatsAppUrl = buildWhatsAppUrl(
    siteSettings.whatsapp_number,
    siteSettings.whatsapp_message || DEFAULT_WHATSAPP_MESSAGE
  );

  return (
    <div className="min-h-screen bg-paper">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigateSection}
        whatsappNumber={siteSettings.whatsapp_number}
        whatsappMessage={siteSettings.whatsapp_message}
      />

      <main>
        <Hero
          onExploreCatalog={() => handleNavigateSection('catalog')}
          whatsappNumber={siteSettings.whatsapp_number}
          whatsappMessage={siteSettings.whatsapp_message}
        />

        <div className="bg-accent text-white py-10 overflow-hidden whitespace-nowrap">
          <div className="animate-marquee flex gap-20 items-center">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-20 items-center">
                <span className="font-serif italic text-3xl">Rodenstock Specialists</span>
                <span className="font-serif italic text-3xl">Asesoría Directa por WhatsApp</span>
                <span className="font-serif italic text-3xl">Probador Virtual AR</span>
              </div>
            ))}
          </div>
        </div>

        <Catalog
          onTryOn={setTryOnProduct}
          onViewDetail={handleOpenDetail}
          whatsappNumber={siteSettings.whatsapp_number}
        />

        <ContactSection
          whatsappNumber={siteSettings.whatsapp_number}
          whatsappMessage={siteSettings.whatsapp_message}
        />
      </main>

      <Footer
        onNavigate={handleNavigateSection}
        whatsappNumber={siteSettings.whatsapp_number}
        whatsappMessage={siteSettings.whatsapp_message}
      />

      <Chatbot />

      {floatingWhatsAppUrl && (
        <a
          href={floatingWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-[60] w-16 h-16 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all"
          title="Hablar con el vendedor por WhatsApp"
          aria-label="Hablar con el vendedor por WhatsApp"
        >
          <MessageCircle className="w-8 h-8" />
        </a>
      )}

      <AnimatePresence>
        {tryOnProduct && (
          <VirtualTryOnModal
            product={tryOnProduct}
            onClose={() => setTryOnProduct(null)}
            whatsappNumber={siteSettings.whatsapp_number}
          />
        )}
        {detailProduct && (
          <ProductDetailModal
            product={detailProduct}
            onClose={handleCloseDetail}
            onTryOn={(p) => {
              handleCloseDetail();
              setTryOnProduct(p);
            }}
            whatsappNumber={siteSettings.whatsapp_number}
          />
        )}
      </AnimatePresence>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 24s linear infinite;
        }
      `}</style>
    </div>
  );
}
