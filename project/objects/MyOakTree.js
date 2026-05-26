import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { MyCylinder } from "./MyCylinder.js";
import { MySphere } from "./MySphere.js";
import { createSeededRandom } from "../MyGroundPaths.js";

/**
 * Oak tree:
 */
export class MyOakTree extends CGFobject {
    constructor(scene, posX, posY, posZ, scale, treeSeed = Date.now()) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.height = 70 * (scale ?? 1);
        this.trunkRadius = 3 * (scale ?? 1);
        this.leavesRadius = 20 * (scale ?? 1);
        this.treeSeed = treeSeed;

        this.initMat();
        this.initBuffers();
    }

    initBuffers() {
        const random = createSeededRandom(`${this.treeSeed}:oak`);
        this.trunk = new MyCylinder(this.scene, this.height, this.trunkRadius);

        let randomHeightOffset = Math.floor(random() * 5);
        this.branches = [
            new MyBranch(this.scene, Math.floor(random() * 15) + 25, this.trunkRadius * 0.5, 0, this.height - 20 + randomHeightOffset, 0, Math.floor(random() * 15) + 45, 0, this.trunkRadius + 0.2, this.trunkMat, this.trunkShader, this.leavesMat, this.leavesShader),
            new MyBranch(this.scene, Math.floor(random() * 15) + 25, this.trunkRadius * 0.45, 0, this.height - 20, 0, Math.floor(random() * 15) + 45, 120, this.trunkRadius + 0.2, this.trunkMat, this.trunkShader, this.leavesMat, this.leavesShader),
            new MyBranch(this.scene, Math.floor(random() * 15) + 25, this.trunkRadius * 0.4, 0, this.height - 20 - randomHeightOffset, 0, Math.floor(random() * 15) + 45, 240, this.trunkRadius + 0.2, this.trunkMat, this.trunkShader, this.leavesMat, this.leavesShader)
        ];
        this.spheres = [
            new MySphere(this.scene, 16, 8, false, false),
        ];
    }

    initMat() {

        // --- TRUNK MATERIAL ---
        this.trunkAlbedo = new CGFtexture(this.scene, 'textures/ash-tree-bark/ash-tree-bark_albedo.png');
        this.trunkHeightMap = new CGFtexture(this.scene, 'textures/ash-tree-bark/ash-tree-bark_height.png');
        this.trunkRoughnessMap = new CGFtexture(this.scene, 'textures/ash-tree-bark/ash-tree-bark_roughness.png');
        this.trunkNormalMap = new CGFtexture(this.scene, 'textures/ash-tree-bark/ash-tree-bark_normal-ogl.png');
        
        this.trunkMat = new CGFappearance(this.scene);
        this.trunkMat.setAmbient(1, 1, 1, 1);
        this.trunkMat.setDiffuse(1, 1, 1, 1);
        this.trunkMat.setSpecular(1, 1, 1, 1);
        this.trunkMat.setShininess(10.0);
        this.trunkMat.setTexture(this.trunkAlbedo);
        this.trunkMat.setTextureWrap('REPEAT', 'REPEAT');

        this.trunkShader = new CGFshader(
            this.scene.gl,
            'shaders/tree/trunkOak.vert',
            'shaders/tree/trunkOak.frag'
        );
        
        // --- LEAVES MATERIAL ---
        this.leavesAlbedo = new CGFtexture(this.scene, 'textures/leafy_grass/leafy-grass2-albedo.png');
        this.leavesHeightMap = new CGFtexture(this.scene, 'textures/leafy_grass/leafy-grass2-height.png');
        this.leavesNormalMap = new CGFtexture(this.scene, 'textures/leafy_grass/leafy-grass2-normal-dx.png');

        this.leavesMat = new CGFappearance(this.scene);
        this.leavesMat.setAmbient(1, 1, 1, 1);
        this.leavesMat.setDiffuse(1, 1, 1, 1);
        this.leavesMat.setSpecular(1, 1, 1, 1);
        this.leavesMat.setShininess(10.0);
        this.leavesMat.setTexture(this.leavesAlbedo);
        this.leavesMat.setTextureWrap('REPEAT', 'REPEAT');
        
        this.leavesShader = new CGFshader(
            this.scene.gl,
            'shaders/tree/leaves.vert',
            'shaders/tree/leaves.frag'
        );
    }

    display() {
        this.displayTrunk();
        this.displayLeaves();
    }

    displayTrunk() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        
        this.trunkAlbedo.bind(0);
        this.trunkHeightMap.bind(1);
        this.trunkRoughnessMap.bind(2);
        this.trunkNormalMap.bind(3);
        this.trunkShader.setUniformsValues({ uSampler: 0, uHeightMap: 1, uRoughnessMap: 2, uNormalMap: 3, uLightDir: [0.6, 1.0, 0.8] });
        this.scene.setActiveShader(this.trunkShader);
        this.trunkMat.apply();
        this.trunk.display();
        this.branches.forEach(branch => branch.displayTrunk());
        this.scene.popMatrix();
    }

    displayLeaves() {
        this.scene.pushMatrix();
        this.leavesAlbedo.bind(0);
        this.leavesHeightMap.bind(1);
        this.leavesNormalMap.bind(2);
        this.leavesShader.setUniformsValues({ uSampler: 0, uHeightMap: 1, uNormalMap: 2, uLightDir: [0.6, 1.0, 0.8] });
        this.scene.setActiveShader(this.leavesShader);
        this.leavesMat.apply();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.pushMatrix();
        this.scene.translate(0, 5 *(this.height - 20) / 3, 0);
        this.scene.scale(2 * this.leavesRadius / 3, 2 * this.leavesRadius / 3, 2 * this.leavesRadius / 3);
        this.spheres.forEach(sphere => sphere.display());
        this.scene.popMatrix();

        this.branches.forEach(branch => branch.displayLeaves());

        this.scene.popMatrix();
    }

    enableNormalViz() {
        this.trunk.enableNormalViz();
        this.spheres.forEach(sphere => sphere.enableNormalViz());
    }

    disableNormalViz() {
        this.trunk.disableNormalViz();
        this.spheres.forEach(sphere => sphere.disableNormalViz());
    }
}

export class MyBranch extends CGFobject {
    constructor(scene, length, radius, posX = 0, posY = 0, posZ = 0, azimuthDeg = 0, tiltDeg = -30, offset = 0, trunkMat = null, trunkShader = null, leavesMat = null, leavesShader = null) {
        super(scene);

        this.length = length ?? 5;
        this.radius = radius ?? 0.5;

        this.posX = posX;
        this.posY = posY;
        this.posZ = posZ;

        this.azimuth = azimuthDeg * Math.PI / 180.0;
        this.tilt = tiltDeg * Math.PI / 180.0;
        this.offset = offset ?? 0;

        this.trunkMat = trunkMat;
        this.trunkShader = trunkShader;
        this.leavesMat = leavesMat;
        this.leavesShader = leavesShader;

        this.branch = new MyCylinder(this.scene, this.length, this.radius);
        this.leaf = new MySphere(this.scene, 12, 8, false, false);
    }

    display() {
        this.displayTrunk();
        this.displayLeaves();
    }

    displayTrunk() {
        this.scene.pushMatrix();

        this.scene.translate(this.posX, this.posY, this.posZ);

        this.scene.rotate(this.tilt, 0, 1, 0);
        this.scene.rotate(this.azimuth, 0, 0, 1);
        if (this.offset !== 0) this.scene.translate(this.offset, 0, 0);

        if (this.trunkShader) this.scene.setActiveShader(this.trunkShader);
        if (this.trunkMat) this.trunkMat.apply();
        this.branch.display();
        this.scene.popMatrix();
    }

    displayLeaves() {
        this.scene.pushMatrix();

        this.scene.translate(this.posX, this.posY, this.posZ);

        this.scene.rotate(this.tilt, 0, 1, 0);
        this.scene.rotate(this.azimuth, 0, 0, 1);
        if (this.offset !== 0) this.scene.translate(this.offset, 0, 0);

        if (this.leavesShader) this.scene.setActiveShader(this.leavesShader);
        if (this.leavesMat) this.leavesMat.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, this.length, 0);
        const leafScale = Math.max(0.5, this.length * 0.18);
        this.scene.scale(leafScale, leafScale, leafScale);
        this.leaf.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }
}
