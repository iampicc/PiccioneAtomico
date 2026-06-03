// Rollz Europe: Base Room Scene Component in PixiJS

import { HOTSPOTS } from '../hotspots.js?v=2';
import { soundManager } from '../soundManager.js';
import { stateManager } from '../stateManager.js';
import { Character } from './character.js';

export class RoomScene extends PIXI.Container {
    constructor(app, roomName, onTriggerAction, previousRoom = null) {
        super();
        this.app = app;
        this.roomName = roomName;
        this.onTriggerAction = onTriggerAction;
        this.previousRoom = previousRoom;
        
        this.hotspotsConfig = HOTSPOTS[roomName] || [];
        this.activeGlowGraphics = new Map();
        
        this.init();
    }

    init() {
        this.removeChildren();
        
        // 1. Render Background
        this.renderImageBackground();
        
        // 2. Spawn Character
        this.spawnCharacter();
        
        // 3. Render Hotspots Interactive Areas
        this.renderHotspots();
        
        // 4. Add ambient pulse animation loop
        this.pulseTime = 0;
        this.app.ticker.add(this.updatePulse, this);
    }

    renderImageBackground() {
        const texture = PIXI.Texture.from(`assets/images/${this.roomName}_bg.webp`);
        const bgSprite = new PIXI.Sprite(texture);
        
        // Set fixed game resolution size (1000x1000 coordinate system)
        bgSprite.width = 1000;
        bgSprite.height = 1000;
        bgSprite.alpha = 0.9; // Moody dark lighting
        
        this.addChild(bgSprite);
    }

    spawnCharacter() {
        this.character = new Character(this.app);
        
        // Determine spawn coordinates based on previousRoom
        const prev = this.previousRoom;
        const room = this.roomName;
        
        let sx = 500;
        let sy = 600;
        
        if (room === 'bedroom') {
            if (prev === 'home' || !prev) {
                // First spawn: sleeping on bed
                this.character.putToSleep(760, 380);
                this.addChild(this.character);
                return;
            } else {
                // Entered from corridor (door_exit is at 920, 250)
                sx = 880;
                sy = 450;
            }
        } else if (room === 'livingroom') {
            // Doorway is near left side
            sx = 150;
            sy = 450;
        } else if (room === 'kitchen') {
            // Doorway is near left side
            sx = 120;
            sy = 350;
        } else if (room === 'plantroom') {
            // Stairs exit is at right side
            sx = 850;
            sy = 550;
        } else if (room === 'bathroom') {
            // Door is near bottom
            sx = 500;
            sy = 780;
        } else if (room === 'corridor') {
            // Spawn in front of the door of the room we just exited
            if (prev === 'bedroom') {
                sx = 170; sy = 720;
            } else if (prev === 'livingroom') {
                sx = 335; sy = 640;
            } else if (prev === 'kitchen') {
                sx = 495; sy = 570;
            } else if (prev === 'plantroom') {
                sx = 645; sy = 500;
            } else if (prev === 'bathroom') {
                sx = 760; sy = 460;
            } else {
                sx = 335; sy = 640;
            }
        }
        
        this.character.x = sx;
        this.character.y = sy;
        this.addChild(this.character);
    }

    renderHotspots() {
        this.hotspotsConfig.forEach(config => {
            // Create interactive container representing the hotspot bounds
            const container = new PIXI.Container();
            container.x = config.x;
            container.y = config.y;
            container.width = config.width;
            container.height = config.height;
            
            // PixiJS requires a hitArea or child geometry to enable interaction
            const hitGeometry = new PIXI.Graphics();
            hitGeometry.beginFill(0xffffff, 0); // invisible fill
            hitGeometry.drawRect(0, 0, config.width, config.height);
            hitGeometry.endFill();
            container.addChild(hitGeometry);
            
            container.interactive = true;
            container.cursor = 'pointer';
            
            // Check if user has visited this hotspot previously
            const isVisited = stateManager.isHotspotVisited(config.id);
            
            // Hover Outline Layer
            const glowGraphics = new PIXI.Graphics();
            glowGraphics.alpha = 0; // Hidden by default
            this.activeGlowGraphics.set(config.id, glowGraphics);
            this.addChild(glowGraphics);
            
            // Hover In
            container.on('pointerover', () => {
                soundManager.playClick();
                glowGraphics.alpha = 1;
                this.drawNeonOutline(glowGraphics, config, true);
            });
            
            // Hover Out
            container.on('pointerout', () => {
                glowGraphics.alpha = 0;
            });
            
            // Click Interaction
            container.on('pointerdown', (e) => {
                e.stopPropagation();
                
                // Prevent action if character is already moving or busy
                if (this.character.isMoving || this.character.state === 'interacting' || this.character.state === 'getting_up') {
                    return;
                }
                
                // Play feedback scale bounce animation
                this.playClickBounceAnimation(container, config);
                
                // Command character to walk to walkX, walkY
                const walkDestX = typeof config.walkX === 'number' ? config.walkX : config.x + config.width / 2;
                const walkDestY = typeof config.walkY === 'number' ? config.walkY : config.y + config.height;
                
                this.character.walkTo(walkDestX, walkDestY, () => {
                    // Play short context animation
                    this.character.playInteractAnimation(config.type, 1000, () => {
                        // Trigger action handler
                        this.onTriggerAction(config);
                    });
                });
            });
            
            this.addChild(container);
            
            // Proactively show static glowing points or pulses for unvisited items to guide discovery!
            if (!isVisited && config.id !== 'door_exit' && !config.id.startsWith('door_')) {
                const hintPulse = new PIXI.Graphics();
                hintPulse.beginFill(0x00ff66, 0.4);
                hintPulse.drawCircle(config.x + config.width/2, config.y + config.height/2, 6);
                hintPulse.endFill();
                
                // Keep reference to animate the hint dot
                this.addChild(hintPulse);
                config.hintPulse = hintPulse;
            }
        });
    }

    drawNeonOutline(graphics, config, isHovered) {
        graphics.clear();
        
        // Neon green outlines, pulsing alpha
        const glowColor = 0x00ff66;
        const thickness = isHovered ? 4 : 2;
        const pulseFactor = 0.7 + Math.sin(this.pulseTime * 0.1) * 0.3;
        
        // Draw pixelated double border around bounds
        graphics.lineStyle(thickness, glowColor, pulseFactor);
        graphics.drawRect(config.x, config.y, config.width, config.height);
        
        // Subtle inner filled glow overlay
        graphics.beginFill(glowColor, 0.05 * pulseFactor);
        graphics.drawRect(config.x + 2, config.y + 2, config.width - 4, config.height - 4);
        graphics.endFill();
    }

    playClickBounceAnimation(container, config) {
        // Pixelart bounce effect
        let scale = 1;
        const bounceTicker = (delta) => {
            scale -= 0.05 * delta;
            container.scale.set(scale);
            container.x = config.x + (config.width * (1 - scale)) / 2;
            container.y = config.y + (config.height * (1 - scale)) / 2;
            
            if (scale <= 0.9) {
                this.app.ticker.remove(bounceTicker);
                // return to normal
                container.scale.set(1);
                container.x = config.x;
                container.y = config.y;
            }
        };
        this.app.ticker.add(bounceTicker);
    }

    updatePulse(tickerParam) {
        const dtParam = (typeof tickerParam === 'object' && tickerParam) ? tickerParam.deltaTime : tickerParam;
        const dt = typeof dtParam === 'number' ? dtParam : 1;
        this.pulseTime += dt;
        
        // Pulse glow graphics
        this.activeGlowGraphics.forEach((graphics, id) => {
            if (graphics.alpha > 0) {
                const config = this.hotspotsConfig.find(h => h.id === id);
                if (config) {
                    this.drawNeonOutline(graphics, config, true);
                }
            }
        });
        
        // Pulse unvisited hint dots
        this.hotspotsConfig.forEach(config => {
            if (config.hintPulse) {
                const scale = 1 + Math.sin(this.pulseTime * 0.15) * 0.4;
                config.hintPulse.scale.set(scale);
                config.hintPulse.pivot.set(config.x + config.width/2, config.y + config.height/2);
                config.hintPulse.position.set(config.x + config.width/2, config.y + config.height/2);
            }
        });
    }

    // Call when hotspot is discovered to remove hints
    removeHintDot(hotspotId) {
        const config = this.hotspotsConfig.find(h => h.id === hotspotId);
        if (config && config.hintPulse) {
            this.removeChild(config.hintPulse);
            config.hintPulse.destroy();
            config.hintPulse = null;
        }
    }

    // Call for police flashing sirens light reflections in the bathroom!
    triggerPoliceFlashingLights(active) {
        if (this.roomName !== 'bathroom') return;
        
        if (active) {
            if (!this.policeTicker) {
                if (!this.policeOverlay) {
                    this.policeOverlay = new PIXI.Graphics();
                    this.addChild(this.policeOverlay);
                }
                let frame = 0;
                this.policeTicker = (tickerParam) => {
                    const dt = (typeof tickerParam === 'object' && tickerParam) ? tickerParam.deltaTime : tickerParam;
                    const safeDt = typeof dt === 'number' ? dt : 1;
                    frame += safeDt;
                    const wave = Math.sin(frame * 0.1);
                    this.policeOverlay.clear();
                    if (wave > 0) {
                        this.policeOverlay.beginFill(0xef3333, 0.15);
                    } else {
                        this.policeOverlay.beginFill(0x3333ef, 0.15);
                    }
                    this.policeOverlay.drawRect(0, 0, 1000, 1000);
                    this.policeOverlay.endFill();
                };
                this.app.ticker.add(this.policeTicker);
            }
        } else {
            if (this.policeTicker) {
                this.app.ticker.remove(this.policeTicker);
                this.policeTicker = null;
            }
            if (this.policeOverlay) {
                this.removeChild(this.policeOverlay);
                this.policeOverlay.destroy();
                this.policeOverlay = null;
            }
        }
    }

    destroy() {
        this.app.ticker.remove(this.updatePulse, this);
        if (this.policeTicker) {
            this.app.ticker.remove(this.policeTicker);
        }
        if (this.character) {
            this.character.destroy();
        }
        super.destroy();
    }
}
