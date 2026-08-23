import { SEO } from "@/components/SEO";
import { HeroSlider } from "@/modules/landing/components/HeroSlider";
import { CategoryNav } from "@/modules/landing/components/CategoryNav";
import { CategoryShowcase } from "@/modules/landing/components/CategoryShowcase";
import { FeaturedProducts } from "@/modules/landing/components/FeaturedProducts";
import { LandingFooter } from "@/modules/landing/components/Footer";
import { LiveChatWidget } from "@/modules/landing/components/LiveChatWidget";
import { Navbar } from "@/modules/landing/components/Navbar";
import { FeaturesStrip, FlashSaleSection, BannerSection, ProductSection, CTASection } from "@/modules/landing/components/LandingSections";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TrendingUp, Zap, Star } from "lucide-react";

/** صفحه اصلی فروشگاه */
export default function Landing() {
  const featured = useQuery(api.products.getFeatured, { limit: 5 });
  const newest = useQuery(api.products.getNewest, { limit: 5 });
  const mostViewed = useQuery(api.products.getMostViewed, { limit: 5 });

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="فروشگاه آنلاین | خرید آنلاین با بهترین قیمت"
        description="خرید آنلاین محصولات متنوع با بهترین قیمت، ارسال سریع و ضمانت اصالت"
        keywords="فروشگاه, خرید آنلاین, تخفیف, ارسال رایگان"
      />
      <Navbar />
      <CategoryNav />
      <HeroSlider />
      <FeaturesStrip />
      <FlashSaleSection />
      <BannerSection />
      <CategoryShowcase />
      <ProductSection title="محصولات پرفروش" subtitle="محبوب‌ترین محصولات فروشگاه" products={featured} icon={TrendingUp} />
      <ProductSection title="جدیدترین محصولات" subtitle="تازه‌ترین کالاهای اضافه‌شده" products={newest} icon={Zap} />
      <FeaturedProducts />
      <ProductSection title="پربازدیدترین" subtitle="محصولات مورد توجه کاربران" products={mostViewed} icon={Star} />
      <CTASection />
      <LandingFooter />
      <LiveChatWidget />
    </div>
  );
}
