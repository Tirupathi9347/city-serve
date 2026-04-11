import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './dialog';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { Calendar, Clock, AlertCircle, Loader2, Send } from 'lucide-react';
import API from '../../lib/api';
import { toast } from 'sonner';

interface RescheduleModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any;
  onSuccess: () => void;
}

export function RescheduleModal({ isOpen, onOpenChange, booking, onSuccess }: RescheduleModalProps) {
  const [newDate, setNewDate] = useState('');
  const [newTimeSlot, setNewTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!newDate || !newTimeSlot) return toast.error('Please select both date and time');
    
    try {
      setLoading(true);
      await API.post(`/bookings/${booking._id}/reschedule`, {
        newDate,
        newTimeSlot,
        reason
      });
      toast.success('Reschedule request sent to provider');
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM"];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white/90 dark:bg-black/90 backdrop-blur-2xl border-none shadow-premium rounded-[2.5rem] p-8 ring-1 ring-white/10">
        <DialogHeader className="items-center text-center">
           <div className="size-16 rounded-[1.5rem] bg-indigo-500/10 text-indigo-600 flex items-center justify-center mb-4">
              <Calendar className="size-8" />
           </div>
           <DialogTitle className="text-2xl font-heading font-black tracking-tight text-foreground">Request Reschedule</DialogTitle>
           <DialogDescription className="text-sm font-medium pt-2">
              Propose a new time for your service. The provider will need to approve this request.
           </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          <div className="space-y-3">
             <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Proposed Service Date</Label>
             <div className="relative">
                <Input 
                   type="date"
                   min={new Date().toISOString().split('T')[0]}
                   value={newDate}
                   onChange={(e) => setNewDate(e.target.value)}
                   className="h-12 rounded-xl bg-secondary/50 border-2 font-bold focus:border-primary transition-all pl-12"
                />
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
             </div>
          </div>

          <div className="space-y-3">
             <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Preferred Time Slot</Label>
             <div className="grid grid-cols-2 gap-2">
                {timeSlots.map(slot => (
                   <button
                     key={slot}
                     type="button"
                     onClick={() => setNewTimeSlot(slot)}
                     className={`h-11 rounded-xl text-xs font-black transition-all border-2 ${newTimeSlot === slot ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-[1.02]' : 'bg-secondary/30 border-transparent hover:border-primary/30'}`}
                   >
                     {slot}
                   </button>
                ))}
             </div>
          </div>

          <div className="space-y-3">
             <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Reason (Optional)</Label>
             <Input 
                placeholder="Briefly explain why you need to reschedule"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-12 rounded-xl bg-secondary/50 border-2 font-bold focus:border-primary transition-all"
             />
          </div>

          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-5 flex gap-4">
             <AlertCircle className="size-5 text-indigo-600 shrink-0 mt-0.5" />
             <p className="text-[10px] font-bold text-indigo-800 dark:text-indigo-300 leading-relaxed uppercase tracking-wider">
               Same-day reschedules may be subject to approval based on provider availability.
             </p>
          </div>

          <Button 
             className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
             onClick={handleSubmit}
             disabled={loading}
          >
             {loading ? <Loader2 className="animate-spin size-6" /> : <>Send Request <Send className="size-5 ml-2" /></>}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
