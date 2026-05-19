import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCylinderCap } from './MyCylinderCap.js';
import { MySphere } from './MySphere.js';

export class MySilo extends CGFobject {
    constructor(scene) {
        super(scene);
        this.cylinder = new MyCylinder(scene, 24);
        this.cap = new MyCylinderCap(scene, 24, false);
        this.dome = new MySphere(scene, 24, 12, false, true);
        this.initMaterials();
    }

    initMaterials() {
        const texSteel = new CGFtexture(this.scene, 'textures/barn/steel.jpg');

        // Blue cylinder body — steel texture tinted blue
        this.matBody = new CGFappearance(this.scene);
        this.matBody.setAmbient(0.25, 0.45, 0.80, 1);
        this.matBody.setDiffuse(0.25, 0.45, 0.80, 1);
        this.matBody.setSpecular(0.3, 0.3, 0.5, 1);
        this.matBody.setShininess(40);
        this.matBody.setTexture(texSteel);
        this.matBody.setTextureWrap('REPEAT', 'REPEAT');

        // Dome — steel texture, no color tint
        this.matDome = new CGFappearance(this.scene);
        this.matDome.setAmbient(1.0, 1.0, 1.0, 1);
        this.matDome.setDiffuse(1.0, 1.0, 1.0, 1);
        this.matDome.setSpecular(0.5, 0.5, 0.5, 1);
        this.matDome.setShininess(40);
        this.matDome.setTexture(texSteel);
        this.matDome.setTextureWrap('REPEAT', 'REPEAT');
    }

    // Draws a silo with radius `r` and cylinder height `h`, base at y=0.
    display(r = 1.5, h = 6) {
        const s = this.scene;

        this.matBody.apply();

        // Lateral surface
        s.pushMatrix();
        s.scale(r, h, r);
        this.cylinder.display();
        s.popMatrix();

        // Dome on top
        this.matDome.apply();
        s.pushMatrix();
        s.translate(0, h, 0);
        s.scale(r, r, r);
        this.dome.display();
        s.popMatrix();
    }
}
