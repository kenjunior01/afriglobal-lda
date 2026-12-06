import Header from '@/components/Header';
import PanelBackground from '@/components/PanelBackground';
import PriceCalculator from '@/components/PriceCalculator';
import BottomNav from '@/components/BottomNav';
import WhatsAppSupport from '@/components/WhatsAppSupport';

const QuotePage = () => (
  <div className="relative isolate min-h-screen pb-20">
    <PanelBackground variant="driver" />
    <Header />
    <PriceCalculator />
    <WhatsAppSupport />
    <BottomNav />
  </div>
);

export default QuotePage;
