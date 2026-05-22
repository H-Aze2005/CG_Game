import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { CGFobjModel } from '../../lib/extra/CGFobjModel.js';

export class MyHorse extends CGFobject {
    constructor(scene, posX, posY, posZ, angX, angY, angZ) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.angX = angX ?? 0;
        this.angY = angY ?? 0;
        this.angZ = angZ ?? 0;

        this.loaded = false;
        this._centered = false;

        this.horseMaterial = new CGFappearance(scene);
        this.horseMaterial.setAmbient(0.3, 0.2, 0.1, 1.0);
        this.horseMaterial.setDiffuse(0.6, 0.4, 0.2, 1.0);
        this.horseMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.horseMaterial.setShininess(10.0);

        // this.horseAlbedo    = new CGFtexture(this.scene, 'textures/horse/brown.png');
        // this.horseAlbedo    = new CGFtexture(this.scene, 'textures/horse/red_white.png');
        this.horseAlbedo    = new CGFtexture(this.scene, 'textures/horse/brown_white.png');

        this.horseMat = new CGFappearance(this.scene);
        this.horseMat.setAmbient(1, 1, 1, 1);
        this.horseMat.setDiffuse(1, 1, 1, 1);
        this.horseMat.setSpecular(1, 1, 1, 1);
        this.horseMat.setShininess(10.0);
        this.horseMat.setTexture(this.horseAlbedo);
        this.horseMat.setTextureWrap('REPEAT', 'REPEAT');

        this.loadModel();
    }

    loadModel() {
        this.horse = new CGFobjModel(this.scene, "models/16277_Tennessee_Walking_Horse_Walking_V1.obj");
    }

    display() {
        if (this.horse && this.horse.ready) {
            this.scene.pushMatrix();
            this.horseMat.apply();
            this.scene.translate(this.posX + 7, this.posY + 4, this.posZ - 30);
            this.scene.rotate(this.angX + Math.PI / 2, 1, 0, 0);
            this.scene.rotate(this.angY + Math.PI, 0, 1, 0);
            this.scene.rotate(this.angZ, 0, 0, 1);
            this.scene.scale(0.5, 0.5, 0.5);
            this.horse.display();
            this.scene.popMatrix();
        }
    }
}
