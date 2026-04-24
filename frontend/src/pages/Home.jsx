import { useState, useEffect } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import ReviewCard from '../components/ReviewCard';

export default function Home() {
  const [reviews, setReviews] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [noResults, setNoResults] = useState(false);

  const fetchReviews = async (company = '') => {
    setLoading(true);
    try {
      const res = await api.get(`/reviews?company=${company}`);
      setReviews(res.data);
      setNoResults(res.data.length === 0 && company !== '');
    } catch (err) {
      console.error(err);
      setNoResults(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchTerm(searchInput);
    fetchReviews(searchInput);
  };

  const handleReset = () => {
    setSearchInput('');
    setSearchTerm('');
    fetchReviews('');
    setNoResults(false);
  };

  const handleDelete = async (id) => {
    await api.delete(`/reviews/${id}`);
    fetchReviews(searchTerm);
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        {/* Search Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <input
              type="text"
              placeholder="Search by company name..."
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Reset
            </button>
          </form>
        </div>

        {/* Results Section */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-500">Loading reviews...</p>
          </div>
        ) : noResults ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-500 text-lg">No reviews found for "{searchTerm}"</p>
            <p className="text-gray-400 mt-2">Be the first to share your experience!</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-500 text-lg">No reviews yet</p>
            <p className="text-gray-400 mt-2">Click "Post" to share your interview experience!</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-500 text-sm mb-2">Found {reviews.length} review(s)</p>
            {reviews.map(review => (
              <ReviewCard key={review._id} review={review} onDelete={handleDelete} onVoteChange={() => fetchReviews(searchTerm)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

