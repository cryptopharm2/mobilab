import { Link } from 'react-router-dom';
import { ArrowRight, Compass, HeartHandshake, ShieldCheck, Target } from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';

export default function AboutPage() {
  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-handwritten text-2xl font-bold text-[#D41486]">
              Mobilab – Mobile Diagnostics Lab
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#17105E] tracking-tight leading-tight text-balance">
              Making Healthcare More Accessible.
            </h1>
            <p className="text-base sm:text-lg text-[#17133F]/80 leading-relaxed">
              Mobilab (Mobile Diagnostics Lab) is a Nigerian medical diagnostics company focused on
              making diagnostic screening products more approachable, private, and accessible for
              individuals and communities.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold transition-colors"
              >
                <span>Shop Diagnostic Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center px-7 py-3.5 rounded-full border border-[#351078]/20 text-[#17105E] hover:bg-[#F8DDF0]/40 text-sm font-bold transition-colors"
              >
                How It Works
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-[#351078]/10 mobilab-soft-shadow aspect-[4/3]">
              <img
                src="/src/assets/images/mobilab_healthcare_editorial_1796738411574.jpg"
                alt="Mobilab healthcare awareness advocate in Nigeria"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-3xl p-8 bg-[#FDF8FC] border border-[#351078]/10 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F8DDF0] text-[#D41486] flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#17105E]">Our Mission</h2>
            <p className="text-sm sm:text-base text-[#17133F]/80 leading-relaxed">
              To simplify access to reliable diagnostic self-testing products while promoting clear,
              responsible cervical health education so more people can take informed steps early.
            </p>
          </div>

          <div className="rounded-3xl p-8 bg-[#FDF8FC] border border-[#351078]/10 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F8DDF0] text-[#351078] flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#17105E]">Our Vision</h2>
            <p className="text-sm sm:text-base text-[#17133F]/80 leading-relaxed">
              A healthier tomorrow where privacy-conscious diagnostic access and proactive health
              awareness empower individuals across Nigeria to engage confidently with medical care.
            </p>
          </div>

          <div className="rounded-3xl p-8 bg-[#FDF8FC] border border-[#351078]/10 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F8DDF0] text-[#D41486] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#17105E]">
              Accessible Diagnostic Solutions
            </h2>
            <p className="text-sm sm:text-base text-[#17133F]/80 leading-relaxed">
              By combining straightforward online ordering with direct customer support, Mobilab
              reduces barriers between people and private self-testing kits—always emphasizing
              adherence to manufacturer instructions and qualified clinical follow-up.
            </p>
          </div>

          <div className="rounded-3xl p-8 bg-[#FDF8FC] border border-[#351078]/10 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F8DDF0] text-[#351078] flex items-center justify-center">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#17105E]">Healthcare Awareness</h2>
            <p className="text-sm sm:text-base text-[#17133F]/80 leading-relaxed">
              “Because Your Health Matters.” Awareness is the foundation of early action. We provide
              plain-language educational resources while reminding every customer that self-testing
              complements—never replaces—professional medical consultation.
            </p>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
