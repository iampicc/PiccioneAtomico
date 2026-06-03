// Rollz Europe: Base Room Scene Component in PixiJS

import { HOTSPOTS } from '../hotspots.js?v=3';
import { soundManager } from '../soundManager.js?v=3';
import { stateManager } from '../stateManager.js?v=3';
import { Character } from './character.js?v=3';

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
        
        bgSprite.alpha = 0.9; // Moody dark lighting
        
        if (texture.baseTexture.valid) {
            bgSprite.width = 1000;
            bgSprite.height = 1000;
        } else {
            texture.once('update', () => {
                bgSprite.width = 1000;
                bgSprite.height = 1000;
            });
        }
        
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
            const isVisited = stateManager.isHotspotVisited(config.id);
            const isDoor = config.type === 'room_change' || config.id.startsWith('door_') || config.id === 'door_exit';
            
            if (!isDoor) {
                // Render as interactive Sprite button (cropped object)
                const texturePath = `assets/images/hotspots/${this.roomName}/${config.id}.webp`;
                const sprite = PIXI.Sprite.from(texturePath);
                
                // Position at center of hotspot bounds
                sprite.x = config.x + config.width / 2;
                sprite.y = config.y + config.height / 2;
                sprite.anchor.set(0.5);
                sprite.interactive = true;
                sprite.cursor = 'pointer';
                
                // Force size to match configuration bounds safely once texture is loaded
                sprite.baseScaleX = 1;
                sprite.baseScaleY = 1;
                sprite.targetScaleFactor = 1.0;
                
                const setSpriteSize = () => {
                    sprite.width = config.width;
                    sprite.height = config.height;
                    sprite.baseScaleX = sprite.scale.x;
                    sprite.baseScaleY = sprite.scale.y;
                };
                
                if (sprite.texture.baseTexture.valid) {
                    setSpriteSize();
                } else {
                    sprite.texture.once('update', setSpriteSize);
                }
                
                // Add local hover outline graphics as child
                const glowGraphics = new PIXI.Graphics();
                glowGraphics.alpha = 0;
                sprite.addChild(glowGraphics);
                
                config.sprite = sprite;
                config.glowGraphics = glowGraphics;
                
                // Hover over
                sprite.on('pointerover', () => {
                    soundManager.playClick();
                    sprite.targetScaleFactor = 1.05;
                    glowGraphics.alpha = 1;
                    this.drawNeonOutlineLocal(glowGraphics, config.width, config.height, true);
                });
                
                // Hover out
                sprite.on('pointerout', () => {
                    sprite.targetScaleFactor = 1.0;
                    glowGraphics.alpha = 0;
                });
                
                // Click
                sprite.on('pointerdown', (e) => {
                    e.stopPropagation();
                    
                    if (this.character.isMoving || this.character.state === 'interacting' || this.character.state === 'getting_up') {
                        return;
                    }
                    
                    // Squeeze down for instant feedback, lerp will bounce it back up
                    sprite.scale.set(sprite.baseScaleX * 0.85, sprite.baseScaleY * 0.85);
                    
                    const walkDestX = typeof config.walkX === 'number' ? config.walkX : config.x + config.width / 2;
                    const walkDestY = typeof config.walkY === 'number' ? config.walkY : config.y + config.height;
                    
                    this.character.walkTo(walkDestX, walkDestY, () => {
                        this.character.playInteractAnimation(config.type, 1000, () => {
                            this.onTriggerAction(config);
                        });
                    });
                });
                
                this.addChild(sprite);
                
            } else {
                // Render as invisible interactive container (Door/Exit transition)
                const container = new PIXI.Container();
                container.x = config.x;
                container.y = config.y;
                container.width = config.width;
                container.height = config.height;
                
                const hitGeometry = new PIXI.Graphics();
                hitGeometry.beginFill(0xffffff, 0);
                hitGeometry.drawRect(0, 0, config.width, config.height);
                hitGeometry.endFill();
                container.addChild(hitGeometry);
                
                container.interactive = true;
                container.cursor = 'pointer';
                
                const glowGraphics = new PIXI.Graphics();
                glowGraphics.alpha = 0;
                this.activeGlowGraphics.set(config.id, glowGraphics);
                this.addChild(glowGraphics);
                
                container.on('pointerover', () => {
                    soundManager.playClick();
                    glowGraphics.alpha = 1;
                    this.drawNeonOutline(glowGraphics, config, true);
                });
                
                container.on('pointerout', () => {
                    glowGraphics.alpha = 0;
                });
                
                container.on('pointerdown', (e) => {
                    e.stopPropagation();
                    
                    if (this.character.isMoving || this.character.state === 'interacting' || this.character.state === 'getting_up') {
                        return;
                    }
                    
                    this.playClickBounceAnimation(container, config);
                    
                    const walkDestX = typeof config.walkX === 'number' ? config.walkX : config.x + config.width / 2;
                    const walkDestY = typeof config.walkY === 'number' ? config.walkY : config.y + config.height;
                    
                    this.character.walkTo(walkDestX, walkDestY, () => {
                        this.character.playInteractAnimation(config.type, 1000, () => {
                            this.onTriggerAction(config);
                        });
                    });
                });
                
                this.addChild(container);
            }
            
            // Unvisited hint pulse dots
            if (!isVisited && !isDoor) {
                const hintPulse = new PIXI.Graphics();
                hintPulse.beginFill(0x00ff66, 0.4);
                hintPulse.drawCircle(config.x + config.width / 2, config.y + config.height / 2, 6);
                hintPulse.endFill();
                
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

    drawNeonOutlineLocal(graphics, width, height, isHovered) {
        graphics.clear();
        
        const glowColor = 0x00ff66;
        const thickness = isHovered ? 4 : 2;
        const pulseFactor = 0.7 + Math.sin(this.pulseTime * 0.1) * 0.3;
        
        // Draw outline centered around (0, 0) since anchor is 0.5
        graphics.lineStyle(thickness, glowColor, pulseFactor);
        graphics.drawRect(-width / 2, -height / 2, width, height);
        
        graphics.beginFill(glowColor, 0.05 * pulseFactor);
        graphics.drawRect(-width / 2 + 2, -height / 2 + 2, width - 4, height - 4);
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
        
        // 1. Lerp object scale and animate local glows
        this.hotspotsConfig.forEach(config => {
            if (config.sprite) {
                const sprite = config.sprite;
                
                // Target scale factor (e.g. 1.0 or 1.05)
                const targetX = sprite.baseScaleX * sprite.targetScaleFactor;
                const targetY = sprite.baseScaleY * sprite.targetScaleFactor;
                
                const diffX = targetX - sprite.scale.x;
                const diffY = targetY - sprite.scale.y;
                
                // Smooth scale lerping
                if (Math.abs(diffX) > 0.001) {
                    sprite.scale.x += diffX * 0.25 * dt;
                } else {
                    sprite.scale.x = targetX;
                }
                
                if (Math.abs(diffY) > 0.001) {
                    sprite.scale.y += diffY * 0.25 * dt;
                } else {
                    sprite.scale.y = targetY;
                }
                
                // Pulse local glow if active
                if (config.glowGraphics && config.glowGraphics.alpha > 0) {
                    this.drawNeonOutlineLocal(config.glowGraphics, config.width, config.height, true);
                }
            }
        });
        
        // 2. Pulse global glow graphics (for doorways)
        this.activeGlowGraphics.forEach((graphics, id) => {
            if (graphics.alpha > 0) {
                const config = this.hotspotsConfig.find(h => h.id === id);
                if (config) {
                    this.drawNeonOutline(graphics, config, true);
                }
            }
        });
        
        // 3. Pulse unvisited hint dots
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
