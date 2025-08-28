# Flex Living Reviews Dashboard

A comprehensive reviews management system for Flex Living properties, featuring a backend API and frontend dashboard for managing guest reviews.

## 🚀 Features

### Backend API
- **GET /api/reviews** - Fetch reviews with filtering and sorting
- **PUT /api/reviews/:id/approve** - Approve/unapprove reviews
- **GET /api/reviews/filters** - Get available filter options
- Mock data based on Hostaway-style review responses
- CORS enabled for frontend integration

### Frontend Dashboard
- **Reviews Management**: View, filter, and approve reviews
- **Advanced Filtering**: By property, rating, category, channel, and status
- **Sorting Options**: By date, rating, or guest name
- **Real-time Stats**: Total, approved, and pending review counts
- **Review Details Modal**: Detailed view with approval actions
- **Responsive Design**: Works on desktop and mobile devices

### Public Property Pages
- **Property Details**: Show property information and features
- **Approved Reviews Only**: Display only manager-approved reviews
- **Rating Breakdown**: Visual representation of rating distribution
- **Average Ratings**: Calculated from approved reviews

## 📁 Project Structure

```
flex-living-reviews-dashboard/
├── server.js                 # Express server with API endpoints
├── package.json              # Node.js dependencies
├── README.md                 # This file
└── public/                   # Frontend files
    ├── dashboard.html        # Main dashboard page
    ├── property.html         # Property details page
    ├── styles.css            # Shared CSS styles
    ├── dashboard.js          # Dashboard functionality
    └── property.js           # Property page functionality
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation

1. **Clone or download the project**
   ```bash
   # If you have the files locally, navigate to the project directory
   cd flex-living-reviews-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   # For development (with auto-restart)
   npm run dev
   
   # For production
   npm start
   ```

4. **Access the application**
   - **Dashboard**: http://localhost:3000
   - **Property Pages**: http://localhost:3000/property/[property-id]
   
   Available property IDs: `prop_001`, `prop_002`, `prop_003`

## 🎯 Usage Guide

### Dashboard Features

1. **Viewing Reviews**
   - All reviews are displayed in a responsive grid layout
   - Reviews are color-coded: green for approved, yellow for pending
   - Click "View" to see detailed review information

2. **Filtering Reviews**
   - **Property**: Filter by specific property
   - **Rating**: Filter by star rating (1-5)
   - **Category**: Filter by review category (cleanliness, communication, etc.)
   - **Channel**: Filter by source (Airbnb, Booking, VRBO)
   - **Status**: Filter by approval status
   - **Sort By**: Sort by date, rating, or guest name

3. **Approving Reviews**
   - Click "Approve" on pending reviews to make them public
   - Click "View" then "Unapprove Review" to hide approved reviews
   - Changes are reflected immediately in the dashboard

4. **Statistics**
   - Header shows real-time counts of total, approved, and pending reviews
   - Counts update automatically when filters are applied

### Property Pages

1. **Accessing Property Pages**
   - Navigate to: `http://localhost:3000/property/prop_001`
   - Replace `prop_001` with any property ID from the dashboard

2. **Property Information**
   - Property image and name
   - Average rating from approved reviews
   - Total number of approved reviews
   - Property features list

3. **Reviews Section**
   - Only approved reviews are displayed
   - Rating breakdown with visual bars
   - Guest information and review content
   - Host responses (if available)

## 🔧 API Endpoints

### GET /api/reviews
Fetch reviews with optional filtering and sorting.

**Query Parameters:**
- `listingId` - Filter by property ID
- `rating` - Filter by rating (1-5)
- `category` - Filter by category
- `channel` - Filter by channel
- `isApproved` - Filter by approval status (true/false)
- `sortBy` - Sort field (date, rating, guestName)
- `sortOrder` - Sort direction (asc, desc)

**Example:**
```bash
GET /api/reviews?rating=5&isApproved=true&sortBy=date&sortOrder=desc
```

### PUT /api/reviews/:id/approve
Update review approval status.

**Request Body:**
```json
{
  "isApproved": true
}
```

### GET /api/reviews/filters
Get available filter options.

**Response:**
```json
{
  "success": true,
  "data": {
    "listings": [...],
    "ratings": [1, 2, 3, 4, 5],
    "categories": [...],
    "channels": [...]
  }
}
```

## 📊 Mock Data

The application includes sample reviews for three properties:

1. **Luxury Downtown Apartment** (`prop_001`)
   - 2 reviews (1 approved, 1 pending)
   - Various ratings and categories

2. **Beachfront Villa** (`prop_002`)
   - 2 reviews (1 approved, 1 pending)
   - Different channels and ratings

3. **Mountain Cabin Retreat** (`prop_003`)
   - 2 reviews (both approved)
   - High ratings and positive feedback

## 🎨 Design Features

- **Modern UI**: Clean, professional design with gradient backgrounds
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Interactive Elements**: Hover effects, smooth transitions, and loading states
- **Color Coding**: Visual indicators for review status and ratings
- **Accessibility**: Proper contrast ratios and semantic HTML

## 🔮 Future Enhancements

### Google Reviews Integration (Exploration)
This project includes an optional exploration endpoint that proxies Google Places details to fetch public Google Reviews.

Endpoint:
```
GET /api/google-reviews?placeId=YOUR_PLACE_ID
```

Setup:
1. Create a Google Cloud project and enable the "Places API".
2. Create an API key and restrict it to the Places API.
3. Set the environment variable before starting the server:
   - Windows PowerShell
     ```powershell
     $env:GOOGLE_PLACES_API_KEY="YOUR_KEY_HERE"; npm start
     ```
   - macOS/Linux
     ```bash
     GOOGLE_PLACES_API_KEY="YOUR_KEY_HERE" npm start
     ```

How to get a `placeId`:
- Use the Place ID Finder in Google Maps Platform documentation, or the Geocoding/Place Search endpoints.

Response shape:
```json
{
  "success": true,
  "source": "google_places",
  "place": { "name": "...", "address": "...", "userRatingsTotal": 123, "averageRating": 4.6 },
  "data": [
    {
      "id": "google_0_1712345678",
      "listingId": "google_place",
      "listingName": "Place Name",
      "channel": "google",
      "rating": 5,
      "content": "Review text...",
      "guestName": "Reviewer",
      "guestImage": "https://...",
      "date": "2024-01-15",
      "isApproved": false
    }
  ]
}
```

Notes & Limitations:
- Google’s terms and quotas apply; usage may incur costs beyond free tier.
- This is a simple proxy for exploration and demo; no persistence or deduplication is performed.
- You should cache and respect rate limits in production, and comply with Google branding/display guidelines.

### Additional Features
- **Email Notifications**: Alert managers of new reviews
- **Review Analytics**: Charts and insights
- **Bulk Actions**: Approve multiple reviews at once
- **Export Functionality**: Download reviews as CSV/PDF
- **User Authentication**: Secure access to dashboard
- **Review Responses**: Allow managers to respond to reviews

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Change port in server.js or kill existing process
   lsof -ti:3000 | xargs kill -9
   ```

2. **CORS errors**
   - CORS is enabled by default
   - Check browser console for specific error messages

3. **Images not loading**
   - Images are loaded from Unsplash (external URLs)
   - Check internet connection
   - Verify image URLs in browser developer tools

### Development Tips

1. **Auto-restart on changes**
   ```bash
   npm run dev
   ```

2. **View server logs**
   - Check terminal output for API requests
   - Monitor browser console for frontend errors

3. **Test different scenarios**
   - Try different filter combinations
   - Test approval/unapproval workflow
   - Verify responsive design on different screen sizes

## 📝 License

This project is created for educational and demonstration purposes. Feel free to modify and extend it for your specific needs.

## 🤝 Contributing

To contribute to this project:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Flex Living Reviews Dashboard** - Built with ❤️ for property management excellence
