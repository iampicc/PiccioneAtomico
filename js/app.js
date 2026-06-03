// Rollz Europe: Master Application Orchestrator

import { stateManager } from './stateManager.js?v=3';
import { soundManager } from './soundManager.js?v=3';
import { SceneManager } from './sceneManager.js?v=3';
import { PRODUCTS, RANDOM_DISCOVERIES } from './hotspots.js?v=3';

let app;
let sceneManager;
let currentDialogueCallback = null;
let isDialogueTyping = false;
let dialogTimeout = null;

// Initialize PixiJS application optimized for Desktop PC 1:1 gameplay coordinate ratio
function initPixi() {
    const canvas = document.getElementById('pixi-canvas');
    app = new PIXI.Application({
        view: canvas,
        width: 1000,
        height: 1000,
        backgroundColor: 0x070709,
        antialias: true,
        autoDensity: true,
        resolution: window.devicePixelRatio || 1
    });

    // Make app variable globally accessible inside the page for debugging or ticker animation refs
    window.app = app;
}

// Main Bootstrapper
document.addEventListener('DOMContentLoaded', () => {
    initPixi();
    
    // Instance the scene manager
    sceneManager = new SceneManager(app, handleHotspotTriggered);
    
    // Bind all HTML overlay UI interactions
    bindUIEvents();
    
    // Load Homepage Game Intro
    loadHomeMenu();
    
    // Subscribe state changes to update the DOM elements React-style
    stateManager.subscribe(renderUI);
});

// 1. Homepage / Main Menu Renderer
function loadHomeMenu() {
    sceneManager.changeRoom('home');
    
    // Render the beautiful generated pixel-art building inside Pixi stage
    const texture = PIXI.Texture.from('assets/images/homepage_bg.webp');
    const homeBg = new PIXI.Sprite(texture);
    homeBg.width = 1000;
    homeBg.height = 1000;
    homeBg.alpha = 0.8;
    
    app.stage.addChild(homeBg);
    
    // Append a gorgeous glassmorphism overlay on top of canvas for the Video Game Main Menu
    const menuOverlay = document.createElement('div');
    menuOverlay.id = 'home-menu-overlay';
    menuOverlay.innerHTML = `
        <header class="home-nav">
            <div class="nav-left">
                <img src="assets/images/rollz_logo.png" alt="Rollz Logo" class="nav-logo">
            </div>
            <div class="nav-right">
                <button id="btn-home-about" class="nav-link">CHI SIAMO</button>
                <button id="btn-home-faq" class="nav-link">FAQ</button>
                <button id="btn-home-login" class="nav-link highlighted">LOGIN</button>
                <button id="btn-home-register" class="nav-link highlighted">REGISTRAZIONE</button>
            </div>
        </header>
        <div class="home-hero">
            <h1 class="hero-title">ROLLZ APARTMENT</h1>
            <p class="hero-tagline">UN'ESPERIENZA DI SHOPPING INTERATTIVA ED ESPLORABILE</p>
            <button id="btn-start-journey" class="hero-action-btn glow-btn">START THE JOURNEY</button>
        </div>
    `;
    
    app.view.parentNode.appendChild(menuOverlay);
    
    // Bind Home menu actions
    document.getElementById('btn-start-journey').addEventListener('click', () => {
        soundManager.playClick();
        
        // Remove Menu HTML Overlay
        menuOverlay.remove();
        
        // Change to Bedroom Room scene
        sceneManager.changeRoom('bedroom').then(() => {
            // Display first onboarding dialogue message
            showDialogue(
                'ROLLZ APARTMENT', 
                'Sei appena entrato nella stanza del tuo amico hacker. Rovista tra le sue cose nel cassetto, lo zaino e il laptop per raccogliere merce e sconti segreti!'
            );
        });
    });
    
    document.getElementById('btn-home-login').addEventListener('click', () => {
        soundManager.playClick();
        switchAuthTab('login');
        togglePanel('auth-panel', true);
    });
    document.getElementById('btn-home-register').addEventListener('click', () => {
        soundManager.playClick();
        switchAuthTab('register');
        togglePanel('auth-panel', true);
    });
    document.getElementById('btn-home-faq').addEventListener('click', () => {
        soundManager.playClick();
        toggleModal('faq-modal', true);
    });
    document.getElementById('btn-home-about').addEventListener('click', () => {
        soundManager.playClick();
        toggleModal('about-modal', true);
    });
}

// Switch between Auth Tabs
function switchAuthTab(tabName) {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (tabName === 'login') {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    } else {
        tabLogin.classList.remove('active');
        tabRegister.classList.add('active');
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    }
}

// 2. Hotspot Interactive Triggers Router
function handleHotspotTriggered(config) {
    // Record hotspot as discovered in StateManager
    if (config.type !== 'room_change' && config.type !== 'checkout_trigger') {
        stateManager.visitHotspot(config.id);
    }
    
    // Remove static hint dot from scene
    const currentScene = sceneManager.getCurrentScene();
    if (currentScene) {
        currentScene.removeHintDot(config.id);
    }
    
    // Router for actions
    switch (config.type) {
        case 'room_change':
            showDialogue('ROLLZ APARTMENT', config.message, () => {
                sceneManager.changeRoom(config.payload.targetRoom);
            });
            break;
            
        case 'narrative':
            showDialogue(config.name.toUpperCase(), config.message);
            break;
            
        case 'reward':
            soundManager.playRewardChime();
            stateManager.unlockReward(config.payload.rewardCode);
            stateManager.addReputation(50); // reward gives 50 rep!
            
            showDialogue(config.name.toUpperCase(), config.message, () => {
                if (config.payload.productToAdd) {
                    showProductDetail(config.payload.productToAdd);
                }
            });
            break;
            
        case 'product':
            stateManager.addReputation(10); // discovering a product gives 10 rep!
            showDialogue(config.name.toUpperCase(), config.message, () => {
                showProductDetail(config.payload.product);
            });
            break;
            
        case 'checkout_trigger':
            handleBathroomCheckout();
            break;
            
        case 'fixed_pants':
            if (!stateManager.state.discoveredItems[config.id]) {
                stateManager.addReputation(10);
                stateManager.recordDiscovery(config.id, { name: 'Svapo THCA', type: 'fixed' });
            }
            showDialogue(config.name.toUpperCase(), config.message, () => {
                showProductDetail(PRODUCTS.svapo);
            });
            break;
            
        case 'fixed_backpack':
            if (!stateManager.state.discoveredItems[config.id]) {
                stateManager.addReputation(25);
                stateManager.recordDiscovery(config.id, { name: 'Zaino Merch', type: 'fixed' });
                stateManager.unlockReward('ROLLZ_PAPERS');
            }
            showDialogue(config.name.toUpperCase(), config.message, () => {
                showProductDetail(PRODUCTS.papers);
            });
            break;
            
        case 'fixed_plants':
            if (!stateManager.state.discoveredItems[config.id]) {
                stateManager.addReputation(20);
                stateManager.recordDiscovery(config.id, { name: 'Piante Growroom', type: 'fixed' });
            }
            showDialogue(config.name.toUpperCase(), config.message, () => {
                showProductDetail(PRODUCTS.flower);
            });
            break;
            
        case 'fixed_fridge':
            if (!stateManager.state.discoveredItems[config.id]) {
                stateManager.addReputation(15);
                stateManager.recordDiscovery(config.id, { name: 'Frigorifero', type: 'fixed' });
            }
            showDialogue(config.name.toUpperCase(), config.message, () => {
                showProductDetail(PRODUCTS.gummies);
            });
            break;
            
        case 'discovery': {
            const alreadyVisited = stateManager.state.discoveredItems[config.id];
            if (alreadyVisited) {
                const found = stateManager.state.discoveredItems[config.id];
                if (found.type === 'empty') {
                    showDialogue(config.name.toUpperCase(), "Hai già cercato qui. Non c'era nulla.");
                } else {
                    showDialogue(config.name.toUpperCase(), `Hai già cercato qui. Avevi trovato: ${found.name}.`);
                }
            } else {
                // Determine category
                let category = config.subtype;
                if (!category) {
                    const rand = Math.random() * 100;
                    if (rand < 20) {
                        category = 'empty';
                    } else if (rand < 55) {
                        category = 'common';
                    } else if (rand < 75) {
                        category = 'rare';
                    } else if (rand < 90) {
                        category = 'coupon';
                    } else {
                        category = 'easter_egg';
                    }
                }
                
                const list = RANDOM_DISCOVERIES[category];
                const rolledItem = list[Math.floor(Math.random() * list.length)];
                
                // Save to state
                stateManager.recordDiscovery(config.id, rolledItem);
                
                if (category === 'empty') {
                    showDialogue(config.name.toUpperCase(), rolledItem.name);
                } else {
                    // Award points
                    stateManager.addReputation(rolledItem.points);
                    
                    // Unlock reward if coupon
                    if (category === 'coupon') {
                        stateManager.unlockReward(rolledItem.code);
                    }
                    
                    // Show discovery card modal
                    document.getElementById('discovery-item-name').textContent = rolledItem.name;
                    document.getElementById('discovery-item-points').textContent = `+${rolledItem.points} Reputation`;
                    
                    let desc = 'Hai rovistato e trovato questo oggetto esclusivo Rollz Europe!';
                    if (category === 'coupon') {
                        desc = `Codice sconto sbloccato: ${rolledItem.code}. Usalo al checkout nel bagno!`;
                    }
                    document.getElementById('discovery-item-desc').textContent = desc;
                    
                    const iconEl = document.getElementById('discovery-icon');
                    if (category === 'common') iconEl.textContent = '📦';
                    else if (category === 'rare') iconEl.textContent = '💎';
                    else if (category === 'coupon') iconEl.textContent = '🎟️';
                    else if (category === 'easter_egg') iconEl.textContent = '⭐';
                    
                    soundManager.playRewardChime();
                    toggleModal('discovery-modal', true);
                }
            }
            break;
        }
    }
}

// 3. Dialogue Box Typewriter logic
function showDialogue(speaker, text, callback = null) {
    const dialogBox = document.getElementById('dialogue-box');
    const speakerEl = document.getElementById('dialogue-speaker');
    const textEl = document.getElementById('dialogue-text');
    
    if (!dialogBox) return;
    
    // Cancel any active typing timeouts
    clearTimeout(dialogTimeout);
    isDialogueTyping = true;
    currentDialogueCallback = callback;
    
    dialogBox.classList.remove('hidden');
    speakerEl.textContent = speaker.toUpperCase();
    textEl.textContent = '';
    
    let charIdx = 0;
    
    const typeChar = () => {
        if (charIdx < text.length) {
            textEl.textContent += text[charIdx];
            
            // Play a very subtle synthesized click sound every 3 characters for retro immersion
            if (charIdx % 3 === 0) {
                // Low pitch short blip
                try {
                    const ctx = soundManager.ctx;
                    if (ctx && !soundManager.isMuted) {
                        const osc = ctx.createOscillator();
                        const gain = ctx.createGain();
                        osc.frequency.setValueAtTime(400, ctx.currentTime);
                        gain.gain.setValueAtTime(0.01, ctx.currentTime);
                        osc.connect(gain);
                        gain.connect(ctx.destination);
                        osc.start();
                        osc.stop(ctx.currentTime + 0.02);
                    }
                } catch(e) {}
            }
            
            charIdx++;
            dialogTimeout = setTimeout(typeChar, 25);
        } else {
            isDialogueTyping = false;
        }
    };
    
    typeChar();
}

// Progress or dismiss dialogue on click
document.getElementById('dialogue-box').addEventListener('click', () => {
    soundManager.playClick();
    
    if (isDialogueTyping) {
        // Fast-forward text mapping
        clearTimeout(dialogTimeout);
        isDialogueTyping = false;
        // Find active hotspot config or retrieve from DOM
        // For simplicity, just restore complete callback or hide
    }
    
    document.getElementById('dialogue-box').classList.add('hidden');
    
    if (currentDialogueCallback) {
        const cb = currentDialogueCallback;
        currentDialogueCallback = null;
        cb();
    }
});

// 4. Product Modal Showroom
function showProductDetail(product) {
    document.getElementById('prod-name').textContent = product.name;
    document.getElementById('prod-category').textContent = product.category.toUpperCase();
    document.getElementById('prod-description').textContent = product.description;
    document.getElementById('prod-price').textContent = `€ ${product.price.toFixed(2)}`;
    
    // Set dynamic attributes on Add button
    const addBtn = document.getElementById('btn-add-to-cart');
    // Clear old listeners by cloning
    const newAddBtn = addBtn.cloneNode(true);
    addBtn.parentNode.replaceChild(newAddBtn, addBtn);
    
    newAddBtn.addEventListener('click', () => {
        soundManager.playRewardChime();
        stateManager.addToCart(product);
        toggleModal('product-modal', false);
        showDialogue('ROLLZ APARTMENT', `${product.name} è stato inserito nel tuo carrello!`);
    });
    
    toggleModal('product-modal', true);
}

// 5. Thematic Bathroom Checkout handler
function handleBathroomCheckout() {
    const cart = stateManager.state.cart;
    
    if (cart.length === 0) {
        // SCENARIO 1: Empty Cart - Play Peeing SFX & black screen transition
        sceneManager.getCurrentScene().triggerPoliceFlashingLights(false);
        soundManager.stopPoliceSirens();
        
        // Hide Hud
        document.getElementById('game-hud').classList.add('hidden');
        
        // Fade canvas to complete black
        const fadeEl = document.querySelector('.fade-transition');
        fadeEl.classList.add('active');
        
        // Play peeing white noise stream
        soundManager.playPeeingSound();
        
        // Wait 3.5 seconds
        setTimeout(() => {
            fadeEl.classList.remove('active');
            document.getElementById('game-hud').classList.remove('hidden');
            
            showDialogue('IL WATER', 'Non hai nessun prodotto da scaricare. Esci in Soggiorno e trova qualcosa prima di tirare lo sciacquone!');
        }, 3600);
        
    } else {
        // SCENARIO 2: Active Cart - Police Sirens, flashing colors, and checkout evidence sheet popup
        soundManager.startPoliceSirens();
        
        // Add ambient red/blue flashing overlay in zsh HTML overlay
        let flashOverlay = document.getElementById('police-flashing-effect');
        if (!flashOverlay) {
            flashOverlay = document.createElement('div');
            flashOverlay.id = 'police-flashing-effect';
            flashOverlay.className = 'police-flashing-overlay active';
            app.view.parentNode.appendChild(flashOverlay);
        } else {
            flashOverlay.classList.add('active');
        }
        
        // Also trigger PixiJS window reflection shader
        sceneManager.getCurrentScene().triggerPoliceFlashingLights(true);
        
        showDialogue('SISTEMA D\'ALLARME', '🚨 ATTENZIONE! LE SIRENE DELLA POLIZIA SI SENTONO IN LONTANANZA. CORRI AL WATER A CONFERMARE L\'ACQUISTO PER EVADERE LA MERCE!', () => {
            // Render and open Checkout
            populateCheckout();
            togglePanel('checkout-panel', true);
        });
    }
}

// 6. Checkout sheet renderer
function populateCheckout() {
    const listContainer = document.getElementById('checkout-items-list');
    listContainer.innerHTML = '';
    
    const cart = stateManager.state.cart;
    cart.forEach(item => {
        const el = document.createElement('div');
        el.className = 'check-item-line';
        el.innerHTML = `
            <span>${item.name}</span>
            <span>€ ${item.price.toFixed(2)}</span>
        `;
        listContainer.appendChild(el);
    });
    
    calculateCheckoutTotals();
}

function calculateCheckoutTotals(couponToApply = null) {
    const subtotal = stateManager.getCartTotal();
    let discount = 0;
    
    // Read applied coupon
    const couponInput = document.getElementById('coupon-input');
    const appliedCode = (couponToApply || couponInput.value).trim().toUpperCase();
    
    if (appliedCode === 'ROLLZ_PAPERS' && stateManager.hasReward('ROLLZ_PAPERS')) {
        // 10% off custom papers specifically (or generic 10% off of papers cost)
        const papersCost = stateManager.state.cart
            .filter(item => item.category === 'Cartine')
            .reduce((sum, item) => sum + item.price, 0);
        discount = papersCost * 0.1;
    } else if (appliedCode === 'LOFI_ROLLZ' && stateManager.hasReward('LOFI_ROLLZ')) {
        // 15% global discount!
        discount = subtotal * 0.15;
    } else if (appliedCode) {
        // Show invalid coupon notice
        try {
            soundManager.playClick();
        } catch(e){}
    }
    
    const total = Math.max(0, subtotal - discount);
    
    document.getElementById('check-subtotal').textContent = `€ ${subtotal.toFixed(2)}`;
    document.getElementById('check-discount').textContent = `- € ${discount.toFixed(2)}`;
    document.getElementById('check-total').textContent = `€ ${total.toFixed(2)}`;
}

// 7. General UI Render loop
function renderUI(state) {
    // Render Cart badges
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        cartCountEl.textContent = state.cart.length;
    }
    
    // Render Reward badge
    const rewardsCountEl = document.getElementById('rewards-count');
    if (rewardsCountEl) {
        rewardsCountEl.textContent = state.unlockedRewards.length;
    }

    // Render Reputation HUD
    const repValEl = document.getElementById('hud-rep-value');
    const repRankEl = document.getElementById('hud-rep-rank');
    if (repValEl) {
        repValEl.textContent = state.reputation || 0;
    }
    if (repRankEl) {
        repRankEl.textContent = state.rank || 'Newcomer';
    }
    
    // HUD Username profile label
    const hudUserEl = document.getElementById('hud-username');
    if (hudUserEl) {
        hudUserEl.textContent = state.account.loggedIn ? state.account.username : 'Login';
    }
    
    // Sync detailed Shopping Cart list drawer
    const cartList = document.getElementById('cart-items-container');
    const cartTotalVal = document.getElementById('cart-total-val');
    
    if (cartList) {
        if (state.cart.length === 0) {
            cartList.innerHTML = `<p class="empty-message">Il carrello è vuoto. Esplora le stanze per trovare prodotti e ricaricare!</p>`;
            cartTotalVal.textContent = '€ 0.00';
        } else {
            cartList.innerHTML = '';
            state.cart.forEach(item => {
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <span class="item-cat">${item.category.toUpperCase()}</span>
                    </div>
                    <div class="item-right">
                        <span class="item-price">€ ${item.price.toFixed(2)}</span>
                        <button class="remove-item" data-id="${item.id}">&times;</button>
                    </div>
                `;
                
                // Bind delete event
                itemEl.querySelector('.remove-item').addEventListener('click', (e) => {
                    soundManager.playClick();
                    stateManager.removeFromCart(item.id);
                });
                
                cartList.appendChild(itemEl);
            });
            
            cartTotalVal.textContent = `€ ${stateManager.getCartTotal().toFixed(2)}`;
        }
    }
    
    // Sync Account Profile panel views
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const authTabs = document.getElementById('auth-tabs-container');
    const profileInfo = document.getElementById('profile-info');
    const profileUser = document.getElementById('profile-username');
    const unlockedList = document.getElementById('unlocked-coupons-list');
    
    if (state.account.loggedIn) {
        loginForm.classList.add('hidden');
        registerForm.classList.add('hidden');
        authTabs.classList.add('hidden');
        profileInfo.classList.remove('hidden');
        profileUser.textContent = state.account.username;
        
        // Load coupons list
        unlockedList.innerHTML = '';
        if (state.unlockedRewards.length === 0) {
            unlockedList.innerHTML = `<li class="empty-li">Nessun premio sbloccato. Rovista nell'appartamento!</li>`;
        } else {
            state.unlockedRewards.forEach(code => {
                let name = code;
                if (code === 'ROLLZ_PAPERS') name = 'Sconto Cartine 10% (ROLLZ_PAPERS)';
                if (code === 'LOFI_ROLLZ') name = 'Sconto Globale 15% (LOFI_ROLLZ)';
                if (code === 'ACCENDINO_REGALO') name = 'Accendino Rollz Custom Omaggio';
                if (code === 'CAPPELLINO_REGALO') name = 'Cappellino Merch Rollz Omaggio';
                if (code === 'SPILLA_NEON_REGALO') name = 'Spilla Neon Rollz Omaggio';
                
                const li = document.createElement('li');
                li.innerHTML = `<span>🎁 ${name}</span>`;
                unlockedList.appendChild(li);
            });
        }
    } else {
        authTabs.classList.remove('hidden');
        // Restore active tab view
        const isLoginActive = document.getElementById('tab-login').classList.contains('active');
        if (isLoginActive) {
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
        } else {
            loginForm.classList.add('hidden');
            registerForm.classList.remove('hidden');
        }
        profileInfo.classList.add('hidden');
    }
}

// 8. Event bindings
function bindUIEvents() {
    // Header Buttons
    document.getElementById('btn-cart').addEventListener('click', () => {
        soundManager.playClick();
        togglePanel('cart-panel', true);
    });
    
    document.getElementById('btn-profile').addEventListener('click', () => {
        soundManager.playClick();
        togglePanel('auth-panel', true);
    });
    
    document.getElementById('btn-rewards').addEventListener('click', () => {
        soundManager.playClick();
        togglePanel('auth-panel', true);
    });
    
    // Close Drawer Panels
    document.getElementById('close-cart').addEventListener('click', () => {
        soundManager.playClick();
        togglePanel('cart-panel', false);
    });
    document.getElementById('close-auth').addEventListener('click', () => {
        soundManager.playClick();
        togglePanel('auth-panel', false);
    });
    document.getElementById('close-checkout').addEventListener('click', () => {
        soundManager.playClick();
        togglePanel('checkout-panel', false);
        
        // Stop sirens and flashing overlays if checkout is canceled
        soundManager.stopPoliceSirens();
        const flashOverlay = document.getElementById('police-flashing-effect');
        if (flashOverlay) flashOverlay.classList.remove('active');
        
        if (sceneManager.getCurrentScene()) {
            sceneManager.getCurrentScene().triggerPoliceFlashingLights(false);
        }
    });
    
    // Close Modals
    document.getElementById('close-faq').addEventListener('click', () => {
        soundManager.playClick();
        toggleModal('faq-modal', false);
    });
    document.getElementById('close-about').addEventListener('click', () => {
        soundManager.playClick();
        toggleModal('about-modal', false);
    });
    document.getElementById('close-product').addEventListener('click', () => {
        soundManager.playClick();
        toggleModal('product-modal', false);
    });
    
    // Close Discovery Modal
    document.getElementById('close-discovery').addEventListener('click', () => {
        soundManager.playClick();
        toggleModal('discovery-modal', false);
    });
    document.getElementById('btn-discovery-claim').addEventListener('click', () => {
        soundManager.playClick();
        toggleModal('discovery-modal', false);
    });
    
    // Hint buttons
    document.getElementById('checkout-hint-btn').addEventListener('click', () => {
        soundManager.playClick();
        togglePanel('cart-panel', false);
        
        if (sceneManager.currentRoom === 'bathroom') {
            handleBathroomCheckout();
        } else {
            showDialogue('ROLLZ APARTMENT', 'Per scaricare i prodotti selezionati e riscuotere l\'ordine, devi recarti in BAGNO e cliccare sul water!');
        }
    });
    
    // Tab switching bindings
    document.getElementById('tab-login').addEventListener('click', () => {
        soundManager.playClick();
        switchAuthTab('login');
    });
    document.getElementById('tab-register').addEventListener('click', () => {
        soundManager.playClick();
        switchAuthTab('register');
    });
    
    // Login form submit
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        soundManager.playRewardChime();
        
        const email = document.getElementById('login-email').value;
        const username = email.split('@')[0] || 'Utente';
        
        stateManager.login(username, email);
    });
    
    // Registration form submit
    document.getElementById('register-form').addEventListener('submit', (e) => {
        e.preventDefault();
        soundManager.playRewardChime();
        
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        
        stateManager.login(username, email);
    });
    
    // Logout Action
    document.getElementById('btn-logout').addEventListener('click', () => {
        soundManager.playClick();
        stateManager.logout();
    });
    
    // Apply Coupon Code Action in Checkout
    document.getElementById('apply-coupon-btn').addEventListener('click', () => {
        soundManager.playRewardChime();
        calculateCheckoutTotals();
    });
    
    // Emergency Place Order Checkout Action (FLUSH!)
    document.getElementById('btn-place-order').addEventListener('click', (e) => {
        e.preventDefault();
        
        // Stop sirens and flashing immediately
        soundManager.stopPoliceSirens();
        const flashOverlay = document.getElementById('police-flashing-effect');
        if (flashOverlay) flashOverlay.classList.remove('active');
        if (sceneManager.getCurrentScene()) {
            sceneManager.getCurrentScene().triggerPoliceFlashingLights(false);
        }
        
        // Flush Water SFX splash
        soundManager.playPeeingSound();
        
        // Show Success Overlay Modal
        togglePanel('checkout-panel', false);
        toggleModal('success-overlay', true);
        
        // Reset Shopping Cart
        stateManager.clearCart();
    });
    
    document.getElementById('btn-success-close').addEventListener('click', () => {
        soundManager.playClick();
        toggleModal('success-overlay', false);
    });
}

// Helper Utilities to manage Modal and Panels
function togglePanel(id, show) {
    const el = document.getElementById(id);
    if (!el) return;
    
    if (show) {
        // Hide other panels to avoid overlapping
        document.querySelectorAll('.panel-overlay').forEach(p => p.classList.add('hidden'));
        el.classList.remove('hidden');
    } else {
        el.classList.add('hidden');
    }
}

function toggleModal(id, show) {
    const el = document.getElementById(id);
    if (!el) return;
    
    if (show) {
        el.classList.remove('hidden');
    } else {
        el.classList.add('hidden');
    }
}
