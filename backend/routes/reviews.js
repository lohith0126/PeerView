import express from 'express';
import Review from '../models/Review.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all reviews (with optional company search)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.company ? { companyName: { $regex: req.query.company, $options: 'i' } } : {};
    const reviews = await Review.find(filter).populate('userId', 'name').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a review
router.post('/', authenticate, async (req, res) => {
  try {
    const { companyName, roundDetails } = req.body;
    const review = await Review.create({ userId: req.user.userId, companyName, roundDetails });
    const populated = await review.populate('userId', 'name');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete own review
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    if (review.userId.toString() !== req.user.userId) return res.status(403).json({ error: 'Not authorized' });
    await review.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vote (up/down) with toggle-off and switch
router.post('/:id/vote', authenticate, async (req, res) => {
  try {
    const { type } = req.body; // 'up' or 'down'
    if (!['up', 'down'].includes(type)) return res.status(400).json({ error: 'Invalid vote type' });

    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });

    const userId = req.user.userId;
    const existingVoteIndex = review.votes.findIndex(v => v.userId.toString() === userId);
    const existingVote = existingVoteIndex !== -1 ? review.votes[existingVoteIndex] : null;

    // If same vote -> remove (toggle off)
    if (existingVote && existingVote.type === type) {
      // Remove vote
      review.votes.splice(existingVoteIndex, 1);
      if (type === 'up') review.upvotes -= 1;
      else review.downvotes -= 1;
    }
    // If different vote exists -> switch
    else if (existingVote && existingVote.type !== type) {
      // Change vote
      if (type === 'up') {
        review.upvotes += 1;
        review.downvotes -= 1;
      } else {
        review.downvotes += 1;
        review.upvotes -= 1;
      }
      existingVote.type = type;
    }
    // No existing vote -> add new
    else {
      review.votes.push({ userId, type });
      if (type === 'up') review.upvotes += 1;
      else review.downvotes += 1;
    }

    await review.save();
    res.json({ upvotes: review.upvotes, downvotes: review.downvotes, userVote: existingVote ? (existingVote.type === type ? null : type) : type });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;