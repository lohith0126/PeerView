import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ReviewCard({ review, onDelete, onVoteChange }) {
  const { user } = useAuth();
  const [upvotes, setUpvotes] = useState(review.upvotes);
  const [downvotes, setDownvotes] = useState(review.downvotes);
  const [userVote, setUserVote] = useState(null);

  useEffect(() => {
    const vote = review.votes?.find(v => v.userId === user?.id);
    if (vote) setUserVote(vote.type);
  }, [review, user]);

  const handleVote = async (type) => {
    try {
      const res = await api.post(`/reviews/${review._id}/vote`, { type });
      setUpvotes(res.data.upvotes);
      setDownvotes(res.data.downvotes);
      setUserVote(res.data.userVote);
      if (onVoteChange) onVoteChange(review._id, res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex justify-between items-start">
        <div className="flex gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-sm">
            {review.userId?.name?.[0] || 'U'}
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{review.userId?.name}</h3>
            <p className="text-xs text-gray-500">
              reviewed {review.companyName} • {new Date(review.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => handleVote('up')}
            className="flex flex-col items-center group"
          >
            <span className={`text-2xl transition ${userVote === 'up' ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-500'}`}>
              ▲
            </span>
            <span className="text-sm font-medium">{upvotes}</span>
          </button>
          <button
            type="button"
            onClick={() => handleVote('down')}
            className="flex flex-col items-center group"
          >
            <span className={`text-2xl transition ${userVote === 'down' ? 'text-red-600' : 'text-gray-400 group-hover:text-red-500'}`}>
              ▼
            </span>
            <span className="text-sm font-medium">{downvotes}</span>
          </button>
        </div>
      </div>
      <p className="mt-4 text-gray-700 whitespace-pre-line leading-relaxed">{review.roundDetails}</p>
      {user?.id === review.userId?._id && (
        <button
          type="button"
          onClick={() => onDelete(review._id)}
          className="mt-3 text-red-500 text-sm hover:underline"
        >
          Delete Review
        </button>
      )}
    </div>
  );
}
