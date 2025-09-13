// src/PublicPage.jsx
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';


function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function PublicPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const query = useQuery();
  const listingName = query.get('listing') ? decodeURIComponent(query.get('listing')) : null;

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const res = await fetch(`${API}/api/reviews/hostaway`);
        const data = await res.json();
        setListings(data.listings || []);
      } catch (err) {
        console.error('Fetch error', err);
        setListings([]);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) return <div style={{ padding: 20 }}>Loading public page...</div>;

  // find the listing by name
  const listing = listingName ? listings.find(l => l.listingName === listingName) : null;

  if (!listing) {
    return (
      <div style={{ padding: 20 }}>
        <h1>Property reviews (public)</h1>
        <div>No listing found. Maybe the link is missing or the listing name is wrong.</div>
        <div style={{ marginTop: 12 }}>
          <Link to="/">Back to dashboard</Link>
        </div>
      </div>
    );
  }

  // only approved reviews
  const approvedReviews = listing.reviews.filter(r => r.approved);

  return (
    <div style={{ padding: 20, fontFamily: 'Segoe UI, Roboto, Arial' }}>
      <h1 style={{ marginBottom: 6 }}>{listing.listingName}</h1>
      <div style={{ marginBottom: 12, color: '#555' }}>
        Approved reviews ({approvedReviews.length})
      </div>

      {approvedReviews.length === 0 && <div>No reviews have been approved for this property yet.</div>}

      {approvedReviews.map(r => (
        <div key={r.id} style={{ border: '1px solid #eee', padding: 12, borderRadius: 8, marginBottom: 12 }}>
          <div style={{ fontWeight: 700 }}>{r.guestName}</div>
          <div style={{ color: '#666', fontSize: 13 }}>{new Date(r.submittedAt).toLocaleDateString()}</div>
          <div style={{ marginTop: 8 }}>{r.publicReview}</div>
          <div style={{ marginTop: 8, color: '#444' }}>Rating: {r.ratingStars ?? 'N/A'} ★</div>
        </div>
      ))}

      <div style={{ marginTop: 16 }}>
        <Link to="/">Back to dashboard</Link>
      </div>
    </div>
  );
}
