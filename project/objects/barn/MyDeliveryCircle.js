import { CGFobject, CGFshader } from '../../../lib/CGF.js';
import { MyTorus } from '../MyTorus.js';

export class MyDeliveryCircle extends CGFobject {
    constructor(scene, cx, cy, cz, radius) {
        super(scene);
        // World-space center of the delivery zone
        this.cx = cx ?? -5;
        this.cy = cy ?? 3;
        this.cz = cz ?? 12;
        this.radius = radius ?? 12;

        this.torus = new MyTorus(scene, 2, this.radius, 16, 48);
        this.shader = new CGFshader(
            scene.gl,
            'shaders/deliveryCircle.vert',
            'shaders/deliveryCircle.frag'
        );

        this.active = false;
        this.time = 0;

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

    // Returns true when a point (wx, wz) is within the delivery zone
    isWagonInZone(wx, wz) {
        const dx = wx - this.cx;
        const dz = wz - this.cz;
        return Math.sqrt(dx * dx + dz * dz) <= this.radius;
    }

    display() {
        const s = this.scene;
        s.setActiveShader(this.shader);

        s.pushMatrix();
        s.translate(this.cx, this.cy + 10, this.cz);
        this.torus.display();
        s.popMatrix();

        s.setActiveShader(s.defaultShader);
    }
}
