import { Shield, Target, Award, Rocket, CheckCircle, Mail, Globe, Linkedin, MessageCircle } from "lucide-react";

export default function AboutAlpha() {
  return (
    <div id="about-alpha-container" className="space-y-8">
      {/* Hero Section */}
      <div id="about-hero" className="relative overflow-hidden bg-linear-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 md:p-12 shadow-xl border border-indigo-900/40">
        <div id="about-hero-content" className="max-w-2xl relative z-10 space-y-4">
          <div id="about-badge" className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
            <Rocket className="w-3.5 h-3.5" /> Estd. August 2022
          </div>
          <h1 id="about-title" className="text-3xl md:text-5xl font-extrabold tracking-tight">
            CODE ALPHA
          </h1>
          <p id="about-subtitle" className="text-slate-300 text-base md:text-lg leading-relaxed">
            Bridging the gap between academic knowledge and industry expectations through a comprehensive ecosystem of IT services, technical training internships, and consultancy solutions.
          </p>
        </div>
        <div id="about-decor" className="absolute -right-12 -bottom-12 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Vision & Mission Row */}
      <div id="vision-mission-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div id="vision-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs hover:shadow-md transition-shadow">
          <div id="vision-header" className="flex items-center gap-3 mb-4">
            <div id="vision-icon-bg" className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
              <Target id="vision-icon" className="w-6 h-6" />
            </div>
            <h2 id="vision-heading" className="text-xl font-bold text-slate-800">Our Vision</h2>
          </div>
          <p id="vision-text" className="text-slate-600 leading-relaxed text-sm">
            At Code Alpha, we envision a future where practical skills and innovation drive success. Our mission is to equip aspiring tech professionals with real-world expertise and help businesses harness the power of technology to thrive in an ever-evolving digital landscape.
          </p>
        </div>

        <div id="internship-concept-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs hover:shadow-md transition-shadow">
          <div id="mission-header" className="flex items-center gap-3 mb-4">
            <div id="mission-icon-bg" className="p-3 bg-slate-50 rounded-xl text-slate-700">
              <Award id="mission-icon" className="w-6 h-6" />
            </div>
            <h2 id="mission-heading" className="text-xl font-bold text-slate-800">Learn and Grow</h2>
          </div>
          <p id="mission-text" className="text-slate-600 leading-relaxed text-sm">
            Our flagship technical internship programs provide hands-on learning experiences going beyond traditional academics. Through live projects, structured curriculums, and mentor-led guidance, students develop deep industry relevance across diverse technical domains.
          </p>
        </div>
      </div>

      {/* What We Do - IT Services & Domains */}
      <div id="what-we-do-section" className="space-y-6">
        <h2 id="what-we-do-heading" className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Shield className="text-indigo-600 w-6 h-6" /> IT Services to Transform Businesses
        </h2>
        <div id="services-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { title: "Website Development", desc: "Crafting responsive and high-performance websites tailored to businesses." },
            { title: "Mobile App Dev", desc: "Designing intuitive apps for iOS and Android to enhance customer engagement." },
            { title: "UI/UX Design", desc: "Creating seamless, research-driven user experiences with high aesthetic rigor." },
            { title: "Graphic Design", desc: "Delivering compelling and resonant visuals to captivate professional audiences." },
            { title: "Video Editing", desc: "Producing highly impactful videos to communicate powerful stories and brands." }
          ].map((srv, idx) => (
            <div id={`service-item-${idx}`} key={idx} className="bg-slate-55 border border-slate-100 p-4 rounded-xl space-y-2 hover:border-indigo-200 hover:bg-white transition-all">
              <h3 id={`service-title-${idx}`} className="font-semibold text-slate-800 text-sm">{srv.title}</h3>
              <p id={`service-desc-${idx}`} className="text-slate-500 text-xs leading-relaxed">{srv.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* IT Consultancy Services */}
      <div id="consultancy-banner" className="bg-slate-50 border border-slate-200/60 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div id="consultancy-left" className="space-y-1">
          <h3 id="consultancy-title" className="text-lg font-bold text-slate-800">IT Consultancy Services</h3>
          <p id="consultancy-desc" className="text-slate-600 text-sm max-w-2xl">
            Empowering organizations to streamline operations, improve efficiency, and achieve business goals. We guide businesses in adopting technologies that create tangible market value and drive real development results.
          </p>
        </div>
        <div id="consultancy-right" className="shrink-0">
          <div id="consultancy-badge" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold uppercase tracking-wider shadow-xs shadow-indigo-500/10">
            Innovation Focused
          </div>
        </div>
      </div>

      {/* Connect with Us */}
      <div id="connect-section" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
        <h3 id="connect-heading" className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-3">Connect With Us</h3>
        <div id="connect-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a id="connect-website" href="https://codingalpha.io" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all text-slate-700">
            <div id="web-icon-bg" className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Globe id="web-icon" className="w-5 h-5" />
            </div>
            <div id="web-info">
              <div id="web-label" className="text-xs text-slate-400">Website</div>
              <div id="web-val" className="text-sm font-semibold hover:text-indigo-600 truncate">www.codingalpha.io</div>
            </div>
          </a>

          <a id="connect-linkedin" href="https://linkedin.com/company/coding-alpha" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all text-slate-700">
            <div id="ln-icon-bg" className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Linkedin id="ln-icon" className="w-5 h-5" />
            </div>
            <div id="ln-info">
              <div id="ln-label" className="text-xs text-slate-400">LinkedIn</div>
              <div id="ln-val" className="text-sm font-semibold hover:text-indigo-600">Code Alpha</div>
            </div>
          </a>

          <a id="connect-email" href="mailto:support@codingalpha.io" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all text-slate-700">
            <div id="email-icon-bg" className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <Mail id="email-icon" className="w-5 h-5" />
            </div>
            <div id="email-info">
              <div id="email-label" className="text-xs text-slate-400">Email Direct</div>
              <div id="email-val" className="text-sm font-semibold hover:text-indigo-600 truncate">support@codingalpha.io</div>
            </div>
          </a>

          <a id="connect-telegram" href="https://t.me/codingalpha" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all text-slate-700">
            <div id="tg-icon-bg" className="p-2 bg-sky-50 text-sky-600 rounded-lg">
              <MessageCircle id="tg-icon" className="w-5 h-5" />
            </div>
            <div id="tg-info">
              <div id="tg-label" className="text-xs text-slate-400">Telegram Community</div>
              <div id="tg-val" className="text-sm font-semibold hover:text-indigo-600">Code Alpha</div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
