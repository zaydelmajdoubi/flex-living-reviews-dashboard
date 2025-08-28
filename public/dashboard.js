// Dashboard JavaScript
class ReviewsDashboard {
    constructor() {
        this.reviews = [];
        this.filters = {
            listingId: '',
            rating: '',
            category: '',
            channel: '',
            isApproved: '',
            sortBy: 'date',
            sortOrder: 'desc'
        };
        this.currentFilter = 'all';
        this.notificationInterval = null;
        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.loadReviews();
        this.loadFilters();
        this.startNotificationCheck();
        this.loadDarkModePreference();
    }

    setupEventListeners() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleQuickFilter(e.target.closest('.filter-btn').dataset.filter);
            });
        });

        document.getElementById('propertyFilter').addEventListener('change', (e) => {
            this.filters.listingId = e.target.value;
            this.applyFilters();
        });
        document.getElementById('ratingFilter').addEventListener('change', (e) => {
            this.filters.rating = e.target.value;
            this.applyFilters();
        });
        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.filters.category = e.target.value;
            this.applyFilters();
        });
        document.getElementById('channelFilter').addEventListener('change', (e) => {
            this.filters.channel = e.target.value;
            this.applyFilters();
        });
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.filters.isApproved = e.target.value;
            this.applyFilters();
        });
        document.getElementById('sortBy').addEventListener('change', (e) => {
            this.filters.sortBy = e.target.value;
            this.applyFilters();
        });

        document.getElementById('darkModeToggle').addEventListener('click', () => {
            this.toggleDarkMode();
        });
        document.getElementById('notificationBtn').addEventListener('click', () => {
            this.showNotificationModal();
        });
        document.getElementById('printBtn').addEventListener('click', () => {
            this.printDashboard();
        });
        document.getElementById('modalClose').addEventListener('click', () => {
            this.closeModal();
        });
        document.getElementById('notificationModalClose').addEventListener('click', () => {
            this.closeNotificationModal();
        });
        document.getElementById('markAllReviewed').addEventListener('click', () => {
            this.markAllReviewed();
        });
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
                this.closeNotificationModal();
            }
        });
    }

    async loadReviews() {
        try {
            const response = await fetch('/api/reviews');
            const result = await response.json();
            if (result.success) {
                this.reviews = result.data;
                this.renderReviews();
                this.updateStats();
                this.updateSidebarCounts();
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        }
    }

    async loadFilters() {
        try {
            const response = await fetch('/api/reviews/filters');
            const result = await response.json();
            if (result.success) {
                this.populateFilterOptions(result.data);
            }
        } catch (error) {
            console.error('Error loading filters:', error);
        }
    }

    populateFilterOptions(data) {
        const propertyFilter = document.getElementById('propertyFilter');
        data.listings.forEach(listing => {
            const option = document.createElement('option');
            option.value = listing.id;
            option.textContent = listing.name;
            propertyFilter.appendChild(option);
        });
        const categoryFilter = document.getElementById('categoryFilter');
        data.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
            categoryFilter.appendChild(option);
        });
        const channelFilter = document.getElementById('channelFilter');
        data.channels.forEach(channel => {
            const option = document.createElement('option');
            option.value = channel;
            option.textContent = channel.charAt(0).toUpperCase() + channel.slice(1);
            channelFilter.appendChild(option);
        });
    }

    handleQuickFilter(filter) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        this.currentFilter = filter;
        this.applyQuickFilter();
    }

    applyQuickFilter() {
        let filteredReviews = [...this.reviews];
        switch (this.currentFilter) {
            case 'approved':
                filteredReviews = filteredReviews.filter(r => r.isApproved);
                break;
            case 'pending':
                filteredReviews = filteredReviews.filter(r => !r.isApproved);
                break;
            case 'new':
                filteredReviews = filteredReviews.filter(r => r.isNew);
                break;
        }
        this.renderReviews(filteredReviews);
    }

    applyFilters() {
        let filteredReviews = [...this.reviews];
        if (this.filters.listingId) filteredReviews = filteredReviews.filter(r => r.listingId === this.filters.listingId);
        if (this.filters.rating) filteredReviews = filteredReviews.filter(r => r.rating === parseInt(this.filters.rating));
        if (this.filters.category) filteredReviews = filteredReviews.filter(r => r.category === this.filters.category);
        if (this.filters.channel) filteredReviews = filteredReviews.filter(r => r.channel === this.filters.channel);
        if (this.filters.isApproved !== '') filteredReviews = filteredReviews.filter(r => r.isApproved === (this.filters.isApproved === 'true'));

        filteredReviews.sort((a, b) => {
            let aValue = a[this.filters.sortBy];
            let bValue = b[this.filters.sortBy];
            if (this.filters.sortBy === 'date') { aValue = new Date(aValue); bValue = new Date(bValue); }
            return this.filters.sortOrder === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
        });
        this.renderReviews(filteredReviews);
    }

    renderReviews(reviews = this.reviews) {
        const reviewsGrid = document.getElementById('reviewsGrid');
        const loading = document.getElementById('loading');
        const noReviews = document.getElementById('noReviews');
        if (loading) loading.style.display = 'none';
        if (reviews.length === 0) { if (reviewsGrid) reviewsGrid.innerHTML = ''; if (noReviews) noReviews.style.display = 'flex'; return; }
        if (noReviews) noReviews.style.display = 'none';
        const html = reviews.map(r => this.createReviewCard(r)).join('');
        if (reviewsGrid) reviewsGrid.innerHTML = html;
        document.querySelectorAll('.review-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = parseInt(card.dataset.reviewId);
                const review = reviews.find(r => r.id === id);
                if (review) this.showReviewModal(review);
            });
        });
    }

    createReviewCard(review) {
        const avatarUrl = review.guestImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.guestName)}&background=667eea&color=fff&size=48`;
        const statusClass = review.isApproved ? 'approved' : 'pending';
        const statusText = review.isApproved ? 'Approved' : 'Pending';
        const newClass = review.isNew ? 'new' : '';
        return `
            <div class="review-card ${statusClass} ${newClass}" data-review-id="${review.id}">
                <div class="review-header">
                    <div class="reviewer-info">
                        <img src="${avatarUrl}" alt="${review.guestName}" class="reviewer-avatar">
                        <div class="reviewer-details">
                            <h4>${review.guestName}</h4>
                            <div class="review-meta">
                                <div class="stars">${this.generateStars(review.rating)}</div>
                                <span class="review-date">${new Date(review.date).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                    <div class="review-rating">
                        <div class="stars">${this.generateStars(review.rating)}</div>
                        <span class="rating-number">${review.rating}</span>
                    </div>
                </div>
                <div class="review-content">
                    <div class="review-title">${review.title}</div>
                    <div class="review-text">${review.content}</div>
                </div>
                <div class="review-footer">
                    <div class="review-tags">
                        <span class="badge channel">${review.channel}</span>
                        <span class="badge category">${review.category}</span>
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                    <div class="review-actions">
                        ${!review.isApproved ? `<button class="btn btn-success" onclick="event.stopPropagation(); dashboard.approveReview(${review.id})"><i class="fas fa-check"></i> Approve</button>` : ''}
                    </div>
                </div>
            </div>`;
    }

    generateStars(rating) {
        const full = Math.floor(rating); const half = rating % 1 !== 0; const empty = 5 - full - (half ? 1 : 0);
        return '★'.repeat(full) + (half ? '☆' : '') + '☆'.repeat(empty);
    }

    updateStats() {
        const total = this.reviews.length;
        const approved = this.reviews.filter(r => r.isApproved).length;
        const pending = this.reviews.filter(r => !r.isApproved).length;
        const avg = total > 0 ? (this.reviews.reduce((s, r) => s + r.rating, 0) / total).toFixed(1) : '0.0';
        document.getElementById('totalReviews').textContent = total;
        document.getElementById('approvedReviews').textContent = approved;
        document.getElementById('pendingReviews').textContent = pending;
        document.getElementById('averageRating').textContent = avg;
    }

    updateSidebarCounts() {
        document.getElementById('allCount').textContent = this.reviews.length;
        document.getElementById('approvedCount').textContent = this.reviews.filter(r => r.isApproved).length;
        document.getElementById('pendingCount').textContent = this.reviews.filter(r => !r.isApproved).length;
        document.getElementById('newCount').textContent = this.reviews.filter(r => r.isNew).length;
    }

    async approveReview(id) {
        try {
            const res = await fetch(`/api/reviews/${id}/approve`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isApproved: true }) });
            const result = await res.json();
            if (result.success) {
                const review = this.reviews.find(r => r.id === id);
                if (review) { review.isApproved = true; review.isNew = false; this.renderReviews(); this.updateStats(); this.updateSidebarCounts(); }
            }
        } catch (e) { console.error('Error approving review:', e); }
    }

    showReviewModal(review) {
        const modal = document.getElementById('reviewModal');
        const body = document.getElementById('modalBody');
        const avatarUrl = review.guestImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.guestName)}&background=667eea&color=fff&size=48`;
        body.innerHTML = `
            <div class="review-detail">
                <div class="review-detail-header">
                    <div class="reviewer-info">
                        <img src="${avatarUrl}" alt="${review.guestName}" class="reviewer-avatar">
                        <div class="reviewer-details">
                            <h4>${review.guestName}</h4>
                            <div class="review-meta">
                                <div class="stars">${this.generateStars(review.rating)}</div>
                                <span class="review-date">${new Date(review.date).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                    <div class="review-rating">
                        <span class="rating-number">${review.rating}/5</span>
                    </div>
                </div>
                <div class="review-detail-content">
                    <h5>${review.title}</h5>
                    <p>${review.content}</p>
                </div>
                <div class="review-detail-meta">
                    <div class="meta-item"><strong>Property:</strong> ${review.listingName}</div>
                    <div class="meta-item"><strong>Channel:</strong> ${review.channel}</div>
                    <div class="meta-item"><strong>Category:</strong> ${review.category}</div>
                    <div class="meta-item"><strong>Status:</strong> ${review.isApproved ? 'Approved' : 'Pending'}</div>
                </div>
                ${review.response ? `<div class="review-response"><div class="response-label">Host Response:</div><p>${review.response}</p></div>` : ''}
            </div>`;
        modal.classList.add('show');
    }

    closeModal() { document.getElementById('reviewModal').classList.remove('show'); }

    loadDarkModePreference() {
        const isDark = localStorage.getItem('darkMode') === 'true';
        if (isDark) { document.documentElement.setAttribute('data-theme', 'dark'); this.updateDarkModeIcon(true); }
    }
    toggleDarkMode() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('darkMode', newTheme === 'dark');
        this.updateDarkModeIcon(newTheme === 'dark');
    }
    updateDarkModeIcon(isDark) { document.querySelector('#darkModeToggle i').className = isDark ? 'fas fa-sun' : 'fas fa-moon'; }

    startNotificationCheck() {
        this.checkNewReviews();
        this.notificationInterval = setInterval(() => this.checkNewReviews(), 30000);
    }
    async checkNewReviews() {
        try {
            const res = await fetch('/api/reviews/new-count');
            const result = await res.json();
            if (result.success) {
                const badge = document.getElementById('notificationBadge');
                badge.textContent = result.data.count;
                badge.style.display = result.data.count > 0 ? 'block' : 'none';
            }
        } catch (e) { console.error('Error checking new reviews:', e); }
    }
    showNotificationModal() {
        const modal = document.getElementById('notificationModal');
        const list = document.getElementById('newReviewsList');
        const newReviews = this.reviews.filter(r => r.isNew);
        list.innerHTML = newReviews.length ? newReviews.map(r => `
            <div class="review-item">
                <div class="reviewer-info">
                    <img src="${r.guestImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.guestName)}&background=667eea&color=fff&size=48`}" class="reviewer-avatar" alt="${r.guestName}">
                    <div class="reviewer-details">
                        <h4>${r.guestName}</h4>
                        <p>${r.title}</p>
                        <small>${new Date(r.date).toLocaleDateString()}</small>
                    </div>
                </div>
            </div>`).join('') : '<p>No new reviews to show.</p>';
        modal.classList.add('show');
    }
    closeNotificationModal() { document.getElementById('notificationModal').classList.remove('show'); }
    async markAllReviewed() {
        try { await fetch('/api/reviews/mark-reviewed', { method: 'POST' }); this.reviews.forEach(r => r.isNew = false); this.renderReviews(); this.updateStats(); this.updateSidebarCounts(); this.checkNewReviews(); this.closeNotificationModal(); } catch (e) { console.error('Error marking reviewed:', e); }
    }

    printDashboard() { window.print(); }
}

let dashboard;
document.addEventListener('DOMContentLoaded', () => { dashboard = new ReviewsDashboard(); });
