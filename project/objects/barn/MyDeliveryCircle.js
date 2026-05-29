import { CGFobject, CGFshader } from '../../../lib/CGF.js';
import { MyHaystack } from '../MyHaystack.js';
import { MyTorus } from '../MyTorus.js';

export class MyDeliveryCircle extends CGFobject {
    constructor(scene, cx, cy, cz, radius) {
        super(scene);
        // World-space center of the delivery zone
        this.cx = cx ?? -5;
        this.cy = cy ?? -1;
        this.cz = cz ?? 40;
        this.radius = radius ?? 40;

        this.torus = new MyTorus(scene, 2, this.radius, 16, 48);
        this.shader = new CGFshader(
            scene.gl,
            'shaders/deliveryCircle.vert',
            'shaders/deliveryCircle.frag'
        );

        this.active = false;
        this.time = 0;
        this.deliveredCount = 0;

        const MAX_HAYSTACKS = 50;
        const LEVELS = 5;
        const haystackSpacing = 10;
        const levelHeight = 8;

        this.haystacks = [];
        
        for (let level = 0; level < LEVELS; level++) {
            const baseY = this.cy + 10 + level * levelHeight;

            // Build the 10 positions for this level
            // 6 core vertical columns at x = -2.5, -1.5, -0.5, 0.5, 1.5, 2.5 (in units of spacing)
            const corePositions = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map(col => ({
                x: this.cx + col * haystackSpacing,
                z: this.cz - 10,
                angY: 0
            }));

            // 2 flanking pairs (one row forward, one row back)
            const flankPositions = [-1.3, 1.3].flatMap(col => [
                { x: this.cx + col * haystackSpacing - 7, z: this.cz - haystackSpacing - 7, angY: Math.PI / 2 },  // front flank
                { x: this.cx + col * haystackSpacing - 7, z: this.cz + haystackSpacing + 7, angY: Math.PI / 2 },  // back flank
            ]);

            // 1 center front, 1 center back
            const tipPositions = [
                { x: this.cx - 8, z: this.cz - haystackSpacing * 3, angY: Math.PI / 2 },  // front tip
                { x: this.cx - 8, z: this.cz + haystackSpacing * 3, angY: Math.PI / 2 },  // back tip
            ];

            const levelPositions = [...corePositions, ...flankPositions, ...tipPositions];

            console.log(levelPositions.length);
            for (const pos of levelPositions) {
                this.haystacks.push(
                    new MyHaystack(this.scene, pos.x, baseY, pos.z, 0, pos.angY, 0, 4.0 - (level * 0.2), false)
                );
            }
        }

        this.shader.setUniformsValues({ uTime: 0, uActive: 0 });
    }

    update(t) {
        this.time = t;
        this.shader.setUniformsValues({ uTime: t });
    }

    setActive(active) {
        this.active = active;
        this.shader.setUniformsValues({ uActive: active ? 1.0 : 0.0 });
    }

    receiveHaystack() {
        if (this.deliveredCount < this.haystacks.length) {
            this.deliveredCount++;
            return true;
        }
        return false;
    }

    // Returns true when a point (wx, wz) is within the delivery zone
    isWagonInZone(wx, wz) {
        const dx = wx - this.cx;
        const dz = wz - this.cz;
        return Math.sqrt(dx * dx + dz * dz) <= this.radius + 100;
    }

    display() {
        const s = this.scene;

        for (let i = 0; i < this.deliveredCount; i++) {
            this.haystacks[i].displayHay();
        }
        for (let i = 0; i < this.deliveredCount; i++) {
            this.haystacks[i].displayStraps();
        }
        s.setActiveShader(s.defaultShader);

        s.setActiveShader(this.shader);

        s.pushMatrix();
        s.translate(this.cx, this.cy + 10, this.cz);
        this.torus.display();
        s.popMatrix();

        s.setActiveShader(s.defaultShader);
    }
}
