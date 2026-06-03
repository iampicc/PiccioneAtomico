// Rollz Europe: Character Class (Human Streetwear Protagonist) in PixiJS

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
        // Body Container holds everything to flip direction or scale easily
        this.bodyContainer = new PIXI.Container();
        this.addChild(this.bodyContainer);
        
        // 1. Back Arm (leftArm) - drawn behind torso
        this.leftArm = new PIXI.Graphics();
        this.leftArm.beginFill(0x282828); // dark hoodie sleeve
        this.leftArm.drawRoundedRect(-4, 0, 8, 22, 3);
        this.leftArm.endFill();
        // Hand
        this.leftArm.beginFill(0xffcca3);
        this.leftArm.drawCircle(0, 22, 4);
        this.leftArm.endFill();
        this.leftArm.position.set(-12, -10);
        this.bodyContainer.addChild(this.leftArm);
        
        // 2. Back Leg (leftLeg) - drawn behind torso
        this.leftLeg = new PIXI.Graphics();
        this.leftLeg.beginFill(0x3e4a3e); // cargo green/grey pants
        this.leftLeg.drawRoundedRect(-5, 0, 10, 22, 3);
        this.leftLeg.endFill();
        // Red sneaker upper
        this.leftLeg.beginFill(0xcc2222);
        this.leftLeg.drawRoundedRect(-6, 16, 12, 8, 2);
        this.leftLeg.endFill();
        // White sole
        this.leftLeg.beginFill(0xffffff);
        this.leftLeg.drawRect(-6, 22, 13, 6);
        this.leftLeg.endFill();
        this.leftLeg.position.set(-6, 12);
        this.bodyContainer.addChild(this.leftLeg);
        
        // 3. Torso (Oversized Hoodie)
        this.torso = new PIXI.Graphics();
        this.torso.beginFill(0x222222);
        this.torso.drawRoundedRect(-14, 0, 28, 30, 6);
        this.torso.endFill();
        // Kangaroo pocket
        this.torso.beginFill(0x333333);
        this.torso.drawRoundedRect(-9, 14, 18, 12, 2);
        this.torso.endFill();
        // Drawstrings
        this.torso.lineStyle(2, 0xffffff, 1);
        this.torso.moveTo(-4, 4);
        this.torso.lineTo(-4, 14);
        this.torso.moveTo(4, 4);
        this.torso.lineTo(4, 14);
        this.torso.position.set(0, -14);
        this.bodyContainer.addChild(this.torso);
        
        // 4. Head Container
        this.head = new PIXI.Graphics();
        // Neck
        this.head.lineStyle(0);
        this.head.beginFill(0xffcca3);
        this.head.drawRect(-4, -4, 8, 8);
        this.head.endFill();
        // Face
        this.head.beginFill(0xffcca3);
        this.head.drawCircle(0, -12, 13);
        this.head.endFill();
        // Hair
        this.head.beginFill(0x3e2723); // brown hair
        this.head.drawPolygon([
            -11, -19,
            -7, -24,
            -3, -20,
            3, -24,
            7, -20,
            11, -15,
            6, -14,
            -11, -14
        ]);
        this.head.endFill();
        // Backwards cap (dome)
        this.head.beginFill(0xcc2222); // red cap dome
        this.head.drawEllipse(0, -20, 12, 8);
        this.head.endFill();
        // Visor pointing backward (left side)
        this.head.beginFill(0xcc2222);
        this.head.drawPolygon([
            -9, -17,
            -20, -15,
            -18, -20,
            -7, -20
        ]);
        this.head.endFill();
        // Sunglasses
        this.head.beginFill(0x111111);
        this.head.drawRoundedRect(2, -14, 8, 4, 1);
        this.head.drawRoundedRect(-6, -14, 8, 4, 1);
        this.head.endFill();
        this.head.lineStyle(1.5, 0x111111);
        this.head.moveTo(-2, -12);
        this.head.lineTo(2, -12);
        // Sunglasses shine
        this.head.lineStyle(1, 0xffffff, 0.8);
        this.head.moveTo(-4, -13);
        this.head.lineTo(-4, -11);
        this.head.moveTo(4, -13);
        this.head.lineTo(4, -11);
        this.head.position.set(0, -16);
        this.bodyContainer.addChild(this.head);
        
        // 5. Front Leg (rightLeg) - drawn in front of torso
        this.rightLeg = new PIXI.Graphics();
        this.rightLeg.beginFill(0x3e4a3e);
        this.rightLeg.drawRoundedRect(-5, 0, 10, 22, 3);
        this.rightLeg.endFill();
        // Red sneaker upper
        this.rightLeg.beginFill(0xcc2222);
        this.rightLeg.drawRoundedRect(-6, 16, 12, 8, 2);
        this.rightLeg.endFill();
        // White sole
        this.rightLeg.beginFill(0xffffff);
        this.rightLeg.drawRect(-6, 22, 13, 6);
        this.rightLeg.endFill();
        this.rightLeg.position.set(6, 12);
        this.bodyContainer.addChild(this.rightLeg);
        
        // 6. Front Arm (rightArm) - drawn in front of torso
        this.rightArm = new PIXI.Graphics();
        this.rightArm.lineStyle(0);
        this.rightArm.beginFill(0x282828); // dark hoodie sleeve
        this.rightArm.drawRoundedRect(-4, 0, 8, 22, 3);
        this.rightArm.endFill();
        // Hand
        this.rightArm.beginFill(0xffcca3);
        this.rightArm.drawCircle(0, 22, 4);
        this.rightArm.endFill();
        this.rightArm.position.set(12, -10);
        this.bodyContainer.addChild(this.rightArm);
        
        // Anchor pivot point at bottom center
        this.pivot.set(0, 40);
    }
    
    // Commands the character to walk to coordinates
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
            
            // Swing arms up and down
            this.rightArm.rotation = Math.sin(frameCount * 0.6) * 0.5;
            this.leftArm.rotation = -Math.sin(frameCount * 0.6) * 0.5;
            
            // Interpolate rotation back to 0
            if (this.rotation < 0) {
                this.rotation += 0.05 * safeDt;
                if (this.rotation > 0) this.rotation = 0;
            }
            
            if (frameCount >= 40) {
                this.app.ticker.remove(wakeTicker);
                this.rotation = 0;
                this.rightArm.rotation = 0;
                this.leftArm.rotation = 0;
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
        this.rightArm.rotation = 0.5;
        this.leftArm.rotation = 0.5;
    }
    
    // Play contextual interaction animation (stretch, reach, examine, or open)
    playInteractAnimation(type, durationMs, callback) {
        this.state = 'interacting';
        this.isMoving = false;
        
        let elapsed = 0;
        const interactTicker = (tickerParam) => {
            const dt = (typeof tickerParam === 'object' && tickerParam) ? tickerParam.deltaTime : tickerParam;
            const safeDt = typeof dt === 'number' ? dt : 1;
            elapsed += safeDt * (1000 / 60); // approximate ms
            
            if (type === 'fixed_pants') {
                // Pocket check: wobble left and right, swing hand to pocket
                this.bodyContainer.skew.x = Math.sin(elapsed * 0.03) * 0.15;
                this.rightArm.rotation = -0.5 + Math.sin(elapsed * 0.05) * 0.4;
            } else if (type === 'fixed_backpack') {
                // Backpack open: bend torso, swing both arms
                this.bodyContainer.skew.x = 0.1;
                this.rightArm.rotation = -0.8 + Math.abs(Math.sin(elapsed * 0.04)) * 1.2;
                this.leftArm.rotation = 0.8 - Math.abs(Math.sin(elapsed * 0.04)) * 1.2;
            } else if (type === 'fixed_plants') {
                // Inspect leaves: stretch neck / tilt head, swing hand forward
                this.head.y = -16 + Math.sin(elapsed * 0.02) * 4;
                this.rightArm.rotation = -1.2 + Math.sin(elapsed * 0.03) * 0.2;
            } else if (type === 'fixed_fridge') {
                // Reaches arm out, pulls door
                this.rightArm.rotation = -1.5 + Math.sin(elapsed * 0.02) * 0.25;
                this.bodyContainer.skew.x = Math.sin(elapsed * 0.02) * 0.1;
            } else if (type === 'room_change') {
                // Door exit: reach arm out to handle
                this.rightArm.rotation = -1.4;
                this.bodyContainer.skew.x = Math.sin(elapsed * 0.03) * 0.08;
            } else {
                // Standard drawers/boxes: reach arm down and bend
                this.bodyContainer.skew.x = 0.2;
                this.rightArm.rotation = -0.8 + Math.sin(elapsed * 0.03) * 0.5;
            }
            
            if (elapsed >= durationMs) {
                this.app.ticker.remove(interactTicker);
                this.rotation = 0;
                this.rightArm.rotation = 0;
                this.leftArm.rotation = 0;
                this.head.y = -16;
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
                this.leftArm.rotation = 0;
                this.rightArm.rotation = 0;
                this.head.y = -16;
                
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
                this.bodyContainer.y = -Math.abs(Math.sin(this.wobbleTime * 2)) * 6;
                this.head.y = -16 + Math.sin(this.wobbleTime * 2) * 2;
                
                // Swing legs
                this.leftLeg.rotation = Math.sin(this.wobbleTime) * 0.5;
                this.rightLeg.rotation = -Math.sin(this.wobbleTime) * 0.5;
                
                // Swing arms
                this.leftArm.rotation = -Math.sin(this.wobbleTime) * 0.4;
                this.rightArm.rotation = Math.sin(this.wobbleTime) * 0.4;
            }
        } else if (this.state === 'idle') {
            // Soft breathing
            this.wobbleTime += 0.05 * dt;
            this.bodyContainer.scale.y = 1 + Math.sin(this.wobbleTime) * 0.015;
            this.head.y = -16 + Math.sin(this.wobbleTime) * 0.5;
            this.rightArm.rotation = Math.sin(this.wobbleTime) * 0.05;
            this.leftArm.rotation = -Math.sin(this.wobbleTime) * 0.05;
        }
    }
    
    destroy() {
        this.app.ticker.remove(this.update, this);
        super.destroy();
    }
}
