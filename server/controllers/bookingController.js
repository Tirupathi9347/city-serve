const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Message = require('../models/Message');
const Provider = require('../models/Provider');
const { createNotification } = require('./notificationController');

const createBooking = async (req, res) => {
    const { serviceId, date, time_slot, service_address } = req.body;

    try {
        const service = await Service.findById(serviceId);

        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        const { 
            isRecurring, 
            recurrenceType, 
            recurrenceInterval 
        } = req.body;

        let finalPrice = service.price;
        if (isRecurring) {
            finalPrice = Math.round(service.price * 0.9); // 10% discount
        }

        const booking = await Booking.create({
            user: req.user._id,
            provider: service.provider,
            service: serviceId,
            date,
            time_slot,
            service_address,
            price: finalPrice,
            isRecurring,
            recurrenceType,
            recurrenceInterval,
        });

        if (booking) {
            res.status(201).json(booking);
        } else {
            res.status(400).json({ message: 'Invalid booking data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateProviderStats = async (providerUserId) => {
    try {
        const provider = await Provider.findOne({ user: providerUserId });
        if (!provider) return;

        // 1. Get total completed services count
        const completedCount = await Booking.countDocuments({ 
            provider: providerUserId, 
            status: 'Completed' 
        });

        // 2. Get average rating from all services owned by this provider
        const services = await Service.find({ provider: providerUserId });
        const serviceIds = services.map(s => s._id);
        
        const ratings = await Booking.find({ 
            service: { $in: serviceIds }, 
            rating: { $exists: true } 
        });

        const totalRating = ratings.reduce((sum, b) => sum + b.rating, 0);
        const avgRating = ratings.length > 0 ? totalRating / ratings.length : 0;

        // 3. Update Provider document
        provider.completedBookingsCount = completedCount;
        provider.averageRating = avgRating;
        provider.totalReviews = ratings.length;
        
        // 4. Verification Check
        // Threshold: 3 completed services AND average rating >= 3
        const wasVerified = provider.isVerified;
        provider.isVerified = (completedCount >= 3 && avgRating >= 3);

        await provider.save();

        // Optional: Notify provider if they just became verified
        if (!wasVerified && provider.isVerified) {
            await createNotification(
                providerUserId,
                "Congratulations! You've earned the 'Verified' trust badge.",
                'badge_earned',
                '/provider/profile'
            );
        }
    } catch (error) {
        console.error('Error updating provider stats:', error);
    }
};

const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate('service')
            .populate('provider', 'name email');
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getProviderBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ provider: req.user._id })
            .populate('service')
            .populate('user', 'name email phoneAvatar');
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const calculateNextDate = (currentDate, type, interval) => {
    const nextDate = new Date(currentDate);
    if (type === 'weekly') {
        nextDate.setDate(nextDate.getDate() + 7);
    } else if (type === 'monthly') {
        nextDate.setMonth(nextDate.getMonth() + 1);
    } else if (type === 'custom' && interval) {
        nextDate.setDate(nextDate.getDate() + interval);
    }
    return nextDate;
};

const handleRecurrence = async (booking) => {
    if (!booking.isRecurring) return;

    try {
        const nextDate = calculateNextDate(booking.date, booking.recurrenceType, booking.recurrenceInterval);
        
        // Create the next booking in the chain
        const nextBooking = await Booking.create({
            user: booking.user,
            provider: booking.provider,
            service: booking.service,
            date: nextDate,
            time_slot: booking.time_slot,
            service_address: booking.service_address,
            price: booking.price, // Keep the same discounted price
            isRecurring: true,
            recurrenceType: booking.recurrenceType,
            recurrenceInterval: booking.recurrenceInterval,
            status: 'Pending'
        });

        // Notify user about the next scheduled service
        await createNotification(
            booking.user,
            `Your recurring service has been scheduled for ${nextDate.toLocaleDateString()}.`,
            'recurring_scheduled',
            '/customer/bookings'
        );

        return nextBooking;
    } catch (error) {
        console.error('Error handling recurrence:', error);
    }
};

const updateBookingStatus = async (req, res) => {
    const { status } = req.body;

    try {
        const booking = await Booking.findById(req.params.id);

        if (booking) {
            if (booking.provider.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            booking.status = status;

            if (status === 'Accepted') {
                const pin = Math.floor(100000 + Math.random() * 900000).toString();
                booking.pin = pin;
                
                // Create Notification for User
                const service = await Service.findById(booking.service);
                await createNotification(
                    booking.user,
                    `Your booking for "${service?.title || 'Home Service'}" was accepted! Check your PIN.`,
                    'booking_accepted',
                    '/customer/bookings'
                );
            }

            if (status === 'Rejected' || status === 'Completed') {
                await Message.deleteMany({ booking: req.params.id });
            }

            const updatedBooking = await booking.save();
            res.json(updatedBooking);
        } else {
            res.status(404).json({ message: 'Booking not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const adminUpdateBookingStatus = async (req, res) => {
    const { status } = req.body;

    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        booking.status = status;

        if (status === 'Accepted' && !booking.pin) {
            const pin = Math.floor(100000 + Math.random() * 900000).toString();
            booking.pin = pin;
            
            await createNotification(
                booking.user,
                `Your booking status was updated to Accepted by an administrator. Check your PIN.`,
                'booking_accepted',
                '/customer/bookings'
            );
        }

        if (status === 'Completed') {
            booking.pin = undefined;
            // Cleanup chat
            await Message.deleteMany({ booking: req.params.id });
            // Update stats
            await updateProviderStats(booking.provider);
            // Handle recurrence
            if (booking.isRecurring) {
                await handleRecurrence(booking);
            }
            
            await createNotification(
                booking.user,
                `Your booking status was marked as Completed by an administrator.`,
                'booking_completed',
                '/customer/bookings'
            );
        }

        if (status === 'Rejected' || status === 'Cancelled') {
            await Message.deleteMany({ booking: req.params.id });
            await createNotification(
                booking.user,
                `Your booking status was updated to ${status} by an administrator.`,
                'booking_cancelled',
                '/customer/bookings'
            );
        }

        const updatedBooking = await booking.save();
        res.json(updatedBooking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const verifyPin = async (req, res) => {
    const { pin } = req.body;

    try {
        const booking = await Booking.findById(req.params.id);

        if (booking) {
            if (booking.provider.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            if (booking.status !== 'Accepted' && booking.status !== 'In Progress') {
                return res.status(400).json({ message: 'Booking is not in a valid state for completion' });
            }

            // Robust comparison: Cast both to string and trim any accidental whitespace
            if (booking.pin && pin && booking.pin.toString().trim() === pin.toString().trim()) {
                booking.status = 'Completed';
                booking.pin = undefined; 
                await booking.save();

                // Create Notification for User
                await createNotification(
                    booking.user,
                    `Work is complete! Please rate your experience.`,
                    'booking_completed',
                    '/customer/bookings'
                );

                // Cleanup chat for completed service
                await Message.deleteMany({ booking: req.params.id });

                // Update Provider Trust Stats
                await updateProviderStats(booking.provider);

                // Handle Recurrence Logic
                if (booking.isRecurring) {
                    await handleRecurrence(booking);
                }

                res.json({ message: 'Booking completed successfully' });
            } else {
                res.status(400).json({ message: 'Invalid PIN' });
            }
        } else {
            res.status(404).json({ message: 'Booking not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const resendPin = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (booking) {
            if (booking.provider.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            if (booking.status !== 'Accepted' && booking.status !== 'In Progress') {
                return res.status(400).json({ message: 'Cannot resend PIN for this booking status' });
            }

            const pin = Math.floor(100000 + Math.random() * 900000).toString();
            booking.pin = pin;
            const updatedBooking = await booking.save();
            res.json({ message: 'New PIN generated' });
        } else {
            res.status(404).json({ message: 'Booking not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const rateBooking = async (req, res) => {
    const { rating, review } = req.body;

    try {
        const booking = await Booking.findById(req.params.id);

        if (booking) {
            if (booking.user.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized to rate this booking' });
            }

            if (booking.status !== 'Completed') {
                return res.status(400).json({ message: 'Can only rate completed bookings' });
            }

            booking.rating = rating;
            booking.review = review;
            const updatedBooking = await booking.save();

            // Update Service stats
            const service = await Service.findById(booking.service);
            if (service) {
                const allRatings = await Booking.find({ service: booking.service, rating: { $exists: true } });
                const totalRating = allRatings.reduce((sum, b) => sum + b.rating, 0);
                service.numReviews = allRatings.length;
                service.averageRating = totalRating / allRatings.length;
                await service.save();
            }

            // Update Provider Trust Stats
            await updateProviderStats(booking.provider);

            res.json(updatedBooking);
        } else {
            res.status(404).json({ message: 'Booking not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const requestCancellation = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate('service');
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        
        if (booking.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        
        if (['In Progress', 'Completed', 'Cancelled', 'Rejected'].includes(booking.status)) {
            return res.status(400).json({ message: `Cannot cancel booking with status: ${booking.status}` });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const bookingDate = new Date(booking.date);
        bookingDate.setHours(0, 0, 0, 0);

        if (today < bookingDate) {
            booking.status = 'Cancelled';
            await booking.save();
            await Message.deleteMany({ booking: booking._id });
            
            await createNotification(
                booking.provider,
                `Booking for "${booking.service?.title}" has been cancelled by the user.`,
                'booking_cancelled',
                '/provider/bookings'
            );
            
            return res.json({ message: 'Booking cancelled successfully', status: 'Cancelled' });
        } else {
            // Reuse existing code if available
            let code = booking.cancellationCode;
            if (!code) {
                code = Math.floor(100000 + Math.random() * 900000).toString();
                booking.cancellationCode = code;
                booking.cancelRequested = true;
                await booking.save();
                
                await createNotification(
                    booking.provider,
                    `User requested to cancel booking for "${booking.service?.title}" scheduled for today. Verification code required.`,
                    'cancel_request',
                    '/provider/bookings'
                );
            }
            
            return res.json({ 
                message: 'Cancellation requested.', 
                cancellationCode: code,
                cancelRequested: true
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const confirmCancellation = async (req, res) => {
    const { code } = req.body;
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        
        if (booking.provider.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (booking.cancellationCode === code) {
            booking.status = 'Cancelled';
            booking.cancelRequested = false;
            booking.cancellationCode = undefined;
            await booking.save();
            await Message.deleteMany({ booking: booking._id });

            await createNotification(
                booking.user,
                `Your same-day cancellation has been confirmed.`,
                'cancel_confirmed',
                '/customer/bookings'
            );

            res.json({ message: 'Booking cancelled successfully' });
        } else {
            res.status(400).json({ message: 'Invalid verification code' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const syncAllProviderStats = async (req, res) => {
    try {
        const providers = await Provider.find({});
        for (const provider of providers) {
            await updateProviderStats(provider.user);
        }
        res.json({ message: `Successfully synced ${providers.length} providers.` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const requestReschedule = async (req, res) => {
    const { newDate, newTimeSlot, reason } = req.body;
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (booking.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (['Completed', 'Cancelled', 'Rejected'].includes(booking.status)) {
            return res.status(400).json({ message: 'Cannot reschedule a completed or cancelled booking' });
        }

        booking.rescheduleRequest = {
            newDate,
            newTimeSlot,
            reason,
            status: 'pending',
            requestedBy: 'customer'
        };

        await booking.save();

        // Notify Provider
        await createNotification(
            booking.provider,
            `Reschedule request for booking on ${new Date(booking.date).toLocaleDateString()}. New proposed time: ${new Date(newDate).toLocaleDateString()} (${newTimeSlot})`,
            'reschedule_request',
            '/provider/bookings'
        );

        res.json({ message: 'Reschedule request sent to provider', booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const handleReschedule = async (req, res) => {
    const { action } = req.body; // 'approved' or 'rejected'
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (booking.provider.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (!booking.rescheduleRequest || booking.rescheduleRequest.status !== 'pending') {
            return res.status(400).json({ message: 'No pending reschedule request found' });
        }

        if (action === 'approved') {
            booking.date = booking.rescheduleRequest.newDate;
            booking.time_slot = booking.rescheduleRequest.newTimeSlot;
            booking.rescheduleRequest.status = 'approved';
            
            // If the booking was rejected before (unlikely but possible), reset to Accepted or Pending?
            // Usually we reschedule an already Accepted or Pending booking.
            if (booking.status === 'Pending') booking.status = 'Accepted'; // Auto-accept on reschedule approval?
        } else {
            booking.rescheduleRequest.status = 'rejected';
        }

        await booking.save();

        // Notify User
        await createNotification(
            booking.user,
            `Your reschedule request was ${action}. New appointment: ${new Date(booking.date).toLocaleDateString()} (${booking.time_slot})`,
            'reschedule_update',
            '/customer/bookings'
        );

        res.json({ message: `Reschedule request ${action}`, booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const uploadServicePhotos = async (req, res) => {
    const { beforePhoto, afterPhoto } = req.body;
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (booking.provider.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (beforePhoto) booking.beforePhoto = beforePhoto;
        if (afterPhoto) booking.afterPhoto = afterPhoto;

        await booking.save();

        res.json({ message: 'Photos updated successfully', booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateRecurrence = async (req, res) => {
    const { isRecurring, recurrenceType, recurrenceInterval } = req.body;
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (booking.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const wasRecurring = booking.isRecurring;
        booking.isRecurring = isRecurring;
        if (recurrenceType) booking.recurrenceType = recurrenceType;
        if (recurrenceInterval) booking.recurrenceInterval = recurrenceInterval;

        await booking.save();

        // If toggled ON for a COMPLETED booking that wasn't recurring before,
        // trigger the next booking creation immediately.
        if (isRecurring && !wasRecurring && booking.status === 'Completed') {
            await handleRecurrence(booking);
        }

        res.json({ message: 'Recurrence settings updated', booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    getProviderBookings,
    updateBookingStatus,
    verifyPin,
    resendPin,
    rateBooking,
    requestCancellation,
    confirmCancellation,
    syncAllProviderStats,
    requestReschedule,
    handleReschedule,
    uploadServicePhotos,
    updateRecurrence,
    adminUpdateBookingStatus,
};
