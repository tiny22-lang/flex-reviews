// src/App.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';


export default function App() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchReviews() {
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

  useEffect(() => {
    fetchReviews();
  }, []);

  async function toggleApprove(id, current) {
    try {
      await fetch(`${API}/api/reviews/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, approve: !current })
      });
      // refresh list
      fetchReviews();
    } catch (err) {
      console.error('Approve error', err);
    }
  }

  if (loading) return <div style={{ padding: 20 }}>Loading reviews...</div>;

  return (
    <div style={{ padding: 20, fontFamily: 'Segoe UI, Roboto, Arial' }}>
      <h1>Flex Living — Manager Dashboard (Demo)</h1>
      {listings.length === 0 && <div>No listings found.</div>}
      {listings.map(list => (
        <div key={list.listingName} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 12, borderRadius: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0 }}>{list.listingName}</h2>
              <div style={{ fontSize: 13, color: '#555' }}>{list.reviews.length} review(s)</div>
            </div>

            <div>
              {/* Link to the public property page; listing name is encoded for the URL */}
              <Link
                to={`/public?listing=${encodeURIComponent(list.listingName)}`}
                style={{
                  padding: '6px 10px',
                  borderRadius: 6,
                  textDecoration: 'none',
                  background: '#2b8aef',
                  color: 'white',
                  marginLeft: 8
                }}
              >
                View public page
              </Link>
            </div>
          </div>

          {list.reviews.map(r => (
            <div key={r.id} style={{ marginBottom: 10, padding: 8, background: '#ffffff', borderRadius: 6, color: '#111' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{r.guestName}</strong> — <span>{new Date(r.submittedAt).toLocaleDateString()}</span>
                </div>
                <div>
                  Rating: {r.ratingStars ?? 'N/A'} ★
                </div>
              </div>

              <div style={{ marginTop: 6 }}>{r.publicReview}</div>

              <div style={{ marginTop: 8 }}>
                <button
                  onClick={() => toggleApprove(r.id, r.approved)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 6,
                    border: 'none',
                    cursor: 'pointer',
                    background: r.approved ? '#ff6b6b' : '#37b24d',
                    color: 'white'
                  }}
                >
                  {r.approved ? 'Unapprove for public site' : 'Approve for public site'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
