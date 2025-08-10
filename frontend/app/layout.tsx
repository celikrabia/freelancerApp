import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import './globals.css';
import Header from './components/Header';
import Footer from './components/Footer';
import { Providers } from './providers';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
});

const poppins = Poppins({ 
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: 'FreelancerAI - Yapay Zeka Destekli Freelancer Platformu',
  description: 'Yapay zeka teknolojisi ile güçlendirilmiş profesyonel freelancer platformu. Projelerinizi AI destekli eşleştirme sistemi ile bulun.',
  keywords: 'freelancer, yapay zeka, AI, proje, iş, uzman',
  authors: [{ name: 'FreelancerAI Team' }],
  openGraph: {
    title: 'FreelancerAI - Yapay Zeka Destekli Freelancer Platformu',
    description: 'Yapay zeka teknolojisi ile güçlendirilmiş profesyonel freelancer platformu',
    type: 'website',
    locale: 'tr_TR',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${inter.variable} ${poppins.variable}`}>
      <body className="font-poppins antialiased bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
} 