import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { MyCylinder } from "./MyCylinder.js";
import { MySphere } from "./MySphere.js";

/**
 * Flower: 
 */
export class MyFlower extends CGFobject {
    constructor(scene, posX, posY, posZ, height, petalNr, petalColor = null, pistilColor = null) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.height = height ?? 5;
        this.petalNr = petalNr ?? 4;
        this.leafNr = 2;

        this.petalColor = petalColor ?? Math.floor(Math.random() * 3);
        this.pistilColor = pistilColor ?? Math.floor(Math.random() * 2);

        this.initBuffers();
        this.initMat(this.petalColor, this.pistilColor);
    }

    initBuffers() {
        this.stem = new MyCylinder(this.scene, this.height, 0.12);
        this.pistil = new MySphere(this.scene, 12, 8);
        
        this.petals = [];
        for (let i = 0; i < this.petalNr; i++) {
            const petal = new MySphere(this.scene, 8, 6);
            this.petals.push(petal);
        }

        this.leaves = [];
        for (let i = 0; i < this.leafNr; i++) {
            const leaf = new MySphere(this.scene, 8, 6);
            this.leaves.push(leaf);
        }
    }

    initMat(petalColor, pistilColor) {

        if (!MyFlower.sharedFlowersShader) {
            MyFlower.sharedFlowersShader = new CGFshader(
                this.scene.gl,
                'shaders/flower/flowers.vert',
                'shaders/flower/flowers.frag'
            );
        }
        this.flowersShader = MyFlower.sharedFlowersShader;

        // --- STEM MATERIAL ---
        if (!MyFlower.sharedStemTex) {
            MyFlower.sharedStemTex = new CGFtexture(this.scene, 'textures/flower/flower-stem_albedo.png');
        }
        this.stemAlbedo = MyFlower.sharedStemTex;

        this.stemMat = new CGFappearance(this.scene);
        this.stemMat.setAmbient(1, 1, 1, 1);
        this.stemMat.setDiffuse(1, 1, 1, 1);
        this.stemMat.setSpecular(1, 1, 1, 1);
        this.stemMat.setShininess(10.0);
        this.stemMat.setTexture(this.stemAlbedo);
        this.stemMat.setTextureWrap('REPEAT', 'REPEAT');

        // --- PISTIL MATERIAL ---
        if (!MyFlower.sharedPistilTex) MyFlower.sharedPistilTex = {};
        if (!MyFlower.sharedPistilTex[pistilColor]) {
            const pistilTextures = [
                'textures/flower/flower-pistil-yellow_albedo.png',
                'textures/flower/flower-pistil-orange_albedo.png',
            ];
            MyFlower.sharedPistilTex[pistilColor] = new CGFtexture(this.scene, pistilTextures[pistilColor]);
        }
        this.pistilAlbedo = MyFlower.sharedPistilTex[pistilColor];

        this.pistilMat = new CGFappearance(this.scene);
        this.pistilMat.setAmbient(1, 1, 1, 1);
        this.pistilMat.setDiffuse(1, 1, 1, 1);
        this.pistilMat.setSpecular(1, 1, 1, 1);
        this.pistilMat.setShininess(10.0);
        this.pistilMat.setTexture(this.pistilAlbedo);
        this.pistilMat.setTextureWrap('REPEAT', 'REPEAT');

        // --- PETAL MATERIAL ---
        if (!MyFlower.sharedPetalTex) MyFlower.sharedPetalTex = {};
        if (!MyFlower.sharedPetalTex[petalColor]) {
            const petalTextures = [
                'textures/flower/flower-petal-white_albedo.png',
                'textures/flower/flower-petal-pink_albedo.png',
                'textures/flower/flower-petal-blue_albedo.png',
            ];
            MyFlower.sharedPetalTex[petalColor] = new CGFtexture(this.scene, petalTextures[petalColor]);
        }
        this.petalAlbedo = MyFlower.sharedPetalTex[petalColor];


        this.petalsMat = new CGFappearance(this.scene);
        this.petalsMat.setAmbient(1, 1, 1, 1);
        this.petalsMat.setDiffuse(1, 1, 1, 1);
        this.petalsMat.setSpecular(1, 1, 1, 1);
        this.petalsMat.setShininess(10.0);
        this.petalsMat.setTexture(this.petalAlbedo);
        this.petalsMat.setTextureWrap('REPEAT', 'REPEAT');

        // --- LEAF MATERIAL ---
        if (!MyFlower.sharedLeafTex) {
            MyFlower.sharedLeafTex = new CGFtexture(this.scene, 'textures/flower/flower-leaf_albedo.png');
        }
        this.leafAlbedo = MyFlower.sharedLeafTex;

        this.leafMat = new CGFappearance(this.scene);
        this.leafMat.setAmbient(1, 1, 1, 1);
        this.leafMat.setDiffuse(1, 1, 1, 1);
        this.leafMat.setSpecular(1, 1, 1, 1);
        this.leafMat.setShininess(10.0);
        this.leafMat.setTexture(this.leafAlbedo);
        this.leafMat.setTextureWrap('REPEAT', 'REPEAT');
    }
    
    display() {

        this.flowersShader.setUniformsValues({ uSampler: 0 });
        this.scene.setActiveShader(this.flowersShader);
        
        // Draw stem
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.stemAlbedo.bind(0);
        this.stemMat.apply();
        this.stem.display();
        this.scene.popMatrix();

        // Draw pistil
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY + this.height, this.posZ);
        this.scene.scale(0.5, 0.5, 0.5);
        this.pistilAlbedo.bind(0);
        this.pistilMat.apply();
        this.pistil.display();
        this.scene.popMatrix();

        // Draw petals
        this.scene.pushMatrix();
        this.petalAlbedo.bind(0);
        this.petalsMat.apply();

        const angleBetweenPetals = 360 / this.petalNr;
        const angleOffset = (this.petalNr % 2 === 0) ? angleBetweenPetals / 2 : 0;
        
        for (let i = 0; i < this.petalNr; i++) {
            this.scene.pushMatrix();
            const angle = angleBetweenPetals * i + angleOffset;
            this.scene.translate(this.posX, this.posY + this.height, this.posZ);
            this.scene.rotate(angle * Math.PI / 180, 0, 0, 1);
            this.scene.translate(0, 1, 0);
            this.scene.scale(0.6, 1, 0.2);
            this.petals[i].display();
            this.scene.popMatrix();
        }
        
        this.scene.popMatrix();

        // Draw leaves
        this.scene.pushMatrix();
        this.leafAlbedo.bind(0);
        this.leafMat.apply();

        for (let i = 0; i < this.leafNr; i++) {
            this.scene.pushMatrix();
            const angle = (30 * Math.PI / 180) * (i * 2 - 1);
            this.scene.translate(this.posX, this.posY + this.height / 3, this.posZ);
            this.scene.rotate(angle, 0, 0, 1);
            this.scene.translate((-1) ** i * 0.25, 0, 0);
            this.scene.scale(0.4, 0.8, 0.1);
            this.leaves[i].display();
            this.scene.popMatrix();
        }
        this.scene.popMatrix();

    }

    enableNormalViz() {
        this.stem.enableNormalViz();
        this.pistil.enableNormalViz();
        this.petals.forEach(petal => petal.enableNormalViz());
        this.leaves.forEach(leaf => leaf.enableNormalViz());
    }

    disableNormalViz() {
        this.stem.disableNormalViz();
        this.pistil.disableNormalViz();
        this.petals.forEach(petal => petal.disableNormalViz());
        this.leaves.forEach(leaf => leaf.disableNormalViz());
    }
}
