import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { MyCylinder } from "./MyCylinder.js";
import { MyCone } from "./MyCone.js";

/**
 * Pine tree: 
 */
export class MyPineTree extends CGFobject {
    constructor(scene, posX, posY, posZ, scale) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.height = 50 * (scale ?? 1);
        this.trunkRadius = 3 * (scale ?? 1);
        this.leavesRadius = 20 * (scale ?? 1);

        this.initBuffers();
        this.initMat();
    }

    initBuffers() {
        let randomTrunkHeight = Math.floor(Math.random() * 10);
        this.trunk = new MyCylinder(this.scene, this.height + randomTrunkHeight, this.trunkRadius);

        let randomTilt1 = Math.random() * 10 - 5;
        let randomTilt2 = Math.random() * 10 - 5;
        let randomTilt3 = Math.random() * 10 - 5;
        this.cones = [
            new MyCone(this.scene, this.height / 2, this.leavesRadius, 0, this.height * 0.6 + randomTrunkHeight, 0, randomTilt1),
            new MyCone(this.scene, this.height / 3, this.leavesRadius * 0.8, 0, this.height + randomTrunkHeight, 0, randomTilt2),
            new MyCone(this.scene, this.height / 4, this.leavesRadius * 0.6, 0, this.height * 1.3 + randomTrunkHeight, 0, randomTilt3)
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
            'shaders/pineTree/trunkPine.vert',
            'shaders/pineTree/trunkPine.frag'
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
            'shaders/pineTree/leaves.vert',
            'shaders/pineTree/leaves.frag'
        );
    }
    
    display() {
        this.scene.pushMatrix();
        this.scene.translate(0, 0, -10);
        this.scene.translate(this.posX, this.posY, this.posZ);
        
        this.trunkAlbedo.bind(0);
        this.trunkHeightMap.bind(1);
        this.trunkRoughnessMap.bind(2);
        this.trunkShader.setUniformsValues({ uSampler: 0, uHeightMap: 1, uRoughnessMap: 2 });
        this.scene.setActiveShader(this.trunkShader);
        this.trunkMat.apply();
        this.trunk.display();
        
        this.leavesAlbedo.bind(0);
        this.leavesHeightMap.bind(1);
        this.leavesNormalMap.bind(2);
        this.leavesShader.setUniformsValues({ uSampler: 0, uHeightMap: 1, uNormalMap: 2, uLightDir: [0.0, 0.0, 1.0] });
        this.scene.setActiveShader(this.leavesShader);
        this.leavesMat.apply();
        this.cones.forEach(cone => cone.display());
        
        this.scene.setActiveShader(this.scene.defaultShader);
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
