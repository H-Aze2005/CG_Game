import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { MyCylinder } from "./MyCylinder.js";
import { MySphere } from "./MySphere.js";

/**
 * Oak tree:
 */
export class MyOakTree extends CGFobject {
    constructor(scene, posX, posY, posZ) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;

        this.initBuffers();
    }

    initBuffers() {
    }

    display() {
    }

    enableNormalViz() {
    }

    disableNormalViz() {
    }
}
