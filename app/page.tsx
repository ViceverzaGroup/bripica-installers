import Benefits from '@/components/Benefits';
import Calculator from '@/components/Calculator';
import ChatWidget from '@/components/ChatWidget';
import Contact from '@/components/Contact';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import HowItWorks from '@/components/HowItWorks';
import Marquee from '@/components/Marquee';
import Nav from '@/components/Nav';
import Services from '@/components/Services';
import Testimonials from '@/components/Testimonials';

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Benefits />
        <HowItWorks />
        <Calculator />
        <Services />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <ChatWidget />
    </>
  );
}
