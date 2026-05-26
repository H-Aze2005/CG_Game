import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { MyCylinder } from "./MyCylinder.js";
import { MyCone } from "./MyCone.js";
import { createSeededRandom } from "../MyGroundPaths.js";

/**
 * Pine tree: 
 */
export class MyPineTree extends CGFobject {
    constructor(scene, posX, posY, posZ, scale, treeSeed = Date.now()) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.height = 50 * (scale ?? 1);
        this.trunkRadius = 3 * (scale ?? 1);
        this.leavesRadius = 20 * (scale ?? 1);
        this.treeSeed = treeSeed;

        this.initBuffers();
        this.initMat();
    }

    initBuffers() {
        const random = createSeededRandom(`${this.treeSeed}:pine`);
        let randomTrunkHeight = Math.floor(random() * 20);
        this.trunk = new MyCylinder(this.scene, this.height + randomTrunkHeight, this.trunkRadius);

        let randomTilt1 = random() * 6 - 3;
        let randomTilt2 = random() * 6 - 3;
        let randomTilt3 = random() * 6 - 3;
        this.cones = [
            new MyCone(this.scene, this.height * 0.55, this.leavesRadius * 0.4, 0, (this.height + randomTrunkHeight) * 1.70, 0, randomTilt3),
            new MyCone(this.scene, this.height * 0.65, this.leavesRadius * 0.6, 0, (this.height + randomTrunkHeight) * 1.30, 0, randomTilt2),
            new MyCone(this.scene, this.height * 0.75, this.leavesRadius * 0.8, 0, (this.height + randomTrunkHeight) * 0.80, 0, randomTilt1)
        ];
    }

    initMat() {

        // --- TRUNK MATERIAL ---
        this.trunkAlbedo = new CGFtexture(this.scene, 'textures/birch_bark/birch-bark_albedo.png');
        this.trunkHeightMap = new CGFtexture(this.scene, 'textures/birch_bark/birch-bark_height.png');
        this.trunkRoughnessMap = new CGFtexture(this.scene, 'textures/birch_bark/birch-bark_roughness.png');
        
        this.trunkMat = new CGFappearance(this.scene);
        this.trunkMat.setAmbient(1, 1, 1, 1);
        this.trunkMat.setDiffuse(1, 1, 1, 1);
        this.trunkMat.setSpecular(1, 1, 1, 1);
        this.trunkMat.setShininess(10.0);
        this.trunkMat.setTexture(this.trunkAlbedo);
        this.trunkMat.setTextureWrap('REPEAT', 'REPEAT');

        this.trunkShader = new CGFshader(
            this.scene.gl,
            'shaders/tree/trunkPine.vert',
            'shaders/tree/trunkPine.frag'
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
        this.trunkShader.setUniformsValues({ uSampler: 0, uHeightMap: 1, uRoughnessMap: 2 });
        this.scene.setActiveShader(this.trunkShader);
        this.trunkMat.apply();
        this.trunk.display();
        
        this.scene.popMatrix();
    }

    displayLeaves() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);

        this.leavesAlbedo.bind(0);
        this.leavesHeightMap.bind(1);
        this.leavesNormalMap.bind(2);
        this.leavesShader.setUniformsValues({ uSampler: 0, uHeightMap: 1, uNormalMap: 2, uLightDir: [0.0, 0.0, 1.0] });
        this.scene.setActiveShader(this.leavesShader);
        this.leavesMat.apply();
        this.cones.forEach(cone => cone.display());
        
        this.scene.popMatrix();
    }

    enableNormalViz() {
        this.trunk.enableNormalViz();
        this.cones.forEach(cone => cone.enableNormalViz());
    }

    disableNormalViz() {
        this.trunk.disableNormalViz();
        this.cones.forEach(cone => cone.disableNormalViz());
    }
}
