import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { 
  ArrowRight, Users, Package, Shield, Star, 
  MapPin, CheckCircle2, Sparkles, Zap, Smartphone,
  ShieldCheck, Heart, Menu, X
} from 'lucide-react';
import { ThemeToggle } from './ui/ThemeToggle';
import { useState, useEffect } from 'react';

const containerVariants: any = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.3 }
  }
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.6, 
      ease: [0.22, 1, 0.36, 1]
    } 
  }
};

export function LandingPage() {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      setScrollProgress(scrolled);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    { 
      icon: Users, 
      title: 'Expert Professionals', 
      description: 'Every pro is background-checked and highly rated for your peace of mind.',
      color: 'text-blue-500 bg-blue-500/10'
    },
    { 
      icon: ShieldCheck, 
      title: 'CityServe Guarantee', 
      description: 'Not satisfied? We will make it right. Your happiness is our top priority.',
      color: 'text-emerald-500 bg-emerald-500/10'
    },
    { 
      icon: Zap, 
      title: 'Instant Booking', 
      description: 'Book a pro in under 60 seconds with our seamless, automated interface.',
      color: 'text-amber-500 bg-amber-500/10'
    },
  ];

  const steps = [
    { number: '01', title: 'Pick a Service', desc: 'Choose from 50+ house services.' },
    { number: '02', title: 'Schedule', desc: 'Pick a date and convenient time slot.' },
    { number: '03', title: 'Professional Call', desc: 'Expert arrives and finishes the job.' },
    { number: '04', title: 'Secure Payment', desc: 'Pay only after you are 100% happy.' },
  ];

  const popularServices = [
    { 
      title: 'Home Deep Cleaning', 
      price: '₹599', 
      img: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=800',
      tag: 'Bestseller'
    },
    { 
      title: 'Professional Plumbing', 
      price: '₹199', 
      img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800',
      tag: 'Fast Arrival'
    },
    { 
      title: 'Certified Electrical', 
      price: '₹249', 
      img: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=800',
      tag: 'Safety Verified'
    },
    { 
      title: 'Pest Control Specialist', 
      price: '₹799', 
      img: 'https://images.unsplash.com/photo-1628267138997-2bd92e89aaf7?auto=format&fit=crop&q=80&w=1000',
      tag: 'Eco-Friendly'
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500 selection:bg-primary/20 selection:text-primary">
      {/* Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-[100] origin-left"
        style={{ scaleX: scrollProgress / 100 }}
      />
      
      {/* Dynamic Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full" />
      </div>

      {/* Modern Header */}
      <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-background/80 backdrop-blur-2xl border-b py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="size-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30">
               <Zap className="size-6 fill-white" />
            </div>
            <span className="text-2xl font-heading font-black tracking-tighter">City<span className="text-primary">Serve</span></span>
          </motion.div>
          
          <div className="hidden md:flex items-center gap-10 text-sm font-black uppercase tracking-widest text-muted-foreground mr-10">
             <a href="#services" className="hover:text-primary transition-colors">Services</a>
             <a href="#about" className="hover:text-primary transition-colors">About</a>
             <a href="#safety" className="hover:text-primary transition-colors">Safety</a>
             <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <ThemeToggle />
            <Button variant="ghost" onClick={() => navigate('/login')} className="font-black text-sm uppercase tracking-widest hidden sm:flex">Login</Button>
            <Button 
              onClick={() => navigate('/signup')} 
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-black rounded-xl h-11 px-6 shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95"
            >
              Get Started
            </Button>
          </motion.div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-48 pb-32 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-24">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 text-primary font-black text-xs uppercase tracking-[0.2em] mb-10 border border-primary/20 backdrop-blur-md">
                 <Sparkles className="size-3 animate-pulse" /> Over 50,000 Verified Households
              </div>
              <h1 className="text-7xl md:text-9xl font-heading font-black tracking-tighter leading-[0.85] mb-10">
                The New <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-500 to-indigo-600 italic">Elite Standard.</span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground font-medium mb-14 max-w-2xl leading-relaxed opacity-80">
                Premium home services, redefined. From deep clinical cleaning to expert infrastructure repairs, we bring the city's highest-rated professionals to your doorstep.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start">
                <Button
                  size="lg"
                  variant="premium"
                  className="h-20 px-12 rounded-[1.5rem] text-xl font-black shadow-2xl shadow-primary/30"
                  onClick={() => navigate('/signup')}
                >
                  Book Your Elite Pro
                  <ArrowRight className="ml-3 size-6" />
                </Button>
                <div className="flex items-center gap-6 px-4 bg-secondary/50 backdrop-blur-xl rounded-[1.5rem] py-4">
                   <div className="flex -space-x-4">
                      {[1,2,3,4].map(i => (
                        <div key={i} className="size-11 rounded-full border-4 border-background bg-secondary flex items-center justify-center shadow-xl overflow-hidden">
                           <img src={`https://i.pravatar.cc/100?u=${i+10}`} alt="user" className="w-full h-full object-cover" />
                        </div>
                      ))}
                   </div>
                   <div className="text-left">
                      <p className="text-sm font-black tracking-tight flex items-center gap-1">4.9/5 <Star className="size-3 fill-amber-500 text-amber-500" /></p>
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Client Satisfaction</p>
                   </div>
                </div>
              </div>
            </motion.div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 w-full max-w-lg lg:max-w-none relative group"
            >
               <div className="absolute inset-0 bg-primary/20 blur-[120px] rounded-full group-hover:bg-primary/30 transition-colors duration-1000" />
               <motion.div
                 animate={{ y: [0, -10, 0] }}
                 transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
               >
                  <Card className="border-none bg-card/40 backdrop-blur-3xl shadow-premium-dark rounded-[4rem] p-4 relative z-10 overflow-hidden ring-1 ring-white/10">
                    <div className="bg-secondary/30 rounded-[3.5rem] overflow-hidden aspect-[4/5] relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-indigo-500/20 z-10 pointer-events-none" />
                        <img 
                          src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=1200" 
                          alt="Elite Services" 
                          className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-700 hover:scale-110 duration-1000"
                        />
                    </div>
                    
                    {/* Floating Pro Badge */}
                    <motion.div 
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1, duration: 0.8 }}
                      className="absolute top-20 -right-12 bg-white dark:bg-zinc-950/90 rounded-[2rem] p-6 shadow-2xl border border-white/10 backdrop-blur-2xl z-30 hidden lg:flex items-center gap-5"
                    >
                        <div className="size-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                           <ShieldCheck className="size-8" />
                        </div>
                        <div>
                           <p className="text-xs font-black uppercase tracking-widest text-emerald-500 mb-1">Elite Provider</p>
                           <h4 className="text-xl font-black">Verified Expert</h4>
                        </div>
                    </motion.div>

                    <div className="absolute bottom-10 left-10 flex items-center gap-3">
                       <div className="size-3 bg-emerald-500 rounded-full animate-ping" />
                       <span className="text-xs font-black uppercase text-white/60 tracking-widest">Active Pros in your area</span>
                    </div>
                  </Card>
               </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Popular Services Showcase */}
      <section id="services" className="py-40 px-6 bg-slate-50 dark:bg-zinc-900/20 mt-20 scroll-mt-24 relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-primary/10 to-transparent" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-24">
            <motion.div 
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               className="max-w-2xl"
            >
              <h2 className="text-6xl font-heading font-black tracking-tighter">Elite Collections</h2>
              <p className="text-2xl text-muted-foreground mt-4 font-medium italic opacity-70">Curated premium services for your sophisticated lifestyle.</p>
            </motion.div>
            <Button variant="outline" onClick={() => navigate('/signup')} className="font-black text-sm uppercase tracking-widest h-14 rounded-2xl px-8 border-2 hover:bg-primary hover:text-white transition-all group">
              Explore All Services <ArrowRight className="size-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {popularServices.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
                onClick={() => navigate('/signup')}
              >
                <div className="relative rounded-[2.5rem] overflow-hidden aspect-[4/5] mb-6 shadow-premium transition-all duration-500 group-hover:shadow-glow group-hover:-translate-y-2">
                  <img 
                    src={s.img} 
                    alt={s.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute top-6 left-6 bg-white/10 backdrop-blur-md text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-full border border-white/20 tracking-widest shadow-lg">
                    {s.tag}
                  </div>
                  <div className="absolute bottom-8 left-8 right-8">
                    <p className="text-white/50 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Elite Entry</p>
                    <p className="text-3xl font-heading font-black text-white mb-1 group-hover:text-primary transition-colors">{s.price}</p>
                    <h3 className="text-xl font-heading font-black tracking-tight text-white/90">{s.title}</h3>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Operational Flow / How it Works */}
      <section id="safety" className="py-40 bg-zinc-950 text-white relative overflow-hidden scroll-mt-36">
        <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-primary/10 blur-[150px] rounded-full -translate-x-1/3 translate-y-1/3" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-24">
             <motion.p 
               initial={{ opacity: 0 }}
               whileInView={{ opacity: 1 }}
               className="text-primary font-black text-xs uppercase tracking-[0.3em] mb-6"
             >
               The Connected Ecosystem
             </motion.p>
             <h2 className="text-6xl md:text-8xl font-heading font-black tracking-tighter max-w-4xl mx-auto leading-[0.9]">
               Elegance in <span className="italic text-primary">Execution.</span>
             </h2>
          </div>

          <div id="steps" className="grid md:grid-cols-4 gap-12 relative">
            {/* Elegant connection path */}
            <svg className="hidden md:block absolute top-[3.5rem] left-0 w-full h-20 -z-0 opacity-20" preserveAspectRatio="none">
               <motion.path 
                 d="M 0 40 Q 250 100 500 40 T 1000 40" 
                 fill="none" 
                 stroke="currentColor" 
                 strokeWidth="2" 
                 strokeDasharray="8 8"
                 initial={{ pathLength: 0 }}
                 whileInView={{ pathLength: 1 }}
                 transition={{ duration: 2, ease: "easeInOut" }}
               />
            </svg>
            
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.6 }}
                className="relative z-10 group"
              >
                <div className="size-24 rounded-[2rem] bg-zinc-900 group-hover:bg-primary text-white flex items-center justify-center text-5xl font-black mb-10 shadow-2xl transition-all duration-500 border border-white/5 group-hover:border-white/20 group-hover:scale-110 group-hover:-rotate-3 ring-4 ring-transparent group-hover:ring-primary/20">
                  {step.number}
                </div>
                <h3 className="text-2xl font-heading font-black mb-4 tracking-tight group-hover:text-primary transition-colors">{step.title}</h3>
                <p className="text-zinc-500 font-medium leading-relaxed group-hover:text-zinc-300 transition-colors text-lg italic">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Premium CTA Full Width */}
      <section id="pricing" className="relative py-40 px-6 overflow-hidden scroll-mt-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-7xl mx-auto bg-slate-950 rounded-[5rem] p-16 md:p-32 text-center text-white relative overflow-hidden shadow-premium-dark ring-1 ring-white/10"
        >
          {/* Elite Background with radial glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.15),transparent)] animate-pulse-soft" />
          
          <div className="relative z-10">
             <h2 className="text-7xl md:text-9xl font-heading font-black tracking-tighter mb-12 leading-[0.85]">
                Luxury for <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Everyone.</span>
             </h2>
             <p className="text-xl md:text-2xl mb-16 opacity-60 max-w-2xl mx-auto font-medium leading-relaxed">Join the platform defining the next generation of professional home maintenance.</p>
             <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
                <Button
                  size="lg"
                  variant="premium"
                  className="h-20 px-16 rounded-[2rem] text-2xl font-black shadow-2xl transition-all hover:scale-105 active:scale-95"
                  onClick={() => navigate('/signup')}
                >
                  Join the Elite
                  <ArrowRight className="ml-3 size-6" />
                </Button>
                <button className="flex items-center gap-4 text-lg font-black group transition-all hover:opacity-80">
                   <div className="size-14 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-all border border-white/10 backdrop-blur-md">
                      <Smartphone className="size-6" />
                   </div>
                   Elite App Access
                </button>
             </div>
          </div>
        </motion.div>
      </section>
      
      {/* Footer */}
      <footer className="py-24 border-t bg-background">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-20">
           <div className="md:col-span-2 space-y-8">
              <div className="flex items-center gap-2">
                 <div className="size-8 rounded-lg bg-primary flex items-center justify-center text-white">
                    <Zap className="size-5 fill-white" />
                 </div>
                 <span className="text-xl font-heading font-black tracking-tighter italic">CityServe</span>
              </div>
              <p className="text-muted-foreground max-w-sm font-medium leading-relaxed">
                 We are on a mission to organize the world's home services, making them accessible, reliable, and premium for everyone, everywhere.
              </p>
              <div className="flex gap-4">
                 {[1,2,3,4].map(i => (
                    <div key={i} className="size-10 rounded-xl bg-secondary hover:bg-primary hover:text-white transition-all cursor-pointer flex items-center justify-center">
                       <Heart className="size-4" />
                    </div>
                 ))}
              </div>
           </div>
           
           <div>
              <h4 className="font-black uppercase tracking-widest text-xs mb-8 text-primary">Company</h4>
              <ul className="space-y-4 font-bold text-muted-foreground">
                 <li className="hover:text-foreground cursor-pointer transition-colors">About Us</li>
                 <li className="hover:text-foreground cursor-pointer transition-colors">Impact & Sustainability</li>
                 <li className="hover:text-foreground cursor-pointer transition-colors">Careers</li>
                 <li className="hover:text-foreground cursor-pointer transition-colors">Press Release</li>
              </ul>
           </div>

           <div>
              <h4 className="font-black uppercase tracking-widest text-xs mb-8 text-primary">Support</h4>
              <ul className="space-y-4 font-bold text-muted-foreground">
                 <li className="hover:text-foreground cursor-pointer transition-colors">Help Center</li>
                 <li className="hover:text-foreground cursor-pointer transition-colors">Safety for Users</li>
                 <li className="hover:text-foreground cursor-pointer transition-colors">Safety for Professionals</li>
                 <li className="hover:text-foreground cursor-pointer transition-colors">Contact Support</li>
              </ul>
           </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-20 pt-10 border-t flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-muted-foreground font-medium text-sm">© {new Date().getFullYear()} CityServe Platform. All rights reserved.</p>
          <div className="flex gap-10 text-xs font-black uppercase tracking-widest text-muted-foreground">
             <a href="#" className="hover:text-primary">Privacy Policy</a>
             <a href="#" className="hover:text-primary">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
