// Rollz Europe: State Management Module

const STATE_KEY = 'rollz_europe_apartment_state_v1';

const DEFAULT_STATE = {
    account: {
        loggedIn: false,
        username: '',
        email: ''
    },
    cart: [],
    visitedHotspots: [],
    unlockedRewards: [],
    hasSeenIntro: false,
    reputation: 0,
    rank: 'Newcomer',
    discoveredItems: {}
};

class StateManager {
    constructor() {
        this.state = this.loadState();
        this.listeners = [];
    }

    loadState() {
        try {
            const data = localStorage.getItem(STATE_KEY);
            if (data) {
                const parsed = JSON.parse(data);
                return {
                    ...DEFAULT_STATE,
                    ...parsed,
                    account: {
                        ...DEFAULT_STATE.account,
                        ...(parsed.account || {})
                    },
                    discoveredItems: parsed.discoveredItems || {}
                };
            }
        } catch (e) {
            console.error('Failed to load state from localStorage', e);
        }
        return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }

    saveState() {
        try {
            localStorage.setItem(STATE_KEY, JSON.stringify(this.state));
            this.triggerUpdate();
        } catch (e) {
            console.error('Failed to save state to localStorage', e);
        }
    }

    resetState() {
        this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
        this.saveState();
    }

    // Listener framework for keeping HTML UI and PixiJS in sync
    subscribe(callback) {
        this.listeners.push(callback);
        // Call immediately with current state
        callback(this.state);
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    }

    triggerUpdate() {
        this.listeners.forEach(callback => callback(this.state));
    }

    // Account Actions
    login(username, email) {
        this.state.account = {
            loggedIn: true,
            username: username.trim(),
            email: email.trim()
        };
        this.saveState();
    }

    logout() {
        this.state.account = {
            loggedIn: false,
            username: '',
            email: ''
        };
        this.saveState();
    }

    // Cart Actions
    addToCart(product) {
        // Check if product is already in cart to avoid duplicates
        const exists = this.state.cart.some(item => item.id === product.id);
        if (!exists) {
            this.state.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                category: product.category
            });
            this.saveState();
            return true;
        }
        return false;
    }

    removeFromCart(productId) {
        this.state.cart = this.state.cart.filter(item => item.id !== productId);
        this.saveState();
    }

    clearCart() {
        this.state.cart = [];
        this.saveState();
    }

    getCartTotal() {
        return this.state.cart.reduce((sum, item) => sum + item.price, 0);
    }

    // Hotspot Discovery
    visitHotspot(hotspotId) {
        if (!this.state.visitedHotspots.includes(hotspotId)) {
            this.state.visitedHotspots.push(hotspotId);
            this.saveState();
            return true;
        }
        return false;
    }

    isHotspotVisited(hotspotId) {
        return this.state.visitedHotspots.includes(hotspotId);
    }

    // Rewards & Coupons
    unlockReward(couponCode) {
        if (!this.state.unlockedRewards.includes(couponCode)) {
            this.state.unlockedRewards.push(couponCode);
            this.saveState();
            return true;
        }
        return false;
    }

    hasReward(couponCode) {
        return this.state.unlockedRewards.includes(couponCode);
    }

    addReputation(points) {
        if (typeof this.state.reputation !== 'number') {
            this.state.reputation = 0;
        }
        this.state.reputation += points;
        
        // Calculate Rank
        let newRank = 'Newcomer';
        const rep = this.state.reputation;
        if (rep > 1500) {
            newRank = 'Rollz Legend';
        } else if (rep >= 701) {
            newRank = 'Collector';
        } else if (rep >= 301) {
            newRank = 'Hunter';
        } else if (rep >= 101) {
            newRank = 'Explorer';
        }
        
        this.state.rank = newRank;
        this.saveState();
    }

    recordDiscovery(hotspotId, item) {
        if (!this.state.discoveredItems) {
            this.state.discoveredItems = {};
        }
        this.state.discoveredItems[hotspotId] = item;
        this.saveState();
    }
}

export const stateManager = new StateManager();
