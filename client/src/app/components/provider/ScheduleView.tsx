import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Calendar } from '../ui/calendar';
import { ChevronLeft, ChevronRight, Clock, Loader2 } from 'lucide-react';
import API from '../../lib/api';

export function ScheduleView() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/bookings/provider');
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const getBookingsForDate = (date: Date) => {
    return bookings.filter(
      (booking) =>
        new Date(booking.date).toDateString() === date.toDateString()
    );
  };

  const dayBookings = getBookingsForDate(selectedDate);

  const timeSlots = [
    { label: 'Morning', time: '9:00 AM - 12:00 PM', period: '9:00 am - 12:00 pm' },
    { label: 'Afternoon', time: '12:00 PM - 4:00 PM', period: '12:00 pm - 4:00 pm' },
    { label: 'Evening', time: '4:00 PM - 8:00 PM', period: '4:00 pm - 8:00 pm' },
  ];

  const getBookingsForSlot = (period: string) => {
    return dayBookings.filter((booking) =>
      booking.time_slot.toLowerCase() === period.toLowerCase()
    );
  };

  const navigateDay = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(newDate);
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Schedule View</h1>
        <p className="text-gray-600">View and manage your daily bookings</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-1"
        >
          <Card>
            <CardHeader>
              <CardTitle>Select Date</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border mx-auto"
              />
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-900">
                  {dayBookings.length} bookings on{' '}
                  {selectedDate.toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Schedule */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Daily Schedule</CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigateDay('prev')}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium px-4">
                    {selectedDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigateDay('next')}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedDate.toDateString()}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  {timeSlots.map((slot, index) => {
                    const slotBookings = getBookingsForSlot(slot.period);
                    
                    return (
                      <motion.div
                        key={slot.period}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="border-l-4 border-blue-600 pl-4 mb-8 last:mb-0"
                      >
                        <div className="flex items-center gap-2 mb-4">
                          <Clock className="h-5 w-5 text-blue-600" />
                          <div>
                            <h3 className="font-semibold">{slot.label}</h3>
                            <p className="text-sm text-gray-600">{slot.time}</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {slotBookings.length === 0 ? (
                            <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500 text-sm italic">
                               No bookings scheduled for this slot.
                            </div>
                          ) : (
                            slotBookings.map((booking) => (
                              <motion.div
                                key={booking._id}
                                whileHover={{ scale: 1.01, x: 4 }}
                                className="p-4 bg-white border rounded-xl hover:shadow-md transition-all cursor-pointer group"
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div>
                                    <h4 className="font-bold group-hover:text-blue-600 transition-colors">
                                      {booking.service?.title}
                                    </h4>
                                    <p className="text-sm text-gray-600">
                                      Customer: {booking.user?.name}
                                    </p>
                                  </div>
                                  <Badge
                                    className={
                                      booking.status === 'Accepted'
                                        ? 'bg-green-100 text-green-800 border-green-200'
                                        : booking.status === 'Pending'
                                        ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
                                        : booking.status === 'In Progress'
                                        ? 'bg-blue-100 text-blue-800 border-blue-200'
                                        : 'bg-gray-100 text-gray-800 border-gray-200'
                                    }
                                  >
                                    {booking.status}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between text-xs mt-3 pt-3 border-t">
                                  <span className="text-gray-500 font-medium">
                                    ID: #{booking._id.slice(-8).toUpperCase()}
                                  </span>
                                  <span className="font-black text-blue-600 text-sm">
                                    ₹{booking.service?.price}
                                  </span>
                                </div>
                              </motion.div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
