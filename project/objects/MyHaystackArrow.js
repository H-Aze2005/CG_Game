import { CGFobject } from '../../lib/CGF.js';

/**
 * MyHaystackArrow
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyHaystackArrow extends CGFobject {
    constructor(scene, posX, posY, posZ, height, width) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.height = height ?? 3;
        this.width = width ?? 0.6;

        this.stripeNr = 3;
        this.shrinkFactor = 0.7;

        this.tail = new MyHaystackArrowTail(scene, this.height, this.width, this.stripeNr, this.shrinkFactor);

        this.initBuffers();

    }

    initBuffers() {

        this.vertices  = [
            0, 0, 0,
            0, this.height / 2 + 0.4, this.width * 3,
            0, this.height / 2, this.width,
            0, this.height + 1, this.width,
            0, this.height, 0,
            0, this.height + 1, -this.width,
            0, this.height / 2 + 0, -this.width,
            0, this.height / 2 + 0.4, -this.width * 3,
        ];

        this.indices = [
            0, 2, 1,
            0, 3, 2,
            0, 4, 3,
            0, 5, 4,
            0, 6, 5,
            0, 7, 6,
        ];

        this.normals = [
            1, 0, 0,
            1, 0, 0,
            1, 0, 0,
            1, 0, 0,
            1, 0, 0,
            1, 0, 0,
            1, 0, 0,
            1, 0, 0,
        ];

        // this.texCoords = [];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(0, 2, 2.5);
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.tail.display();
        super.display();
        this.scene.popMatrix();
    }
}

export class MyHaystackArrowTail extends CGFobject {

    constructor(scene, bodyHeight, width, stripeNr, shrinkFactor) {
        super(scene);

        this.bodyHeight = bodyHeight ?? 0;
        this.width = width ?? 1.25;

        this.stripeNr = stripeNr ?? 3;
        this.shrinkFactor = shrinkFactor ?? 0.2;


        this.initBuffers();
    }

    initBuffers() {

        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        // this.texCoords = [];

        let heightOffset = this.bodyHeight;
        let thicknessOffset = 0;

        for (let i = 0; i < this.stripeNr; i++) {

            heightOffset = heightOffset + thicknessOffset + 0.35;
            thicknessOffset = 0.7 * this.shrinkFactor ** i;
            console.log(thicknessOffset, heightOffset);
            
            this.vertices.push(
                0, heightOffset, 0 * this.width,
                0, heightOffset + 1, 1 * this.width,
                0, heightOffset + 1 + thicknessOffset, 1 * this.width,
                0, heightOffset + thicknessOffset, 0 * this.width,
                0, heightOffset + 1 + thicknessOffset, -1 * this.width,
                0, heightOffset + 1, -1 * this.width,
            );

            let indexOffset = 6 * i;
            this.indices.push(
                indexOffset + 0, indexOffset + 2, indexOffset + 1,
                indexOffset + 0, indexOffset + 3, indexOffset + 2,
                indexOffset + 0, indexOffset + 4, indexOffset + 3,
                indexOffset + 0, indexOffset + 5, indexOffset + 4,
            );

            this.normals.push(
                1, 0, 0,
                1, 0, 0,
                1, 0, 0,
                1, 0, 0,
                1, 0, 0,
                1, 0, 0
            );

            console.log(this.vertices);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
