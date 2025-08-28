// Simple Property Page JavaScript
console.log('Property.js loaded successfully!');

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded!');
    
    // Test if we can find the property ID
    const pathParts = window.location.pathname.split('/');
    const propertyId = pathParts[pathParts.length - 1];
    console.log('Property ID from URL:', propertyId);
    
    // Test API call
    fetch('/api/reviews?listingId=prop_001&isApproved=true')
        .then(response => response.json())
        .then(data => {
            console.log('API response:', data);
            
            if (data.success && data.data.length > 0) {
                // Update property name
                const propertyName = document.getElementById('propertyName');
                if (propertyName) {
                    propertyName.textContent = data.data[0].listingName;
                    console.log('Updated property name to:', data.data[0].listingName);
                }
                
                // Update property image
                const propertyImage = document.getElementById('propertyImage');
                if (propertyImage) {
                    propertyImage.src = data.data[0].listingImage;
                    console.log('Updated property image to:', data.data[0].listingImage);
                }
                
                // Update review count
                const reviewCount = document.getElementById('reviewCount');
                if (reviewCount) {
                    reviewCount.textContent = data.data.length + ' reviews';
                    console.log('Updated review count to:', data.data.length);
                }
                
                // Hide loading
                const loading = document.getElementById('loading');
                if (loading) {
                    loading.style.display = 'none';
                    console.log('Hidden loading element');
                }
                
                // Show reviews
                const reviewsList = document.getElementById('reviewsList');
                if (reviewsList) {
                    reviewsList.style.display = 'block';
                    reviewsList.innerHTML = data.data.map(review => `
                        <div class="review-item">
                            <h4>${review.guestName}</h4>
                            <p>${review.content}</p>
                            <small>Rating: ${review.rating}/5</small>
                        </div>
                    `).join('');
                    console.log('Rendered reviews');
                }
            } else {
                console.log('No reviews found');
            }
        })
        .catch(error => {
            console.error('Error fetching data:', error);
        });
});
