// Rollz Europe: PixiJS Scene Manager & Room Router

import { RoomScene } from './rooms/roomScene.js?v=3';
import { soundManager } from './soundManager.js?v=3';

export class SceneManager {
    constructor(app, onTriggerHotspot) {
        this.app = app;
        this.onTriggerHotspot = onTriggerHotspot;
        this.currentRoom = null;
        this.currentScene = null;
        
        // Setup fade element in DOM dynamically
        this.setupFadeOverlay();
    }

    setupFadeOverlay() {
        this.fadeEl = document.createElement('div');
        this.fadeEl.className = 'fade-transition';
        this.app.view.parentNode.appendChild(this.fadeEl);
    }

    async changeRoom(roomName) {
        if (this.currentRoom === roomName) return;
        
        // Store previous room name for character spawn coordinates
        const previousRoom = this.currentRoom;
        
        // 1. Play sweep sound and trigger black fade out
        soundManager.playTransitionSweep();
        this.fadeEl.classList.add('active');
        
        // Wait for black fade out animation to finish (600ms)
        await new Promise(resolve => setTimeout(resolve, 600));
        
        // 2. Remove old scene from stage
        if (this.currentScene) {
            this.app.stage.removeChild(this.currentScene);
            this.currentScene.destroy();
            this.currentScene = null;
        }
        
        this.currentRoom = roomName;
        
        // 3. Update HUD room name display in HTML
        const roomDisplay = document.getElementById('hud-room-display');
        const hudEl = document.getElementById('game-hud');
        
        if (roomName === 'home') {
            hudEl.classList.add('hidden');
        } else {
            hudEl.classList.remove('hidden');
            if (roomDisplay) {
                // Typewriter effect for room name
                roomDisplay.textContent = '';
                const name = roomName.toUpperCase().replace('ROOM', ' ROOM');
                let idx = 0;
                const type = () => {
                    if (idx < name.length) {
                        roomDisplay.textContent += name[idx];
                        idx++;
                        setTimeout(type, 80);
                    }
                };
                type();
            }
        }
        
        // 4. Create and load the new Room container
        if (roomName !== 'home') {
            this.currentScene = new RoomScene(this.app, roomName, this.onTriggerHotspot, previousRoom);
            this.app.stage.addChild(this.currentScene);
        }
        
        // Wait a small frame for PixiJS to render the first graphics frame
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // 5. Fade back in
        this.fadeEl.classList.remove('active');
    }

    // Direct access to the current scene for specialized triggers (like bathroom police lights)
    getCurrentScene() {
        return this.currentScene;
    }
}
