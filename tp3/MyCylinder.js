import { CGFobject } from '../lib/CGF.js';

/**
 * MyCylinder
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        slices = typeof slices !== 'undefined' ? slices : 1;
        stacks = typeof stacks !== 'undefined' ? stacks : 1;

        this.slices = slices;
        this.stacks = stacks;

        this.initBuffers();
    }

    initBuffers() {
        
        this.vertices = [];
        this.indices = [];
        this.normals = [];

        let ang = 0;
        let alphaAng = 2 * Math.PI / this.slices;
        let stackHeight = 1 / this.stacks;

        for (let j = 0; j < this.stacks; j++) {

            for (let i = 0; i < this.slices; i++) {

                console.log("curr j: " + j);
                this.vertices.push(Math.cos(ang), -Math.sin(ang), j * stackHeight);
                this.vertices.push(Math.cos(ang), -Math.sin(ang), (j + 1) * stackHeight);

                let ind0 = (i * 2) ;
                let ind1 = (i * 2 + 1);
                let ind2 = (i * 2 + 2) % (this.slices * 2);
                let ind3 = (i * 2 + 3) % (this.slices * 2);

                this.indices.push(ind0 + j * this.slices * 2, ind1 + j * this.slices * 2, ind2 + j * this.slices * 2);    // 0 1 2
                this.indices.push(ind2 + j * this.slices * 2, ind1 + j * this.slices * 2, ind3 + j * this.slices * 2);    // 2 1 3

                this.normals.push(Math.cos(ang), -Math.sin(ang), 0);
                this.normals.push(Math.cos(ang), -Math.sin(ang), 0);
                
                
                ang+=alphaAng;
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        super.display();
    }

}
