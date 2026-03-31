// Habit Tracker App - Production Ready PWA
// ==========================================

class HabitTracker {
    constructor() {
        this.habits = this.loadFromStorage('habits') || [];
        this.todos = this.loadFromStorage('todos') || [];
        this.initializeApp();
        this.registerServiceWorker();
    }

    // Storage Management
    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Error loading from storage:', e);
            return null;
        }
    }

    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error('Error saving to storage:', e);
            this.showToast('Storage error: Could not save data', 'error');
        }
    }

    // Service Worker Registration
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(reg => console.log('Service Worker registered'))
                .catch(err => console.log('Service Worker registration failed:', err));
        }
    }

    // Initialize App
    initializeApp() {
        this.setupEventListeners();
        this.updateDateTime();
        this.renderPopularHabits();
        setInterval(() => this.updateDateTime(), 60000);
    }

    // Setup Event Listeners
    setupEventListeners() {
        // Modal controls
        const habitModal = document.getElementById('habitModal');
        const popularModal = document.getElementById('popularModal');
        
        document.querySelector('.btn-primary').addEventListener('click', () => {
            this.openModal('habitModal');
        });

        document.querySelector('.btn-secondary').addEventListener('click', () => {
            this.openModal('popularModal');
        });

        // Modal close buttons
        document.querySelectorAll('.close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('show');
            });
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });

        // Habit form submission
        document.getElementById('habitForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addHabit();
        });

        // Todo checkboxes
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const parent = e.target.closest('.todo-item');
                if (e.target.checked) {
                    parent.classList.add('checked');
                } else {
                    parent.classList.remove('checked');
                }
            });
        });

        // Other button handlers
        document.querySelector('.btn-download').addEventListener('click', () => {
            this.handleDownloadApp();
        });

        document.querySelector('.btn-link').addEventListener('click', () => {
            this.handleSpotifyLink();
        });

        document.querySelector('.view-details').addEventListener('click', () => {
            this.showToast('Detailed todo view coming soon!', 'warning');
        });
    }

    // Modal Management
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
        }
    }

    // Habit Management
    addHabit() {
        const name = document.getElementById('habitName').value.trim();
        const frequency = document.getElementById('habitFrequency').value;
        const category = document.getElementById('habitCategory').value;

        if (!name) {
            this.showToast('Please enter a habit name', 'error');
            return;
        }

        const habit = {
            id: Date.now(),
            name,
            frequency,
            category,
            createdDate: new Date().toISOString(),
            completedDates: []
        };

        this.habits.push(habit);
        this.saveToStorage('habits', this.habits);
        
        document.getElementById('habitForm').reset();
        this.closeModal('habitModal');
        this.showToast(`✓ "${name}" habit added successfully!`, 'success');
    }

    // Popular Habits
    renderPopularHabits() {
        const popularHabits = [
            { name: '📚 Reading', category: 'learning' },
            { name: '🏃 Exercise', category: 'health' },
            { name: '🧘 Meditation', category: 'health' },
            { name: '💧 Drink Water', category: 'health' },
            { name: '😴 Sleep Early', category: 'health' },
            { name: '📝 Journaling', category: 'personal' },
            { name: '👥 Social Time', category: 'personal' },
            { name: '📖 Learn New Skill', category: 'learning' }
        ];

        const popularList = document.getElementById('popularList');
        popularList.innerHTML = popularHabits.map(habit => `
            <div class="popular-item" onclick="habitApp.addPopularHabit('${habit.name}', '${habit.category}')">
                ${habit.name}
            </div>
        `).join('');
    }

    addPopularHabit(name, category) {
        const habit = {
            id: Date.now(),
            name: name.replace(/^[^A-Za-z0-9]*/, '').trim(), // Remove emoji
            frequency: 'daily',
            category,
            createdDate: new Date().toISOString(),
            completedDates: []
        };

        this.habits.push(habit);
        this.saveToStorage('habits', this.habits);
        this.closeModal('popularModal');
        this.showToast(`✓ "${habit.name}" added to your habits!`, 'success');
    }

    // Handlers
    handleDownloadApp() {
        const userAgent = navigator.userAgent;
        let appUrl = '';

        if (/android/i.test(userAgent)) {
            appUrl = 'https://play.google.com/store/apps'; // Update with actual app
        } else if (/iphone|ipad|ipod/i.test(userAgent)) {
            appUrl = 'https://apps.apple.com'; // Update with actual app
        } else {
            appUrl = 'https://your-app-download-page.com'; // Update with your URL
        }

        this.showToast('Opening app store...', 'warning');
        setTimeout(() => {
            window.open(appUrl, '_blank');
        }, 500);
    }

    handleSpotifyLink() {
        this.showToast('Spotify integration requires authentication setup', 'warning');
        // In production, implement OAuth flow here
    }

    // Utilities
    updateDateTime() {
        const now = new Date();
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const monthsOfYear = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        
        const dayName = daysOfWeek[now.getDay()];
        const date = now.getDate();
        const month = monthsOfYear[now.getMonth()];
        const year = now.getFullYear();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const ampm = now.getHours() >= 12 ? 'pm' : 'am';

        const greeting = hours < 12 ? 'Good Morning' : hours < 18 ? 'Good Afternoon' : 'Good Evening';
        
        const header = document.querySelector('aside header');
        header.innerHTML = `
            <h1>Happy ${dayName} 👋</h1>
            <p class="date">${date} ${month} ${year}, ${hours}:${minutes} ${ampm}</p>
        `;
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the app when DOM is ready
let habitApp;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        habitApp = new HabitTracker();
    });
} else {
    habitApp = new HabitTracker();
}

// Handle install prompt for PWA
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    let deferredPrompt = e;
    
    // You can store deferredPrompt and use it to trigger install later
    window.deferredInstallPrompt = deferredPrompt;
});
