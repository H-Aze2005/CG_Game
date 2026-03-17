import { CGFobject } from '../lib/CGF.js';

/**
 * MyPrism
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyPrism extends CGFobject {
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
                let sa = Math.sin(ang);
                let ca = Math.cos(ang);
                let saa = Math.sin(ang + alphaAng);
                let caa = Math.cos(ang + alphaAng);

                // push vertices of the two triangles that form the face of the prism
                this.vertices.push(ca, -sa, j * stackHeight);
                this.vertices.push(ca, -sa, (j + 1) * stackHeight);
                this.vertices.push(caa, -saa, j * stackHeight);
                this.vertices.push(caa, -saa, (j + 1) * stackHeight);

                var normal = [];
                
                // normalization
                var angNormal = ang + alphaAng / 2;
                var saNormal = Math.sin(angNormal);
                var caNormal = Math.cos(angNormal);
                
                normal[0] = caNormal;
                normal[1] = -saNormal;
                normal[2] = 0;
                
                // push normal once for each vertex of this face
                this.normals.push(...normal);
                this.normals.push(...normal);
                this.normals.push(...normal);
                this.normals.push(...normal);
                
                // push indices of the two triangles that form the face of the prism according to the respective stack
                this.indices.push(j * this.slices * 4 + 4 * i,
                                j * this.slices * 4 + 4 * i + 1,
                                j * this.slices * 4 + 4 * i + 2);
                this.indices.push(j * this.slices * 4 + 4 * i + 1,
                                j * this.slices * 4 + 4 * i + 3,
                                j * this.slices * 4 + 4 * i + 2);
                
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
