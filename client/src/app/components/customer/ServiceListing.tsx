import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Skeleton } from '../ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Star, Clock, MapPin, SlidersHorizontal, Search, Heart, ArrowLeft, ChevronRight } from 'lucide-react';
import API from '../../lib/api';
import { toast } from 'sonner';
import { ProviderBadges } from '../ui/ProviderBadges';
import { EmptyState } from '../ui/EmptyState';

const containerVariants: any = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.5, 
      ease: [0.22, 1, 0.36, 1]
    } 
  }
};

export function ServiceListing() {
  const navigate = useNavigate();
  const { category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [services, setServices] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);

  const locationParam = searchParams.get('location') || '';
  const [selectedLocation, setSelectedLocation] = useState(locationParam);

  const categoryName = category === 'all' || !category
    ? ''
    : category.replace(/-/g, ' ');

  const fetchServices = async (cat: string, loc: string) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (cat) params.category = cat;
      if (loc) params.location = loc;

      const { data } = await API.get('/services', { params });
      setServices(data);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async () => {
    try {
      const { data } = await API.get('/locations');
      setLocations(data);
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  const fetchFavorites = async () => {
    try {
      const { data } = await API.get('/favorites');
      setFavorites(data.map((f: any) => f.service?._id).filter(Boolean));
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const toggleFavorite = async (serviceId: string) => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) {
        toast.error('Please login to add favorites');
        return;
      }

      const { data } = await API.post('/favorites/toggle', { serviceId });
      if (data.isFavorite) {
        setFavorites([...favorites, serviceId]);
        toast.success('Added to favorites');
      } else {
        setFavorites(favorites.filter(id => id !== serviceId));
        toast.success('Removed from favorites');
      }
    } catch (error) {
      toast.error('Failed to update favorites');
    }
  };

  useEffect(() => {
    fetchLocations();
    fetchFavorites();
  }, []);

  useEffect(() => {
    const loc = searchParams.get('location') || '';
    setSelectedLocation(loc);
    fetchServices(categoryName, loc);
  }, [category, searchParams]);

  const handleLocationChange = (val: string) => {
    setSelectedLocation(val);
    const params = new URLSearchParams(searchParams);
    if (val && val !== 'all') {
      params.set('location', val);
    } else {
      params.delete('location');
    }
    setSearchParams(params);
  };

  const handleClearLocation = () => {
    setSelectedLocation('');
    const params = new URLSearchParams(searchParams);
    params.delete('location');
    setSearchParams(params);
  };

  const pageTitle = categoryName
    ? `${categoryName.charAt(0).toUpperCase() + categoryName.slice(1)}`
    : 'All Services';

  return (
    <div className="space-y-10 pb-16">
      {/* Advanced Premium Header - 10x Elevation */}
      <section className="relative bg-[#020617] rounded-[3rem] p-10 md:p-16 overflow-hidden border border-white/5 shadow-premium-dark group">
        {/* Ambient Decorative Elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 size-96 bg-primary/10 rounded-full blur-[100px] animate-pulse-soft" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 size-80 bg-indigo-500/10 rounded-full blur-[80px]" />
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <button 
            onClick={() => navigate('/customer')}
            className="group/back flex items-center gap-3 text-white/50 font-black text-xs uppercase tracking-[0.2em] mb-10 hover:text-white transition-all"
          >
            <div className="size-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover/back:bg-primary/20 group-hover/back:border-primary/20 transition-all">
              <ArrowLeft className="size-4" />
            </div>
            Back to Dashboard
          </button>
          
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-12">
            <div className="max-w-2xl">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-1 w-12 bg-primary rounded-full" />
                <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Premium Collections</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-heading font-black tracking-tighter text-white mb-6 capitalize leading-none">
                {pageTitle}
              </h1>
              <div className="flex items-center gap-3">
                {!loading && (
                  <>
                    <Badge variant="glass" className="bg-primary/20 text-primary border-primary/20 px-3 py-1 text-xs">{services.length} Listings</Badge>
                    <span className="text-sm font-medium text-white/40">Hand-picked professionals for your serenity</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch gap-4 sm:w-auto w-full">
              <div className="relative group/select">
                <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover/select:opacity-100 transition-opacity duration-500 rounded-2xl" />
                <div className="relative flex items-center h-14 min-w-[260px] px-5 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-xl rounded-2xl transition-all duration-300">
                  <MapPin className="size-5 text-primary mr-3 shrink-0" />
                  <Select
                    value={selectedLocation || 'all'}
                    onValueChange={(v) => handleLocationChange(v === 'all' ? '' : v)}
                  >
                    <SelectTrigger className="w-full border-none bg-transparent h-full text-white font-black p-0 focus:ring-0 shadow-none">
                      <SelectValue placeholder="All Cities" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-white/10 bg-black/95 backdrop-blur-2xl shadow-premium-dark">
                      <SelectItem value="all" className="py-3 text-white/50 focus:bg-white/5 focus:text-white rounded-xl mx-1 my-0.5">All Locations</SelectItem>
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
                variant="outline" 
                className="h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest border-white/10 bg-white/5 hover:bg-white/10 text-white transition-all shadow-premium"
              >
                <SlidersHorizontal className="size-4 mr-3 text-primary" /> 
                Refine
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Results Section */}
      <section>
        <AnimatePresence mode="wait">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="space-y-6"
                >
                  <Skeleton className="h-64 rounded-[2.5rem] bg-card/40" />
                  <div className="px-4 space-y-3">
                    <Skeleton className="h-8 w-3/4 rounded-xl bg-card/40" />
                    <Skeleton className="h-4 w-1/2 rounded-lg bg-card/40" />
                    <div className="flex gap-2 pt-2">
                       <Skeleton className="h-10 px-4 rounded-xl bg-card/40" />
                       <Skeleton className="h-10 px-4 rounded-xl bg-card/40" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <EmptyState
              key="empty"
              emoji="🏜️"
              title="No matching services"
              description={`We couldn't find any ${categoryName} experts in ${selectedLocation || 'your area'} today. Try searching all locations?`}
              actionLabel="Show All Locations"
              onAction={handleClearLocation}
            />
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {services.map((service) => (
                <motion.div key={service._id} variants={itemVariants}>
                  <Card 
                    className="group border border-white/5 bg-card/40 hover:bg-card shadow-sm hover:shadow-premium-dark rounded-[2.5rem] overflow-hidden transition-all duration-700 flex flex-col h-full cursor-pointer"
                    onClick={() => navigate(`/customer/book/${service._id}`)}
                  >
                    <div className="relative h-64 overflow-hidden">
                      <div className="absolute top-6 left-6 z-10 flex flex-col gap-2">
                        <Badge variant="glass" className="bg-black/60 backdrop-blur-xl text-white border-white/10 font-black px-3 py-1 rounded-xl flex items-center gap-2 w-fit shadow-2xl">
                          <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
                          {service.averageRating > 0 ? service.averageRating.toFixed(1) : 'New'}
                        </Badge>
                        {selectedLocation && service.covered_areas?.some((area: string) => area.toLowerCase().includes(selectedLocation.toLowerCase())) && (
                          <Badge className="bg-primary text-white border-0 font-black px-3 py-1 rounded-xl flex items-center gap-2 w-fit shadow-glow animate-pulse">
                            🔥 Nearby
                          </Badge>
                        )}
                      </div>
                      
                      <div className="absolute top-6 right-6 z-10">
                        <Button
                          size="icon"
                          variant="secondary"
                          className="size-11 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 hover:bg-primary hover:border-primary transition-all duration-500 overflow-hidden group/fav shadow-2xl"
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(service._id); }}
                        >
                          <Heart className={`size-5 transition-all duration-500 ${favorites.includes(service._id) ? 'fill-white text-white scale-125' : 'text-white'}`} />
                        </Button>
                      </div>

                      {service.image ? (
                        <img
                          src={service.image}
                          alt={service.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#020617] flex items-center justify-center">
                           <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500">
                             <Search className="size-10" />
                           </div>
                        </div>
                      )}

                      <div className="absolute bottom-6 left-6 z-10">
                        <div className="rounded-2xl bg-[#020617]/80 backdrop-blur-2xl border border-white/10 px-5 py-3 shadow-2xl">
                          <p className="text-[10px] font-black uppercase text-white/40 tracking-[0.2em] mb-1 leading-none">Price starts at</p>
                          <p className="text-2xl font-heading font-black text-white leading-none">₹{service.price}</p>
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-8 pb-10 flex flex-col flex-1">
                      <div className="flex-1 mb-8">
                        <h3 className="text-2xl font-heading font-black mb-4 line-clamp-1 group-hover:text-primary transition-colors text-white tracking-tight">
                          {service.title}
                        </h3>
                        <div className="flex flex-col gap-3 mb-6">
                          <div className="flex flex-wrap items-center gap-3 text-[10px] font-black uppercase tracking-[0.1em] text-white/60">
                            <span className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                              <MapPin className="size-3.5 text-primary" /> {service.location}
                            </span>
                            {service.estimated_time && (
                              <span className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-xl border border-primary/10">
                                <Clock className="size-3.5" /> {service.estimated_time}
                              </span>
                            )}
                          </div>
                          
                          {(service.landmark || service.distance_from_landmark || service.map_link) && (
                            <div className="flex items-center justify-between gap-2">
                               <div className="text-[11px] font-bold text-primary/80 flex items-center gap-2 italic">
                                 <span>📍 Only {service.distance_from_landmark}km from {service.landmark}</span>
                               </div>
                               {service.map_link && (
                                 <Button 
                                   variant="ghost" 
                                   size="sm" 
                                   className="h-7 px-3 rounded-lg bg-primary/5 text-primary border border-primary/20 text-[9px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all"
                                   onClick={(e) => {
                                      e.stopPropagation();
                                      window.open(service.map_link, '_blank');
                                   }}
                                 >
                                    View Map
                                 </Button>
                               )}
                            </div>
                          )}

                          {service.covered_areas && service.covered_areas.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                               {service.covered_areas.map((area: string, idx: number) => (
                                 <span key={idx} className="text-[9px] font-black text-white/40 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                                    {area}
                                 </span>
                               ))}
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-white/40 line-clamp-2 leading-relaxed font-medium group-hover:text-white/60 transition-colors">
                          {service.description}
                        </p>
                      </div>

                      <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                         <div className="flex items-center gap-4 min-w-0">
                            <div className="size-11 rounded-2xl bg-primary/20 text-primary border border-primary/20 flex items-center justify-center font-black text-sm shrink-0 shadow-glow">
                               {service.provider?.name?.[0]?.toUpperCase()}
                            </div>
                             <div className="min-w-0 overflow-hidden">
                                <p className="text-xs font-black text-white truncate">{service.provider?.name}</p>
                                <ProviderBadges service={service} className="mt-1" />
                             </div>
                          </div>
                         <div className="flex items-center gap-3">
                            <Button variant="ghost" size="icon" className="size-11 rounded-2xl bg-white/5 hover:bg-primary hover:text-white border border-white/5 transition-all duration-500 shrink-0">
                                <ChevronRight className="size-6" />
                            </Button>
                         </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
