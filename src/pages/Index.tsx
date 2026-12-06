import { useEffect } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import CoreModules from '@/components/CoreModules';
import Footer from '@/components/Footer';
import WhatsAppSupport from '@/components/WhatsAppSupport';
import BottomNav from '@/components/BottomNav';
import { kickBlogAutopublish } from '@/lib/blog';
import PlatformServices from '@/components/PlatformServices';

const Index = () => {
  useEffect(() => { kickBlogAutopublish(); }, []);
  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header />
      <main id="inicio">
        <Hero />
        <CoreModules />
        <section className="container mx-auto max-w-4xl px-4 pb-6"><PlatformServices /></section>
      </main>
      <Footer />
      <WhatsAppSupport />
      <BottomNav />
    </div>
  );
};

export default Index;
