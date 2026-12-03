import { connectToDatabase, COLLECTIONS } from '../lib/db.js';
import { authenticateRequest, cleanText, isEmail, optionalAuth } from '../lib/requestAuth.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    // ?admin=true lists every booking request for staff; otherwise only your own.
    const admin = req.query?.admin === 'true';
    const auth = await authenticateRequest(req, res, { admin });
    if (!auth) return;
    const { db } = await connectToDatabase();
    const filter = admin ? {} : { userId: auth.id };
    const reservations = await db.collection(COLLECTIONS.reservations).find(filter).sort({ createdAt: -1 }).limit(500).toArray();
    return res.json({ bookings: reservations.map(({ _id, ...booking }) => ({ id: String(_id), ...booking })) });
  }

  if (req.method === 'DELETE') {
    const auth = await authenticateRequest(req, res);
    if (!auth) return;
    const { id } = req.query || req.body || {};
    if (!id) return res.status(400).json({ error: 'Reservation ID is required.' });

    try {
      const { db } = await connectToDatabase();
      const { ObjectId } = await import('mongodb');
      let query = { userId: auth.id };
      try {
        query._id = new ObjectId(id);
      } catch {
        query.id = id;
      }
      const result = await db.collection(COLLECTIONS.reservations).updateOne(
        query,
        { $set: { status: 'cancelled', cancelledAt: new Date() } }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({ error: 'Reservation not found or unauthorized.' });
      }

      return res.json({ ok: true, message: 'Reservation successfully cancelled.' });
    } catch (err) {
      console.error('[DELETE /api/reservations]', err);
      return res.status(500).json({ error: 'Could not cancel reservation.' });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body || {};
  const {
    firstName,
    lastName,
    email,
    phone,
    guests,
    startDate,
    endDate,
    nights,
    tier,
    notes,
    addons,
    destination,
    destinationLocation,
    totalEstimate,
    bookingReference,
  } = body;

  // Booking requests are open to guests, so every field is treated as untrusted.
  if (!cleanText(firstName, 80) || !isEmail(email)) {
    return res.status(400).json({ error: 'Your first name and a valid email address are required.' });
  }

  try {
    const auth = await optionalAuth(req);
    const { db } = await connectToDatabase();

    const doc = {
      firstName: cleanText(firstName, 80),
      lastName: cleanText(lastName, 80) || null,
      email,
      phone: cleanText(phone, 40) || null,
      guests: cleanText(guests, 40) || null,
      startDate: cleanText(startDate, 10) || null,
      endDate: cleanText(endDate, 10) || null,
      nights: Number(nights) || 1,
      tier: cleanText(tier, 80) || null,
      notes: cleanText(notes, 2000) || null,
      addons: Array.isArray(addons) ? addons.slice(0, 10).map((item) => cleanText(item, 40)).filter(Boolean) : [],
      destination: cleanText(destination, 160) || null,
      destinationLocation: cleanText(destinationLocation, 160) || null,
      totalEstimate: Number(totalEstimate) || null,
      bookingReference: cleanText(bookingReference, 24) || null,
      userId: auth?.id || null,
      status: 'requested',
      createdAt: new Date(),
    };

    const result = await db.collection(COLLECTIONS.reservations).insertOne(doc);

    return res.status(201).json({
      ok: true,
      id: result.insertedId.toString(),
      bookingReference: doc.bookingReference,
      message: 'Request received. We will confirm availability by email.',
    });
  } catch (err) {
    console.error('[reservations]', err);
    return res.status(500).json({ error: 'Could not save reservation. Please try again.' });
  }
}

