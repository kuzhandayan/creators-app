import { useBookings } from '../../lib/bookings'
import { BookingsHome } from './BookingsHome'
import { BookingsIntro } from './BookingsIntro'

/** First-time creators see the intro (C0); once availability is saved they get the calls page (C1). */
export function BookingsPage() {
  const { state } = useBookings()
  return state.setupDone ? <BookingsHome /> : <BookingsIntro />
}
