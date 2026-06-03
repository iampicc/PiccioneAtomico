// Rollz Europe: Character Class (The Atomic Pigeon) in PixiJS

export class Character extends PIXI.Container {
    constructor(app) {
        super();
        this.app = app;
        this.vx = 0;
        this.vy = 0;
        this.speed = 7;
        
        this.state = 'idle'; // 'idle', 'walking', 'sleeping', 'getting_up', 'interacting'
        this.isMoving = false;
        this.faceDirection = 'right';
        this.wobbleTime = 0;
        
        this.targetX = null;
        this.targetY = null;
        this.onArriveCallback = null;
        
        this.setupGraphics();
        
        // Add update loop to Pixi ticker
        this.app.ticker.add(this.update, this);
    }
    
    setupGraphics() {
        // Body Container holds everything to rotate or scale easily
        this.bodyContainer = new PIXI.Container();
        this.addChild(this.bodyContainer);
        
        // 1. Legs (drawn separately so they can rotate)
        this.leftLeg = new PIXI.Graphics();
        this.leftLeg.lineStyle(3, 0xffaa00, 1);
        this.leftLeg.moveTo(0, 0);
        this.leftLeg.lineTo(0, 20);
        this.leftLeg.lineTo(5, 20); // foot claw
        this.leftLeg.position.set(-12, 18);
        this.bodyContainer.addChild(this.leftLeg);
        
        this.rightLeg = new PIXI.Graphics();
        this.rightLeg.lineStyle(3, 0xffaa00, 1);
        this.rightLeg.moveTo(0, 0);
        this.rightLeg.lineTo(0, 20);
        this.rightLeg.lineTo(5, 20);
        this.rightLeg.position.set(12, 18);
        this.bodyContainer.addChild(this.rightLeg);
        
        // 2. Main Pigeon Body (Oval)
        this.pigeonBody = new PIXI.Graphics();
        this.pigeonBody.beginFill(0x8ea2b4); // Light blue slate
        this.pigeonBody.drawEllipse(0, 0, 42, 28);
        this.pigeonBody.endFill();
        this.bodyContainer.addChild(this.pigeonBody);
        
        // 3. Neck & Head
        this.pigeonHead = new PIXI.Graphics();
        this.pigeonHead.beginFill(0x8ea2b4);
        this.pigeonHead.drawCircle(22, -22, 18);
        this.pigeonHead.endFill();
        this.bodyContainer.addChild(this.pigeonHead);
        
        // 4. Eyes (large, cute retro look)
        this.eyeWhite = new PIXI.Graphics();
        this.eyeWhite.beginFill(0xffffff);
        this.eyeWhite.drawCircle(25, -25, 7);
        this.eyeWhite.endFill();
        this.bodyContainer.addChild(this.eyeWhite);
        
        this.pupil = new PIXI.Graphics();
        this.pupil.beginFill(0x000000);
        this.pupil.drawCircle(27, -25, 3);
        this.pupil.endFill();
        this.bodyContainer.addChild(this.pupil);
        
        // 5. Beak (orange triangle)
        this.beak = new PIXI.Graphics();
        this.beak.beginFill(0xff7700);
        this.beak.drawPolygon([
            38, -25,
            38, -17,
            50, -21
        ]);
        this.beak.endFill();
        this.bodyContainer.addChild(this.beak);
        
        // 6. Glowing Neon Atomic Collar
        this.collar = new PIXI.Graphics();
        this.collar.lineStyle(4, 0x00ff66, 1);
        this.collar.beginFill(0x00ff66, 0.4);
        this.collar.drawEllipse(12, -8, 8, 4);
        this.collar.endFill();
        this.collar.rotation = 0.5;
        this.bodyContainer.addChild(this.collar);
        
        // 7. Wing (darker slate overlay)
        this.wing = new PIXI.Graphics();
        this.wing.beginFill(0x6b7b8a);
        this.wing.drawEllipse(0, 0, 24, 13);
        this.wing.endFill();
        this.wing.position.set(-10, -2);
        this.bodyContainer.addChild(this.wing);
        
        // Anchor pivot point at bottom center
        this.pivot.set(0, 35);
    }
    
    // Commands the pigeon to walk to coordinates
    walkTo(x, y, callback = null) {
        if (this.state === 'sleeping') {
            // Wake up first!
            this.wakeUp(() => {
                this.walkTo(x, y, callback);
            });
            return;
        }
        
        this.targetX = x;
        this.targetY = y;
        this.onArriveCallback = callback;
        this.isMoving = true;
        this.state = 'walking';
        
        // Flip direction depending on destination
        if (x > this.x) {
            this.faceDirection = 'right';
            this.bodyContainer.scale.x = 1;
        } else {
            this.faceDirection = 'left';
            this.bodyContainer.scale.x = -1;
        }
    }
    
    wakeUp(callback) {
        this.state = 'getting_up';
        
        // Animate getting up (standing up from bed)
        let frameCount = 0;
        const wakeTicker = (tickerParam) => {
            const dt = (typeof tickerParam === 'object' && tickerParam) ? tickerParam.deltaTime : tickerParam;
            const safeDt = typeof dt === 'number' ? dt : 1;
            frameCount += safeDt;
            
            // Shaking wing animation
            this.wing.rotation = Math.sin(frameCount * 0.8) * 0.3;
            
            // Interpolate rotation back to 0
            if (this.rotation < 0) {
                this.rotation += 0.05 * safeDt;
                if (this.rotation > 0) this.rotation = 0;
            }
            
            if (frameCount >= 40) {
                this.app.ticker.remove(wakeTicker);
                this.rotation = 0;
                this.wing.rotation = 0;
                this.state = 'idle';
                if (callback) callback();
            }
        };
        
        this.app.ticker.add(wakeTicker);
    }
    
    // Puts character to sleep (horizontal on bed)
    putToSleep(x, y) {
        this.x = x;
        this.y = y;
        this.state = 'sleeping';
        this.rotation = -Math.PI / 2; // Lie flat
        this.bodyContainer.scale.x = 1;
        this.faceDirection = 'right';
    }
    
    // Play contextual interaction animation (peck, examine, or open)
    playInteractAnimation(type, durationMs, callback) {
        this.state = 'interacting';
        this.isMoving = false;
        
        let elapsed = 0;
        const interactTicker = (tickerParam) => {
            const dt = (typeof tickerParam === 'object' && tickerParam) ? tickerParam.deltaTime : tickerParam;
            const safeDt = typeof dt === 'number' ? dt : 1;
            elapsed += safeDt * (1000 / 60); // approximate ms
            
            if (type === 'fixed_pants') {
                // Pocket check: wiggle left and right, move wing
                this.bodyContainer.skew.x = Math.sin(elapsed * 0.03) * 0.2;
                this.wing.rotation = Math.sin(elapsed * 0.05) * 0.3;
            } else if (type === 'fixed_backpack') {
                // Backpack open: flap wings up and down
                this.wing.rotation = -0.5 + Math.abs(Math.sin(elapsed * 0.04)) * 0.8;
            } else if (type === 'fixed_plants') {
                // Grow room plants: examine by stretching neck, tilting head
                this.pigeonHead.position.x = 22 + Math.sin(elapsed * 0.02) * 5;
                this.pigeonHead.position.y = -22 + Math.cos(elapsed * 0.02) * 5;
            } else if (type === 'fixed_fridge') {
                // Fridge open: tilt forward (peck action)
                this.rotation = Math.sin(elapsed * 0.02) * 0.3;
            } else {
                // Standard drawers/boxes/narrative: Pecking animation
                this.rotation = Math.sin(elapsed * 0.03) * 0.4;
            }
            
            if (elapsed >= durationMs) {
                this.app.ticker.remove(interactTicker);
                this.rotation = 0;
                this.wing.rotation = 0;
                this.pigeonHead.position.set(0, 0); // Reset offsets
                this.bodyContainer.skew.x = 0;
                this.state = 'idle';
                if (callback) callback();
            }
        };
        
        this.app.ticker.add(interactTicker);
    }
    
    update(tickerParam) {
        const dtParam = (typeof tickerParam === 'object' && tickerParam) ? tickerParam.deltaTime : tickerParam;
        const dt = typeof dtParam === 'number' ? dtParam : 1;
        
        if (this.state === 'walking') {
            this.wobbleTime += 0.2 * dt;
            
            // Calculate distance to target
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 8) {
                // Arrived at target
                this.x = this.targetX;
                this.y = this.targetY;
                this.isMoving = false;
                this.state = 'idle';
                
                // Reset body animations
                this.bodyContainer.y = 0;
                this.leftLeg.rotation = 0;
                this.rightLeg.rotation = 0;
                this.wing.rotation = 0;
                
                if (this.onArriveCallback) {
                    const cb = this.onArriveCallback;
                    this.onArriveCallback = null;
                    cb();
                }
            } else {
                // Move character
                const angle = Math.atan2(dy, dx);
                this.x += Math.cos(angle) * this.speed * dt;
                this.y += Math.sin(angle) * this.speed * dt;
                
                // Wobble bounce
                this.bodyContainer.y = -Math.abs(Math.sin(this.wobbleTime * 2)) * 8;
                
                // Swing legs
                this.leftLeg.rotation = Math.sin(this.wobbleTime) * 0.6;
                this.rightLeg.rotation = -Math.sin(this.wobbleTime) * 0.6;
                
                // Flap wings slightly
                this.wing.rotation = Math.sin(this.wobbleTime * 2) * 0.15;
            }
        } else if (this.state === 'idle') {
            // Soft breathing
            this.wobbleTime += 0.05 * dt;
            this.bodyContainer.scale.y = 1 + Math.sin(this.wobbleTime) * 0.02;
            
            // Neon collar pulse
            this.collar.alpha = 0.5 + Math.sin(this.wobbleTime * 3) * 0.3;
        }
    }
    
    destroy() {
        this.app.ticker.remove(this.update, this);
        super.destroy();
    }
}
