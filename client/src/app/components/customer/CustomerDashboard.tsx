import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Skeleton } from '../ui/skeleton';
import {
  MapPin, Clock, CheckCircle, AlertCircle, XCircle,
  LayoutGrid, Droplets, Zap, Monitor, Palette, Hammer, Bug, Truck,
  Search, Star, ChevronRight, ChevronLeft
} from 'lucide-react';
import API from '../../lib/api';
import { ProviderBadges } from '../ui/ProviderBadges';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const containerVariants: any = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

export function CustomerDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [locations, setLocations] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [recommendedServices, setRecommendedServices] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(true);
  const { recentViewed, clearHistory } = useRecentlyViewed();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [locRes, catRes, bookRes] = await Promise.all([
          API.get('/locations'),
          API.get('/categories'),
          API.get('/bookings'),
        ]);
        setLocations(locRes.data);
        setCategories(catRes.data);
        setRecentBookings(bookRes.data.slice(0, 3));
        if (locRes.data.length > 0) {
          const stored = localStorage.getItem('selectedLocation');
          setSelectedLocation(stored || locRes.data[0].city_name);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchRecommendations = async (location: string) => {
    setRecLoading(true);
    try {
      const { data } = await API.get(`/services/recommended?location=${encodeURIComponent(location)}`);
      setRecommendedServices(data);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => {
    if (selectedLocation) {
      fetchRecommendations(selectedLocation);
    }
  }, [selectedLocation]);

  const handleLocationChange = (val: string) => {
    setSelectedLocation(val);
    localStorage.setItem('selectedLocation', val);
  };

  const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('clean')) return <LayoutGrid className="size-6" />;
    if (n.includes('plumb')) return <Droplets className="size-6" />;
    if (n.includes('elect')) return <Zap className="size-6" />;
    if (n.includes('repair') || n.includes('appliance')) return <Monitor className="size-6" />;
    if (n.includes('paint')) return <Palette className="size-6" />;
    if (n.includes('carp')) return <Hammer className="size-6" />;
    if (n.includes('pest')) return <Bug className="size-6" />;
    if (n.includes('move') || n.includes('moving')) return <Truck className="size-6" />;
    return <Star className="size-6" />;
  };

  const statusMap: Record<string, { variant: any; icon: any }> = {
    accepted: { variant: 'success', icon: <CheckCircle className="size-3" /> },
    completed: { variant: 'success', icon: <CheckCircle className="size-3" /> },
    pending: { variant: 'warning', icon: <Clock className="size-3" /> },
    'in progress': { variant: 'pulse', icon: <Clock className="size-3" /> },
    rejected: { variant: 'destructive', icon: <XCircle className="size-3" /> },
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Section - 10x Elevation */}
      <section className="relative min-h-[500px] flex items-center px-10 rounded-[3rem] bg-[#020617] border border-white/5 shadow-premium-dark overflow-hidden group">
        {/* Animated Ambient Background Elements */}
        <div className="absolute top-0 right-0 -mr-40 -mt-40 size-[600px] bg-primary/20 rounded-full blur-[120px] animate-pulse-soft opacity-60" />
        <div className="absolute bottom-0 left-0 -ml-40 -mb-40 size-[400px] bg-indigo-500/10 rounded-full blur-[100px] animate-pulse-soft opacity-40 delay-1000" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] mix-blend-overlay" />
        
        <div className="relative z-10 max-w-3xl py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8"
          >
            <Badge variant="glass" className="bg-primary/20 text-primary-foreground border-primary/20 animate-pulse">New</Badge>
            <span className="text-xs font-bold text-white/70 uppercase tracking-[0.2em]">Next Gen Service Platform</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-5xl md:text-7xl font-heading font-black tracking-tight mb-6 text-white leading-[1.1]"
          >
            Luxury Care for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-indigo-400 drop-shadow-sm">Your Home.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-white/50 mb-12 max-w-xl font-medium leading-relaxed"
          >
            Premium verified professionals at your fingertips. Discover a new standard of domestic excellence.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-stretch gap-4"
          >
            <div className="relative flex-1 group/input">
              <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover/input:opacity-100 transition-opacity duration-500 rounded-2xl" />
              <div className="relative flex items-center h-16 px-5 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-xl rounded-2xl transition-all duration-300">
                <MapPin className="size-5 text-primary mr-3 shrink-0" />
                <Select value={selectedLocation} onValueChange={handleLocationChange}>
                  <SelectTrigger className="w-full border-none bg-transparent h-full text-white font-bold p-0 focus:ring-0 shadow-none">
                    <SelectValue placeholder="Where are you?" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-white/10 bg-black/90 backdrop-blur-2xl shadow-premium-dark">
                    {locations.map((loc) => (
                      <SelectItem key={loc._id} value={loc.city_name} className="py-3 text-white/80 focus:bg-primary/20 focus:text-white rounded-xl mx-1 my-0.5">
                        {loc.city_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button 
              variant="premium"
              size="lg"
              className="h-16 px-10 rounded-2xl font-black text-lg bg-gradient-to-r from-primary to-indigo-600 hover:shadow-glow hover:scale-[1.03] transition-all"
              onClick={() => {
                const path = selectedLocation
                  ? `/customer/services?location=${encodeURIComponent(selectedLocation)}`
                  : '/customer/services';
                navigate(path);
              }}
            >
              <Search className="size-5 mr-3" />
              {t('explore_services') || 'Explore Services'}
            </Button>
          </motion.div>
        </div>

        {/* Floating Decorative Elements */}
        <motion.div 
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-20 top-1/4 hidden lg:block"
        >
          <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-xl shadow-premium rotate-6">
            <Zap className="size-12 text-yellow-400 fill-yellow-400" />
          </div>
        </motion.div>
        
        <motion.div 
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute right-40 bottom-1/4 hidden lg:block"
        >
          <div className="p-8 rounded-[2rem] bg-primary/10 border border-primary/20 backdrop-blur-xl shadow-premium -rotate-12">
            <CheckCircle className="size-10 text-primary" />
          </div>
        </motion.div>
      </section>

      {/* Recommended Services */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div>
            <h2 className="text-2xl font-heading font-black tracking-tight">{t('recommended_for_you') || 'Recommended for You'} ✨</h2>
            <p className="text-sm text-muted-foreground font-medium">{t('top_rated_pros') || 'Top-rated pros in'} {selectedLocation || 'your area'}</p>
          </div>
          <div className="flex gap-2">
             <Button variant="outline" size="icon" className="rounded-xl size-8 hidden md:flex" onClick={() => {
                const el = document.getElementById('rec-scroll');
                if (el) el.scrollBy({ left: -300, behavior: 'smooth' });
             }}>
                <ChevronLeft className="size-4" />
             </Button>
             <Button variant="outline" size="icon" className="rounded-xl size-8 hidden md:flex" onClick={() => {
                const el = document.getElementById('rec-scroll');
                if (el) el.scrollBy({ left: 300, behavior: 'smooth' });
             }}>
                <ChevronRight className="size-4" />
             </Button>
          </div>
        </div>

        <div 
          id="rec-scroll"
          className="flex gap-6 overflow-x-auto pb-4 px-2 no-scrollbar scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {recLoading ? (
            [...Array(4)].map((_, i) => (
              <Skeleton key={i} className="min-w-[280px] h-[360px] rounded-[2rem] shrink-0" />
            ))
          ) : recommendedServices.length === 0 ? (
            <div className="w-full py-12 bg-secondary/20 rounded-[2rem] border border-dashed text-center">
              <p className="text-muted-foreground font-medium">No specific recommendations yet. Explore our categories!</p>
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex gap-6"
            >
              {recommendedServices.map((service) => (
                <motion.div 
                  key={service._id} 
                  variants={itemVariants}
                  className="min-w-[280px] md:min-w-[320px] shrink-0"
                >
                  <Card 
                    className="group border bg-card/50 backdrop-blur-sm hover:bg-white dark:hover:bg-black/40 shadow-none hover:shadow-premium transition-all duration-500 rounded-[2rem] overflow-hidden h-full cursor-pointer"
                    onClick={() => navigate(`/customer/services/all?id=${service._id}`)}
                  >
                    <div className="aspect-[4/3] bg-secondary relative overflow-hidden">
                      {service.image ? (
                        <img src={service.image} alt={service.title} className="size-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <div className="size-full flex items-center justify-center text-4xl">🛠️</div>
                      )}
                      <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
                        <div className="h-8 px-3 rounded-lg bg-white/90 dark:bg-black/80 backdrop-blur-md flex items-center gap-1 shadow-sm">
                          <Star className="size-3.5 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-black">{service.averageRating || 5.0}</span>
                        </div>
                        {selectedLocation && service.covered_areas?.some((area: string) => area.toLowerCase().includes(selectedLocation.toLowerCase())) && (
                          <Badge className="bg-orange-500 text-white border-0 font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 w-fit shadow-lg animate-pulse">
                            🔥 Nearby
                          </Badge>
                        )}
                      </div>
                      <div className="absolute bottom-4 left-4 z-10">
                        <ProviderBadges service={service} />
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <p className="text-[10px] font-black uppercase text-primary tracking-widest mb-1">{service.category}</p>
                      <div className="space-y-3 mb-4">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                          <span className="flex items-center gap-1.5 bg-secondary/50 px-2 py-0.5 rounded-md">
                            <MapPin className="size-3 text-primary" /> {service.location}
                          </span>
                          {service.estimated_time && (
                            <span className="flex items-center gap-1.5 bg-primary/10 text-primary px-2 py-0.5 rounded-md">
                              <Clock className="size-3" /> {service.estimated_time}
                            </span>
                          )}
                        </div>
                        
                        {(service.landmark || service.distance_from_landmark) && (
                          <div className="text-[10px] font-bold text-primary flex items-center gap-2">
                            <span>📍 {service.distance_from_landmark}km from {service.landmark}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-auto pt-4 border-t">
                        <div className="flex flex-col">
                           <span className="text-[10px] text-muted-foreground font-bold uppercase">Starting from</span>
                           <span className="text-xl font-black text-primary">₹{service.price}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {service.map_link && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="rounded-lg font-bold h-8 text-[10px] px-2 hover:bg-primary hover:text-white transition-all shadow-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(service.map_link, '_blank');
                              }}
                            >
                              Map
                            </Button>
                          )}
                          <Button size="sm" variant="secondary" className="rounded-lg font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                            {t('book') || 'Book'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentViewed.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div>
              <h2 className="text-2xl font-heading font-black tracking-tight flex items-center gap-2">
                {t('picked_up') || 'Pick up where you left off'} <RotateCcw className="size-5 text-primary" />
              </h2>
              <p className="text-sm text-muted-foreground font-medium">{t('explored_recently') || 'Your recently explored services'}</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearHistory}
              className="text-muted-foreground hover:text-destructive transition-colors text-xs font-bold"
            >
              <Trash2 className="size-3.5 mr-1.5" /> Clear History
            </Button>
          </div>

          <div className="flex gap-6 overflow-x-auto pb-4 px-2 no-scrollbar scroll-smooth">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex gap-6"
            >
              {recentViewed.map((service) => (
                <motion.div 
                  key={service._id} 
                  variants={itemVariants}
                  className="min-w-[240px] md:min-w-[280px] shrink-0"
                >
                  <Card 
                    className="group border bg-card/60 backdrop-blur-sm hover:bg-white dark:hover:bg-black/40 shadow-none hover:shadow-premium transition-all duration-500 rounded-[1.5rem] overflow-hidden h-full cursor-pointer"
                    onClick={() => navigate(`/customer/book/${service._id}`)}
                  >
                    <div className="aspect-video bg-secondary relative overflow-hidden">
                      {service.image ? (
                        <img src={service.image} alt={service.title} className="size-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <div className="size-full flex items-center justify-center text-2xl">🛠️</div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <p className="text-[9px] font-black uppercase text-primary tracking-widest mb-1">{service.category}</p>
                      <h3 className="text-sm font-heading font-black truncate mb-2">{service.title}</h3>
                      <div className="space-y-2 mt-2 pt-2 border-t">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black text-primary">₹{service.price}</span>
                          <div className="flex items-center gap-1">
                            <Star className="size-3 text-yellow-500 fill-yellow-500" />
                            <span className="text-[10px] font-bold">{service.averageRating || 5.0}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-[9px] font-black text-muted-foreground uppercase tracking-widest bg-secondary/30 w-fit px-2 py-0.5 rounded-md">
                          <MapPin className="size-3 text-primary" /> {service.location}
                        </div>

                        {(service.landmark || service.distance_from_landmark) && (
                          <div className="text-[9px] font-bold text-muted-foreground flex flex-col gap-1 mt-1">
                             <span className="flex items-center gap-1">📍 Only {service.distance_from_landmark}km from {service.landmark}</span>
                             {service.estimated_time && <span className="flex items-center gap-1 text-primary">⏱️ {service.estimated_time}</span>}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

      {/* Service Categories */}
      <section>
        <div className="flex items-center justify-between mb-8 px-2">
          <div>
            <h2 className="text-2xl font-heading font-bold">{t('popular_categories') || 'Popular Categories'}</h2>
            <p className="text-sm text-muted-foreground mt-1">{t('quality_services') || 'Quality services by verified professionals'}</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square rounded-3xl" />
                <Skeleton className="h-4 w-2/3 mx-auto" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8"
          >
            {categories.map((category, index) => (
              <motion.div key={category._id} variants={itemVariants}>
                <Card
                  className="group relative cursor-pointer border border-white/5 bg-secondary/20 hover:bg-primary/5 shadow-none hover:shadow-premium transition-all duration-500 rounded-[2.5rem] overflow-hidden"
                  onClick={() => {
                    const slug = category.name.toLowerCase().replace(/\s+/g, '-');
                    const path = selectedLocation
                      ? `/customer/services/${slug}?location=${encodeURIComponent(selectedLocation)}`
                      : `/customer/services/${slug}`;
                    navigate(path);
                  }}
                >
                  <CardContent className="p-8 text-center">
                    <div className="mb-6 size-20 rounded-3xl bg-white dark:bg-white/5 shadow-sm flex items-center justify-center mx-auto group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 group-hover:rotate-[10deg] transition-all duration-700">
                      {getCategoryIcon(category.name)}
                    </div>
                    <h3 className="font-black text-xs uppercase tracking-widest group-hover:text-primary transition-colors">{category.name}</h3>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <section className="space-y-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-heading font-bold">Recent Activity</h2>
            <Button variant="ghost" size="sm" className="text-primary font-bold" onClick={() => navigate('/customer/bookings')}>
              View History <ChevronRight className="size-4 ml-1" />
            </Button>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
              </div>
            ) : recentBookings.length === 0 ? (
              <Card className="border-dashed bg-transparent rounded-3xl">
                <CardContent className="p-12 text-center">
                  <div className="size-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4 text-2xl">⚡</div>
                  <p className="font-bold mb-1">Start your first booking</p>
                  <p className="text-sm text-muted-foreground">Your recent service updates will appear here.</p>
                </CardContent>
              </Card>
            ) : (
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-4"
              >
                {recentBookings.map((booking) => {
                  const sc = statusMap[booking.status.toLowerCase()] || { variant: 'default', icon: null };
                  return (
                    <motion.div key={booking._id} variants={itemVariants}>
                      <Card className="group hover:border-primary/20 transition-all rounded-2xl overflow-hidden shadow-sm">
                        <CardContent className="p-0">
                          <div className="flex items-center p-5 gap-4">
                            <div className="size-14 rounded-2xl bg-secondary flex flex-col items-center justify-center text-secondary-foreground shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <span className="text-[10px] font-black uppercase">
                                {new Date(booking.date).toLocaleDateString('en-US', { month: 'short' })}
                              </span>
                              <span className="text-xl font-black">
                                {new Date(booking.date).getDate()}
                              </span>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <h3 className="font-bold text-base truncate group-hover:text-primary transition-colors">
                                  {booking.service?.title || 'Home Service'}
                                </h3>
                                <Badge variant={sc.variant} className="rounded-md">
                                  {sc.icon && <span className="mr-1">{sc.icon}</span>}
                                  {booking.status}
                                </Badge>
                              </div>
                              
                              <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium">
                                <span className="flex items-center gap-1">
                                  <MapPin className="size-3" /> {booking.location?.city_name || 'Service Site'}
                                </span>
                                <span className="flex items-center gap-1 font-bold text-primary">
                                  {booking.pin && `PIN: ${booking.pin}`}
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
