import { CGFobject } from '../../lib/CGF.js';
import { createSeededRandom } from '../MyGroundPaths.js';
import { MyOakTree } from './MyOakTree.js';
import { MyPineTree } from './MyPineTree.js';

export class MyTrees extends CGFobject {
    constructor(scene, treeCount = 20, treeSeed = Date.now(), terrainRadius = null) {
        super(scene);
        this.treeCount = treeCount;
        this.treeSeed = treeSeed;
        this.terrainRadius = terrainRadius ?? this.scene.terrainRadius ?? 800;
        this.scatterRadius = this.terrainRadius * 0.92;
        this.maxPlacementTries = 60;
        this.pathClearance = 10.0;

        this.trees = this.generateTrees();
    }

    generateTrees() {
        const random = createSeededRandom(`${this.treeSeed}:trees`);
        const trees = [];

        for (let index = 0; index < this.treeCount; index++) {
            const placement = this.generatePlacement(random);
            const isOak = random() < 0.5;
            const scale = 0.65 + Math.pow(random(), 0.75) * 0.9;
            const treeSeed = `${this.treeSeed}:${isOak ? 'oak' : 'pine'}:${index}`;

            trees.push(
                isOak
                    ? new MyOakTree(this.scene, placement.x, placement.y, placement.z, scale, treeSeed)
                    : new MyPineTree(this.scene, placement.x, placement.y, placement.z, scale, treeSeed)
            );
        }

        return trees;
    }

    generatePlacement(random) {
        let x = 0;
        let z = 0;
        const radiusSq = this.scatterRadius * this.scatterRadius;

        for (let attempt = 0; attempt < this.maxPlacementTries; attempt++) {
            const radialT = Math.sqrt(random());
            const angle = random() * Math.PI * 2.0;
            x = Math.cos(angle) * this.scatterRadius * radialT;
            z = Math.sin(angle) * this.scatterRadius * radialT;

            if (x * x + z * z > radiusSq) {
                continue;
            }

            const onPath = this.scene.ground?.isNearPath
                ? this.scene.ground.isNearPath(x, z, this.pathClearance)
                : false;

            if (onPath) continue;
            if (this.scene.isPositionClear && !this.scene.isPositionClear(x, z)) continue;

            return { x, y: this.sampleGroundHeight(x, z), z };
        }

        return { x, y: this.sampleGroundHeight(x, z), z };
    }

    sampleGroundHeight(x, z) {
        return this.scene.ground?.getHeightAt ? this.scene.ground.getHeightAt(x, z) : 0.0;
    }

    getHitboxes() {
        return this.trees.map(tree => {
            const trunkRadius = (tree.scale ?? 1.0) * 5.0;
            return {
                cx: tree.posX ?? tree.x ?? 0,
                cz: tree.posZ ?? tree.z ?? 0,
                radius: trunkRadius,
            };
        });
    }

    display() {
        if (!this.trees.length) {
            return;
        }

        for (const tree of this.trees) {
            tree.displayTrunk();
        }

        for (const tree of this.trees) {
            tree.displayLeaves();
        }

        this.scene.setActiveShader(this.scene.defaultShader);
    }
}