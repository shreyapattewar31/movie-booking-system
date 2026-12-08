import Booking from '../models/Booking.js';
import Show from '../models/Show.js';

export const HOLD_MINUTES = 5;

// Releases seats held by pending bookings whose payment window has passed.
// Called lazily from booking/show endpoints so no background job is needed.
export const expirePendingBookings = async () => {
  const stale = await Booking.find({ status: 'pending', expiresAt: { $lt: new Date() } });
  for (const booking of stale) {
    const claimed = await Booking.findOneAndUpdate(
      { _id: booking._id, status: 'pending' },
      { status: 'expired', $unset: { expiresAt: 1 } },
      { new: true }
    );
    if (claimed) {
      await Show.findByIdAndUpdate(booking.show, {
        $pull: { bookedSeats: { $in: booking.seats } },
      });
    }
  }
};