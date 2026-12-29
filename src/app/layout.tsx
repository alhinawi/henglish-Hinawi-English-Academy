import type { Metadata, Viewport } from 'next';
import { BOOT_LOCALE_SCRIPT } from '../i18n/bootLocale';
import './globals.built.css';

export const metadata: Metadata = {
  title: 'Henglish Academy | منصة شاملة لتعلم الإنجليزية',
  description:
    'Henglish Academy منصة شاملة لتعلم الإنجليزية: كلمات وقواعد، استماع ومحادثة، قراءة وكتابة ونطق، أفلام وألعاب ومواقف وعالم ثلاثي الأبعاد واختبارات.',
  keywords:
    'تعلم الانجليزية, كلمات, جرامر, استماع, محادثة, قراءة, كتابة, نطق, افلام, العاب, CEFR, Henglish',
  authors: [{ name: 'Henglish Academy' }],
  icons: { icon: '/logo-clean.png' },
  openGraph: {
    type: 'website',
    url: 'https://henglish.academy',
    title: 'Henglish Academy | منصة شاملة لتعلم الإنجليزية',
    description:
      'Henglish Academy منصة شاملة لتعلم الإنجليزية: كلمات وقواعد، استماع ومحادثة، قراءة وكتابة ونطق، أفلام وألعاب ومواقف وعالم ثلاثي الأبعاد واختبارات.',
    images: ['/logo-clean.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Henglish Academy | منصة شاملة لتعلم الإنجليزية',
    description:
      'Henglish Academy منصة تفاعلية لتعلم الإنجليزية بذكاء وعمق وفق الإطار الأوروبي CEFR.',
    images: ['/logo-clean.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0c0b20',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <head>
        {/* Settle the interface language before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_LOCALE_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0c0b20] text-[#f7f5ff] font-['Cairo',sans-serif] antialiased selection:bg-[#ff4f9a]/30 selection:text-[#ffd166] min-h-screen overflow-x-clip">
        {/* Static boot splash: visible in the prerendered HTML before the app
            bundle loads (throttled networks), removed on AppLoader mount. */}
        <div
          id="boot-splash"
          style={{
            position: 'fixed', inset: 0, zIndex: 9999, background: '#0c0b20',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <img
            src="/logo-splash.png"
            alt="Henglish"
            width={128}
            height={128}
            style={{
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 18px rgba(255,209,102,0.45))',
              animation: 'bootSplashPulse 1.6s ease-in-out infinite',
            }}
          />
          <style>{`@keyframes bootSplashPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.72;transform:scale(.96)}}`}</style>
        </div>
        {children}
      </body>
    </html>
  );
}
