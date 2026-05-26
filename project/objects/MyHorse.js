import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { CGFobjModel } from '../../lib/extra/CGFobjModel.js';
import { MyCylinder } from "./MyCylinder.js";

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

        this.loadMats();
        this.loadModel();
    }

    loadMats() {
        this.horseMaterial = new CGFappearance(this.scene);
        this.horseMaterial.setAmbient(0.3, 0.2, 0.1, 1.0);
        this.horseMaterial.setDiffuse(0.6, 0.4, 0.2, 1.0);
        this.horseMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.horseMaterial.setShininess(10.0);

        this.horseMat = this._makeTexturedMat('models/horse/Horse_v01.jpg');

        this.saddleMaterials = {
            '11739_horseseat_botleather': this._makeTexturedMat('models/saddle/11739_horseseat_botleather_diffuse.jpg'),
            '11739_horseseat_buff_': this._makeTexturedMat('models/saddle/11739_horseseat_buff_diffuse.jpg'),
            '11739_horseseat_forlegs_': this._makeTexturedMat('models/saddle/11739_horseseat_forlegs_diffuse.jpg'),
            '11739_horseseat_sidestuff': this._makeTexturedMat('models/saddle/11739_horseseat_sidestuff_diffuse.jpg'),
            '11739_horseseat_seat_': this._makeTexturedMat('models/saddle/11739_horseseat_seat_diffuse.jpg'),
            '11739_horseseat_frontback_': this._makeTexturedMat('models/saddle/11739_horseseat_frontback_diffuse.jpg'),
        };

        this.saddleMetalMat = new CGFappearance(this.scene);
        this.saddleMetalMat.setAmbient(0.25, 0.25, 0.25, 1);
        this.saddleMetalMat.setDiffuse(0.4, 0.4, 0.4, 1);
        this.saddleMetalMat.setSpecular(0.8, 0.8, 0.8, 1);
        this.saddleMetalMat.setShininess(80.0);
        this.saddleMaterials['11739_metal'] = this.saddleMetalMat;
    }

    loadModel() {
        this.horse = new CGFobjModel(this.scene, "models/horse/10026_Horse_v01-it2.obj");
        this.saddle = new CGFobjModel(this.scene, "models/saddle/11739_horseseat_L3.obj", { flipV: true });
    }

    display() {
        if (this.horse && this.horse.ready) {
            this.scene.pushMatrix();
            this.horseMat.apply();
            this.scene.translate(this.posX + 6.5, this.posY + 4, this.posZ - 30);
            this.scene.rotate(this.angX + Math.PI / 2, 1, 0, 0);
            this.scene.rotate(this.angY + Math.PI, 0, 1, 0);
            this.scene.rotate(this.angZ, 0, 0, 1);
            this.scene.scale(0.03, 0.03, 0.03);
            this.horse.display();
            this.scene.popMatrix();
        }
        if (this.saddle && this.saddle.ready) {
            this.scene.pushMatrix();
            this.scene.translate(this.posX + 6.6, this.posY + 38.5, this.posZ - 31);
            this.scene.rotate(this.angX + Math.PI / 2, 1, 0, 0);
            this.scene.rotate(this.angY + Math.PI, 0, 1, 0);
            this.scene.rotate(this.angZ, 0, 0, 1);
            this.scene.scale(0.19, 0.2, 0.15);

            this.saddle.displayWithMaterials(
                this.saddleMaterials,
                this.saddleMaterials['11739_horseseat_botleather'] || this.horseMat
            );
            this.scene.popMatrix();
        }
    }

    _makeTexturedMat(url) {
        const tex = new CGFtexture(this.scene, url);
        const mat = new CGFappearance(this.scene);
        mat.setAmbient(1, 1, 1, 1);
        mat.setDiffuse(1, 1, 1, 1);
        mat.setSpecular(1, 1, 1, 1);
        mat.setShininess(10.0);
        mat.setTexture(tex);
        mat.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
        return mat;
    }
}
