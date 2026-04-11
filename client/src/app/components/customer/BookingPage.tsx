import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { 
  Star, Clock, CheckCircle2, MapPin, 
  ArrowLeft, Sparkles, Home, Building, 
  PartyPopper, ExternalLink, CalendarDays,
  Repeat, Zap, Percent, Info
} from 'lucide-react';
import { Switch } from '../ui/switch';
import API from '../../lib/api';
import { toast } from 'sonner';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import { triggerSuccessConfetti } from '../../lib/utils/confetti';

export function BookingPage() {
  const navigate = useNavigate();
  const { serviceId } = useParams();
  const [service, setService] = useState<any>(null);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [timeSlot, setTimeSlot] = useState('morning');
  const [isBooking, setIsBooking] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAutoFilled, setIsAutoFilled] = useState(false);
  const [countdown, setCountdown] = useState(2.5);
  const { addView } = useRecentlyViewed();

  // Subscription States
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState('monthly');
  const [customInterval, setCustomInterval] = useState(14);

  // Address States
  const [address, setAddress] = useState({
    full_address: '',
    landmark: '',
    area: '',
    city: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [serviceRes, profileRes] = await Promise.all([
          API.get(`/services/${serviceId}`),
          API.get('/auth/profile').catch(() => ({ data: null }))
        ]);
        
        setService(serviceRes.data);
        addView(serviceRes.data);

        // Auto-fill from profile
        if (profileRes.data?.address && profileRes.data.address.full_address) {
          setAddress(profileRes.data.address);
          setIsAutoFilled(true);
        } else {
          // Default city from service if nothing and use geo-lookup or simply use service location
          setAddress(prev => ({ ...prev, city: serviceRes.data.location }));
        }

        // Smart Time Slot suggest
        const hour = new Date().getHours();
        if (hour >= 16) setTimeSlot('evening');
        else if (hour >= 12) setTimeSlot('afternoon');
        else setTimeSlot('morning');

      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load booking details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [serviceId]);

  useEffect(() => {
    if (isSuccess && countdown > 0) {
      const timer = setTimeout(() => setCountdown(prev => +(prev - 0.1).toFixed(1)), 100);
      return () => clearTimeout(timer);
    } else if (isSuccess && countdown <= 0) {
      navigate('/customer/bookings');
    }
  }, [isSuccess, countdown, navigate]);

  const handleBooking = async () => {
    if (!date) return toast.error('Please select a date');
    if (!address.full_address || !address.city) return toast.error('Please provide a complete service address');

    setIsBooking(true);
    try {
      await API.post('/bookings', {
        serviceId,
        date,
        time_slot: timeSlots.find(s => s.value === timeSlot)?.time,
        service_address: address,
        isRecurring,
        recurrenceType,
        recurrenceInterval: recurrenceType === 'custom' ? customInterval : undefined
      });

      triggerSuccessConfetti();
      setIsSuccess(true);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setIsBooking(false);
    }
  };

  const timeSlots = [
    { value: 'morning', label: 'Morning', time: '9:00 AM - 12:00 PM', emoji: '🌅' },
    { value: 'afternoon', label: 'Afternoon', time: '12:00 PM - 4:00 PM', emoji: '☀️' },
    { value: 'evening', label: 'Evening', time: '4:00 PM - 8:00 PM', emoji: '🌆' },
  ];

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
      <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse">
         <Sparkles className="size-6 text-primary animate-spin" />
      </div>
      <p className="font-heading font-black text-xl animate-pulse">Designing your experience...</p>
    </div>
  );

  if (!service) return (
    <div className="p-12 text-center text-red-500">Service not found</div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6 pb-20 overflow-hidden">
      <AnimatePresence mode="wait">
        {!isSuccess ? (
          <motion.div
            key="booking-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Header */}
            <header className="mb-10 flex flex-col items-start gap-4">
              <Button
                variant="ghost"
                onClick={() => navigate(-1)}
                className="group rounded-xl pl-2 pr-4 font-black text-muted-foreground hover:text-primary transition-all"
              >
                <ArrowLeft className="size-5 mr-2 group-hover:-translate-x-1 transition-transform" /> Back
              </Button>
              <div className="flex items-center gap-4">
                 <div className="size-14 rounded-3xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shadow-inner">
                    <CalendarDays className="size-7" />
                 </div>
                 <div>
                    <h1 className="text-5xl font-heading font-black tracking-tight">Schedule Service</h1>
                    <p className="text-muted-foreground font-medium text-lg">Choose a time and place that works for you</p>
                 </div>
              </div>
            </header>

            <div className="grid lg:grid-cols-12 gap-10">
              {/* Left Column: Form */}
              <div className="lg:col-span-8 space-y-10">
                {/* Date Selection */}
                <Card className="border-none shadow-premium rounded-[3rem] bg-card/40 backdrop-blur-xl overflow-hidden ring-1 ring-white/10">
                  <CardHeader className="p-10 pb-0">
                    <div className="flex items-center gap-4 mb-2">
                       <div className="size-10 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                          <Clock className="size-5" />
                       </div>
                       <CardTitle className="text-2xl font-black">When do you need it?</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-10 pt-6">
                    <div className="flex flex-col md:flex-row gap-10 items-center lg:items-start">
                      <div className="bg-white/5 dark:bg-black/20 p-4 rounded-[2.5rem] border shadow-inner">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          disabled={(d) => d < new Date()}
                          className="rounded-md"
                        />
                      </div>
                      
                      <div className="flex-1 w-full flex flex-col justify-between h-full">
                         <div className="space-y-6">
                            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Available Slots</Label>
                            <RadioGroup value={timeSlot} onValueChange={setTimeSlot} className="grid gap-4">
                              {timeSlots.map((slot) => {
                                const isSelected = timeSlot === slot.value;
                                return (
                                  <motion.div key={slot.value} whileTap={{ scale: 0.98 }}>
                                    <Label
                                      htmlFor={slot.value}
                                      className={`flex items-center gap-4 p-5 border-2 rounded-2xl cursor-pointer transition-all ${
                                        isSelected
                                          ? 'border-primary bg-primary/5 shadow-premium-soft ring-4 ring-primary/5'
                                          : 'border-border/50 hover:bg-secondary/40'
                                      }`}
                                    >
                                      <RadioGroupItem value={slot.value} id={slot.value} className="sr-only" />
                                      <span className="text-3xl filter grayscale group-hover:grayscale-0 transition-all">{slot.emoji}</span>
                                      <div className="flex-1">
                                        <div className={`font-black tracking-tight ${isSelected ? 'text-primary' : ''}`}>{slot.label}</div>
                                        <div className="text-xs font-bold text-muted-foreground">{slot.time}</div>
                                      </div>
                                      {isSelected && <CheckCircle2 className="size-5 text-primary" />}
                                    </Label>
                                  </motion.div>
                                );
                              })}
                            </RadioGroup>
                         </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Address Selection */}
                <Card className="border-none shadow-premium rounded-[3rem] bg-card/40 backdrop-blur-xl overflow-hidden ring-1 ring-white/10">
                  <CardHeader className="p-10 pb-0">
                    <div className="flex items-center gap-4 mb-2">
                       <div className="size-10 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                          <Home className="size-5" />
                       </div>
                       <div className="flex-1 flex items-center justify-between">
                          <CardTitle className="text-2xl font-black">Service Address</CardTitle>
                          {isAutoFilled && (
                             <motion.div 
                               initial={{ opacity: 0, x: 20 }}
                               animate={{ opacity: 1, x: 0 }}
                               className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest"
                             >
                                <CheckCircle2 className="size-3" /> Auto-filled from profile
                             </motion.div>
                          )}
                       </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-10 pt-6">
                    <div className="grid gap-8">
                       <div className="space-y-3">
                          <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Full Street Address</Label>
                          <div className="relative">
                             <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                             <Input 
                                value={address.full_address}
                                onChange={(e) => setAddress({...address, full_address: e.target.value})}
                                placeholder="House / Flat No, Phase, Road"
                                className="h-14 pl-11 rounded-2xl bg-white/5 border-2 focus:border-primary font-bold transition-all text-base"
                             />
                          </div>
                       </div>

                       <div className="grid md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                             <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Area / Locality</Label>
                             <div className="relative">
                                <Building className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                <Input 
                                   value={address.area}
                                   onChange={(e) => setAddress({...address, area: e.target.value})}
                                   placeholder="Your Locality"
                                   className="h-14 pl-11 rounded-2xl bg-white/5 border-2 focus:border-primary font-bold transition-all"
                                />
                             </div>
                          </div>
                          <div className="space-y-3">
                             <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">City</Label>
                             <Input 
                                value={address.city}
                                onChange={(e) => setAddress({...address, city: e.target.value})}
                                placeholder="Your City"
                                className="h-14 rounded-2xl bg-white/5 border-2 focus:border-primary font-bold transition-all"
                             />
                          </div>
                       </div>

                       <div className="space-y-3">
                          <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Landmark (Optional)</Label>
                          <Input 
                             value={address.landmark}
                             onChange={(e) => setAddress({...address, landmark: e.target.value})}
                             placeholder="Nearby famous place"
                             className="h-14 rounded-2xl bg-white/5 border-2 focus:border-primary font-bold transition-all"
                          />
                       </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recurring Options */}
                <Card className="border-none shadow-premium rounded-[3rem] bg-card/40 backdrop-blur-xl overflow-hidden ring-1 ring-white/10">
                   <div className="absolute top-0 right-0 p-8">
                      <AnimatePresence>
                         {isRecurring && (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="px-4 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-2"
                            >
                               <Percent className="size-3.5" />
                               <span className="text-xs font-black uppercase tracking-widest">10% Loyalty Discount Applied</span>
                            </motion.div>
                         )}
                      </AnimatePresence>
                   </div>
                   <CardHeader className="p-10 pb-0">
                      <div className="flex items-center gap-4 mb-2">
                         <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                            <Repeat className="size-5" />
                         </div>
                         <div>
                            <CardTitle className="text-2xl font-black">Subscription Service</CardTitle>
                            <CardDescription className="font-bold text-muted-foreground">Automate your maintenance and save over time</CardDescription>
                         </div>
                      </div>
                   </CardHeader>
                   <CardContent className="p-10 pt-6">
                      <div className="flex flex-col gap-8">
                         <div className="flex items-center justify-between p-6 bg-secondary/20 rounded-[2rem] border border-dashed border-primary/30">
                            <div className="flex items-center gap-4">
                               <div className="size-12 rounded-2xl bg-white dark:bg-black/20 flex items-center justify-center shadow-inner">
                                  <Zap className={`size-6 transition-colors ${isRecurring ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />
                               </div>
                               <div>
                                  <p className="font-black text-lg">Repeat this service?</p>
                                  <p className="text-sm font-medium text-muted-foreground">We'll auto-schedule your next visit upon completion.</p>
                               </div>
                            </div>
                            <Switch checked={isRecurring} onCheckedChange={setIsRecurring} className="scale-125" />
                         </div>

                         <AnimatePresence>
                            {isRecurring && (
                               <motion.div 
                                 initial={{ opacity: 0, height: 0 }}
                                 animate={{ opacity: 1, height: 'auto' }}
                                 exit={{ opacity: 0, height: 0 }}
                                 className="overflow-hidden space-y-8"
                               >
                                  <div className="grid md:grid-cols-3 gap-4">
                                     {[
                                        { id: 'weekly', label: 'Weekly', sub: 'Every 7 days' },
                                        { id: 'monthly', label: 'Monthly', sub: 'Every 30 days' },
                                        { id: 'custom', label: 'Custom', sub: 'Choose interval' },
                                     ].map((type) => (
                                        <div 
                                          key={type.id}
                                          onClick={() => setRecurrenceType(type.id)}
                                          className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                                            recurrenceType === type.id 
                                              ? 'border-primary bg-primary/5 ring-4 ring-primary/5' 
                                              : 'border-border/50 hover:bg-secondary/20'
                                          }`}
                                        >
                                           <p className="font-black text-base">{type.label}</p>
                                           <p className="text-xs font-bold text-muted-foreground">{type.sub}</p>
                                        </div>
                                     ))}
                                  </div>

                                  {recurrenceType === 'custom' && (
                                     <motion.div 
                                       initial={{ opacity: 0, y: 10 }}
                                       animate={{ opacity: 1, y: 0 }}
                                       className="p-6 bg-white/5 rounded-2xl border space-y-4"
                                     >
                                        <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Repeat Every (Days)</Label>
                                        <div className="flex items-center gap-4">
                                           <Input 
                                              type="number" 
                                              value={customInterval} 
                                              onChange={(e) => setCustomInterval(parseInt(e.target.value))}
                                              className="h-12 w-32 text-center font-black text-lg rounded-xl"
                                           />
                                           <span className="font-bold text-muted-foreground">Days</span>
                                        </div>
                                     </motion.div>
                                  )}

                                  <div className="flex items-start gap-3 p-4 bg-blue-500/5 rounded-xl border border-blue-500/20">
                                     <Info className="size-4 text-blue-500 mt-0.5 shrink-0" />
                                     <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                        Your next service after {date?.toLocaleDateString()} will be scheduled for 
                                        <span className="font-black ml-1 uppercase">
                                           {recurrenceType === 'weekly' && "Next Week"}
                                           {recurrenceType === 'monthly' && "Next Month"}
                                           {recurrenceType === 'custom' && `In ${customInterval} Days`}
                                        </span>. 
                                        You can manage or cancel future bookings anytime from your Dashboard.
                                     </p>
                                  </div>
                               </motion.div>
                            )}
                         </AnimatePresence>
                      </div>
                   </CardContent>
                </Card>
              </div>

              {/* Right Column: Checkout */}
              <div className="lg:col-span-4 space-y-8">
                <Card className="sticky top-24 border-none shadow-premium-dark rounded-[3rem] bg-slate-950 text-white overflow-hidden gradient-glass ring-1 ring-white/20">
                  <div className="absolute inset-0 bg-primary/20 blur-[100px] -z-10 opacity-30" />
                  <CardHeader className="p-8 pb-4">
                    <CardTitle className="text-xl font-black uppercase tracking-wider text-primary">Booking Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="p-8 pt-4 space-y-8">
                    <div className="space-y-6">
                       <div className="flex justify-between items-center group">
                          <span className="text-white/40 font-bold uppercase text-[10px] tracking-[0.2em] group-hover:text-primary transition-colors">Service</span>
                          <span className="font-black text-right max-w-[140px] truncate">{service.title}</span>
                       </div>
                       <div className="flex justify-between items-center group">
                          <span className="text-white/40 font-bold uppercase text-[10px] tracking-[0.2em] group-hover:text-primary transition-colors">Date</span>
                          <span className="font-black">{date?.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</span>
                       </div>
                       <div className="flex justify-between items-center group">
                          <span className="text-white/40 font-bold uppercase text-[10px] tracking-[0.2em] group-hover:text-primary transition-colors">Window</span>
                          <span className="font-black">{timeSlots.find(s => s.value === timeSlot)?.label}</span>
                       </div>
                       <div className="flex justify-between items-start group pt-4 border-t border-white/10">
                          <span className="text-white/40 font-bold uppercase text-[10px] tracking-[0.2em] group-hover:text-primary transition-colors">Provider</span>
                          <div className="flex flex-col items-end">
                             <span className="font-black text-primary">{service.provider?.name}</span>
                             <span className="text-[10px] font-bold text-white/60 flex items-center gap-1 mt-1">
                                <MapPin className="size-3" /> {service.location}
                             </span>
                          </div>
                       </div>

                       {(service.landmark || service.estimated_time) && (
                          <div className="flex flex-col gap-2 p-4 bg-white/5 rounded-2xl border border-white/10 mt-4">
                             {service.landmark && (
                                <div className="flex justify-between items-center text-[10px] font-bold">
                                   <span className="text-white/40 uppercase tracking-widest">Base</span>
                                   <span className="text-primary truncate ml-2">near {service.landmark} ({service.distance_from_landmark}km)</span>
                                </div>
                             )}
                             {service.estimated_time && (
                                <div className="flex justify-between items-center text-[10px] font-bold">
                                   <span className="text-white/40 uppercase tracking-widest">ETA</span>
                                   <span className="text-emerald-400 capitalize">{service.estimated_time}</span>
                                </div>
                             )}
                          </div>
                       )}
                    </div>

                    <div className="py-6 flex justify-between items-center border-y border-white/10 mt-10">
                       <span className="text-xl font-black">Total Payable</span>
                       <div className="flex flex-col items-end">
                          {isRecurring && (
                             <span className="text-sm font-bold text-white/40 line-through">₹{service.price}</span>
                          )}
                          <span className="text-3xl font-heading font-black text-primary drop-shadow-glow">
                             ₹{isRecurring ? Math.round(service.price * 0.9) : service.price}
                          </span>
                       </div>
                    </div>

                    <Button
                      size="lg"
                      className="w-full h-16 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-xl shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all"
                      onClick={handleBooking}
                      disabled={isBooking}
                    >
                      {isBooking ? (
                        <div className="animate-spin size-6 border-4 border-white/20 border-t-white rounded-full" />
                      ) : (
                        <>Confirm & Pay <PartyPopper className="size-6" /></>
                      )}
                    </Button>
                    <p className="text-[10px] text-center text-white/30 font-black uppercase tracking-[0.1em]">
                       Secure 256-bit encrypted checkout
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success-view"
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="min-h-[70vh] flex items-center justify-center"
          >
            <Card className="max-w-xl w-full border-none shadow-premium rounded-[3.5rem] bg-card/40 backdrop-blur-2xl p-16 text-center overflow-hidden relative">
               {/* Decorative Background for success */}
               <div className="absolute inset-x-0 -top-20 flex justify-center opacity-20 pointer-events-none">
                  <div className="size-[400px] bg-primary rounded-full blur-[100px]" />
               </div>

               <motion.div 
                 initial={{ scale: 0 }}
                 animate={{ scale: 1 }}
                 transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
                 className="size-24 rounded-[2rem] bg-primary text-white flex items-center justify-center mx-auto mb-10 shadow-glow"
               >
                  <CheckCircle2 className="size-12" />
               </motion.div>

               <h1 className="text-5xl font-heading font-black tracking-tight mb-6">Booking Confirmed!</h1>
               <p className="text-xl text-muted-foreground font-medium mb-12">
                  Excellent! Your request has been sent to <span className="text-foreground font-black">{service.provider?.name}</span>.
               </p>

               <div className="grid grid-cols-2 gap-4 mb-12 text-left">
                  <div className="p-6 rounded-3xl bg-secondary/30 border border-border/50">
                     <p className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">Time Slot</p>
                     <p className="font-black text-lg">{timeSlots.find(s => s.value === timeSlot)?.label}</p>
                     <p className="text-xs font-bold text-primary">{date?.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</p>
                  </div>
                  <div className="p-6 rounded-3xl bg-secondary/30 border border-border/50">
                     <p className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">Address Area</p>
                     <p className="font-black text-lg truncate">{address.area || address.city}</p>
                     <p className="text-xs font-bold text-primary">₹{service.price} Securely Held</p>
                  </div>
               </div>

               <div className="flex flex-col gap-4">
                  <Button
                    size="lg"
                    className="h-16 rounded-2xl bg-primary text-white font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.03] transition-all"
                    onClick={() => navigate('/customer/bookings')}
                  >
                    View My Bookings <ExternalLink className="size-5 ml-2" />
                  </Button>
               </div>

               <motion.div 
                 className="mt-10 h-1.5 w-full bg-secondary/30 rounded-full overflow-hidden"
               >
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2.5, ease: "linear" }}
                    className="h-full bg-primary"
                  />
               </motion.div>
               <p className="mt-4 text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">Redirecting in {countdown.toFixed(1)}s</p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
