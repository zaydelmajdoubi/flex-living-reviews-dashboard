const express = require('express');
const cors = require('cors');
const path = require('path');
const Sentiment = require('sentiment');

const app = express();
const PORT = process.env.PORT || 3000;
const sentiment = new Sentiment();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Mock reviews data (based on Hostaway-style review response)
const mockReviews = [
    {
        id: 1,
        listingId: "prop_001",
        listingName: "Luxury Downtown Apartment",
        listingImage: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400",
        reviewType: "guest",
        channel: "airbnb",
        rating: 5,
        category: "cleanliness",
        title: "Excellent stay!",
        content: "The apartment was spotless and exactly as described. Perfect location in downtown.",
        guestName: "Sarah Johnson",
        guestImage: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=50",
        date: "2024-01-15",
        isApproved: true,
        response: "Thank you Sarah! We're glad you enjoyed your stay.",
        isNew: false,
        sentiment: null
    },
    {
        id: 2,
        listingId: "prop_001",
        listingName: "Luxury Downtown Apartment",
        listingImage: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400",
        reviewType: "guest",
        channel: "booking",
        rating: 4,
        category: "communication",
        title: "Great communication",
        content: "Host was very responsive and helpful throughout our stay.",
        guestName: "Mike Chen",
        guestImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50",
        date: "2024-01-10",
        isApproved: false,
        response: null,
        isNew: true,
        sentiment: null
    },
    {
        id: 3,
        listingId: "prop_002",
        listingName: "Beachfront Villa",
        listingImage: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400",
        reviewType: "guest",
        channel: "vrbo",
        rating: 5,
        category: "location",
        title: "Perfect beach location",
        content: "Right on the beach with amazing ocean views. Couldn't ask for better!",
        guestName: "Emily Davis",
        guestImage: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50",
        date: "2024-01-20",
        isApproved: true,
        response: "We're thrilled you loved the location!",
        isNew: false,
        sentiment: null
    },
    {
        id: 4,
        listingId: "prop_002",
        listingName: "Beachfront Villa",
        listingImage: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400",
        reviewType: "guest",
        channel: "airbnb",
        rating: 3,
        category: "value",
        title: "Good but expensive",
        content: "Nice place but felt a bit overpriced for what we got.",
        guestName: "David Wilson",
        guestImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50",
        date: "2024-01-18",
        isApproved: false,
        response: null,
        isNew: true,
        sentiment: null
    },
    {
        id: 5,
        listingId: "prop_003",
        listingName: "Mountain Cabin Retreat",
        listingImage: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400",
        reviewType: "guest",
        channel: "booking",
        rating: 5,
        category: "overall",
        title: "Amazing mountain getaway",
        content: "Perfect for a peaceful retreat. The views are breathtaking!",
        guestName: "Lisa Thompson",
        guestImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=50",
        date: "2024-01-12",
        isApproved: true,
        response: "Thank you Lisa! The mountains are truly special.",
        isNew: false,
        sentiment: null
    },
    {
        id: 6,
        listingId: "prop_003",
        listingName: "Mountain Cabin Retreat",
        listingImage: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400",
        reviewType: "guest",
        channel: "airbnb",
        rating: 4,
        category: "accuracy",
        title: "Accurate listing",
        content: "The cabin was exactly as described in the listing.",
        guestName: "Robert Brown",
        guestImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50",
        date: "2024-01-08",
        isApproved: true,
        response: "We always strive for accuracy in our listings!",
        isNew: false,
        sentiment: null
    }
];

// Helper function to analyze sentiment
function analyzeSentiment(text) {
    const result = sentiment.analyze(text);
    if (result.score > 0) return 'positive';
    if (result.score < 0) return 'negative';
    return 'neutral';
}

// Helper function to generate word cloud data
function generateWordCloudData(reviews) {
    const words = {};
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'mine', 'yours', 'his', 'hers', 'ours', 'theirs'];
    
    reviews.forEach(review => {
        const text = (review.title + ' ' + review.content).toLowerCase();
        const wordList = text.match(/\b\w+\b/g) || [];
        
        wordList.forEach(word => {
            if (word.length > 2 && !stopWords.includes(word)) {
                words[word] = (words[word] || 0) + 1;
            }
        });
    });
    
    return Object.entries(words)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([word, count]) => ({ text: word, value: count }));
}

// API Routes
app.get('/api/reviews', (req, res) => {
    const { 
        listingId, 
        rating, 
        category, 
        channel, 
        isApproved,
        sortBy = 'date',
        sortOrder = 'desc'
    } = req.query;

    let filteredReviews = [...mockReviews];

    // Apply filters
    if (listingId) {
        filteredReviews = filteredReviews.filter(review => review.listingId === listingId);
    }
    if (rating) {
        filteredReviews = filteredReviews.filter(review => review.rating === parseInt(rating));
    }
    if (category) {
        filteredReviews = filteredReviews.filter(review => review.category === category);
    }
    if (channel) {
        filteredReviews = filteredReviews.filter(review => review.channel === channel);
    }
    if (isApproved !== undefined) {
        filteredReviews = filteredReviews.filter(review => review.isApproved === (isApproved === 'true'));
    }

    // Apply sorting
    filteredReviews.sort((a, b) => {
        let aValue = a[sortBy];
        let bValue = b[sortBy];
        
        if (sortBy === 'date') {
            aValue = new Date(aValue);
            bValue = new Date(bValue);
        }
        
        if (sortOrder === 'asc') {
            return aValue > bValue ? 1 : -1;
        } else {
            return aValue < bValue ? 1 : -1;
        }
    });

    // Add sentiment analysis if not already done
    filteredReviews.forEach(review => {
        if (!review.sentiment) {
            review.sentiment = analyzeSentiment(review.title + ' ' + review.content);
        }
    });

    res.json({
        success: true,
        data: filteredReviews,
        total: filteredReviews.length,
        filters: {
            listingId,
            rating,
            category,
            channel,
            isApproved
        }
    });
});

// Update review approval status
app.put('/api/reviews/:id/approve', (req, res) => {
    const { id } = req.params;
    const { isApproved } = req.body;
    
    const review = mockReviews.find(r => r.id === parseInt(id));
    if (!review) {
        return res.status(404).json({ success: false, message: 'Review not found' });
    }
    
    review.isApproved = isApproved;
    review.isNew = false; // Mark as reviewed
    
    res.json({ success: true, data: review });
});

// Get unique values for filters
app.get('/api/reviews/filters', (req, res) => {
    const listings = [...new Set(mockReviews.map(r => ({ id: r.listingId, name: r.listingName, image: r.listingImage })))];
    const ratings = [...new Set(mockReviews.map(r => r.rating))].sort();
    const categories = [...new Set(mockReviews.map(r => r.category))];
    const channels = [...new Set(mockReviews.map(r => r.channel))];
    
    res.json({
        success: true,
        data: {
            listings,
            ratings,
            categories,
            channels
        }
    });
});

// New API endpoints for wow factor features

// Get sentiment analysis data
app.get('/api/reviews/sentiment', (req, res) => {
    const reviews = mockReviews.map(review => {
        if (!review.sentiment) {
            review.sentiment = analyzeSentiment(review.title + ' ' + review.content);
        }
        return review;
    });
    
    const sentimentCounts = reviews.reduce((acc, review) => {
        acc[review.sentiment] = (acc[review.sentiment] || 0) + 1;
        return acc;
    }, {});
    
    res.json({
        success: true,
        data: sentimentCounts
    });
});

// Get word cloud data
app.get('/api/reviews/wordcloud', (req, res) => {
    const wordCloudData = generateWordCloudData(mockReviews);
    res.json({
        success: true,
        data: wordCloudData
    });
});

// Get category distribution for charts
app.get('/api/reviews/categories', (req, res) => {
    const categoryCounts = mockReviews.reduce((acc, review) => {
        acc[review.category] = (acc[review.category] || 0) + 1;
        return acc;
    }, {});
    
    res.json({
        success: true,
        data: categoryCounts
    });
});

// Get new reviews count for notifications
app.get('/api/reviews/new-count', (req, res) => {
    const newReviewsCount = mockReviews.filter(review => review.isNew).length;
    res.json({
        success: true,
        data: { count: newReviewsCount }
    });
});

// Mark all new reviews as reviewed
app.post('/api/reviews/mark-reviewed', (req, res) => {
    mockReviews.forEach(review => {
        if (review.isNew) {
            review.isNew = false;
        }
    });
    
    res.json({
        success: true,
        message: 'All new reviews marked as reviewed'
    });
});

// Optional: Google Reviews proxy endpoint (requires GOOGLE_PLACES_API_KEY)
// Usage: /api/google-reviews?placeId=YOUR_PLACE_ID
// Note: Google Places API free tier limits apply; this endpoint is for exploration/demo only.
app.get('/api/google-reviews', async (req, res) => {
    try {
        const { placeId } = req.query;
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;

        if (!apiKey) {
            return res.status(400).json({
                success: false,
                message: 'GOOGLE_PLACES_API_KEY is not set. Please provide a valid API key as an environment variable.'
            });
        }

        if (!placeId) {
            return res.status(400).json({ success: false, message: 'Missing required query parameter: placeId' });
        }

        const fields = 'rating,reviews,user_ratings_total,name,icon,formatted_address,url';
        const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=${fields}&key=${apiKey}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.status !== 'OK') {
            return res.status(400).json({ success: false, message: 'Google Places API error', details: data.status, error_message: data.error_message });
        }

        const result = data.result || {};
        const normalized = (result.reviews || []).map((r, idx) => ({
            id: `google_${idx}_${r.time}`,
            listingId: 'google_place',
            listingName: result.name,
            listingImage: result.icon || '',
            reviewType: 'guest',
            channel: 'google',
            rating: r.rating,
            category: 'overall',
            title: r.aspects?.[0]?.type || 'Review',
            content: r.text,
            guestName: r.author_name,
            guestImage: r.profile_photo_url,
            date: new Date(r.time * 1000).toISOString().slice(0, 10),
            isApproved: false,
            response: null
        }));

        res.json({
            success: true,
            source: 'google_places',
            place: {
                name: result.name,
                address: result.formatted_address,
                url: result.url,
                userRatingsTotal: result.user_ratings_total,
                averageRating: result.rating
            },
            data: normalized
        });
    } catch (error) {
        console.error('Google Reviews error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch Google Reviews', error: String(error) });
    }
});

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Serve property pages (but not static files)
app.get('/property/:id', (req, res) => {
    // Check if the request is for a static file (like .js, .css, etc.)
    if (req.params.id.includes('.')) {
        return res.status(404).send('Not found');
    }
    res.sendFile(path.join(__dirname, 'public', 'property.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Flex Living Reviews Dashboard server running on http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`🏠 Property pages: http://localhost:${PORT}/property/[property-id]`);
});
