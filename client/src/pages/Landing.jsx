import { Link } from 'react-router-dom';
import { Leaf, MapPin, Recycle, Users, BarChart3, Heart, ArrowRight, Shield, Truck } from 'lucide-react';

const Landing = () => {
  const features = [
    { icon: MapPin, title: 'Smart Reporting', desc: 'Report waste with photos & precise location mapping', color: 'text-primary' },
    { icon: Recycle, title: 'Waste Classification', desc: 'Categorize waste as recyclable, non-recyclable, or donatable', color: 'text-secondary' },
    { icon: Users, title: 'Community Driven', desc: 'Open innovation powered by citizen contributions', color: 'text-accent' },
    { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Real-time insights for municipal authorities', color: 'text-info' },
    { icon: Heart, title: 'Donation System', desc: 'NGOs can claim reusable items for redistribution', color: 'text-danger' },
    { icon: Shield, title: 'Anti-Spam', desc: 'Admin moderation with duplicate detection', color: 'text-primary-light' },
  ];

  const stats = [
    { value: '10K+', label: 'Reports Processed' },
    { value: '500+', label: 'Active Volunteers' },
    { value: '85%', label: 'Waste Recycled' },
    { value: '200+', label: 'NGO Partners' },
  ];

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Ambient background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] bg-accent/5 rounded-full blur-[100px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 lg:px-20 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">EcoTrack</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn btn-ghost">Sign In</Link>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-20 pt-16 pb-24">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-medium text-primary">Open Innovation Platform</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white leading-tight mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Smart Waste{' '}
            <span className="bg-gradient-to-r from-primary via-primary-light to-accent bg-clip-text text-transparent">
              Management
            </span>
          </h1>

          <p className="text-lg md:text-xl text-dark-400 max-w-2xl mx-auto mb-10 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Empowering communities to report, classify, and redistribute waste.
            Helping authorities act efficiently. Promoting sustainability through recycling & donation.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link to="/register" className="btn btn-primary btn-lg group">
              Start Reporting
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              <Truck className="w-5 h-5" />
              Authority Login
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 stagger-children">
          {stats.map((stat, i) => (
            <div key={i} className="glass-card p-6 text-center animate-fade-in">
              <p className="text-3xl md:text-4xl font-black bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {stat.value}
              </p>
              <p className="text-sm text-dark-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Powerful Features</h2>
          <p className="text-dark-400 max-w-xl mx-auto">
            A complete ecosystem for waste management, from reporting to redistribution
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="glass-card p-6 group animate-fade-in">
                <div className="w-12 h-12 rounded-xl bg-dark-700/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-dark-400">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Roles section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">For Everyone</h2>
          <p className="text-dark-400">Multiple roles working together for a cleaner tomorrow</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
          {[
            { icon: '👤', role: 'Citizens', desc: 'Report waste, earn points, make a difference' },
            { icon: '🧑‍💼', role: 'Admins', desc: 'Validate reports, prevent spam, manage platform' },
            { icon: '🏛️', role: 'Municipal', desc: 'Monitor areas, assign teams, export data' },
            { icon: '🤝', role: 'NGOs', desc: 'Claim reusable waste, schedule pickups, donate' },
          ].map((r, i) => (
            <div key={i} className="glass-card p-6 text-center animate-fade-in">
              <div className="text-4xl mb-3">{r.icon}</div>
              <h3 className="text-lg font-bold text-white mb-1">{r.role}</h3>
              <p className="text-sm text-dark-400">{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 md:px-12 py-20">
        <div className="glass-card p-10 md:p-14 text-center bg-gradient-to-br from-primary/10 to-secondary/5 border-primary/20">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Make an Impact?</h2>
          <p className="text-dark-400 mb-8 max-w-lg mx-auto">
            Join the community of changemakers. Report waste, earn rewards, and help build a sustainable future.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Join EcoTrack Today <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-dark-700/50 py-8 text-center">
        <p className="text-dark-500 text-sm">
          © 2024 EcoTrack - Smart Waste Management & Resource Redistribution Platform
        </p>
      </footer>
    </div>
  );
};

export default Landing;
