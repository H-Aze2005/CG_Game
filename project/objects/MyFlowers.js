import { CGFobject } from "../../lib/CGF.js";
import { createSeededRandom } from "../MyGroundPaths.js";
import { MyFlower } from "./MyFlower.js";

export class MyFlowers extends CGFobject {
    constructor(scene, flowerCount = 30, flowerSeed = Date.now(), terrainRadius = null) {
        super(scene);

        this.flowerCount = flowerCount;
        this.flowerSeed = flowerSeed;
        this.terrainRadius = terrainRadius ?? this.scene.terrainRadius ?? 800;
        this.scatterRadius = this.terrainRadius * 0.9;
        this.maxPlacementTries = 60;
        this.pathClearance = 5.0;
        this.flowers = this.generateFlowers();
    }

    generateFlowers() {
        const random = createSeededRandom(`${this.flowerSeed}:flowers`);
        const flowers = [];

        for (let index = 0; index < this.flowerCount; index++) {
            const placement = this.generatePlacement(random);
            const height = 3.0 + random() * 3.0;
            const petalNr = 3 + Math.floor(random() * 3);
            const petalColor = Math.floor(random() * 3);
            const pistilColor = Math.floor(random() * 2);

            flowers.push(
                new MyFlower(
                    this.scene,
                    placement.x,
                    placement.y,
                    placement.z,
                    height,
                    petalNr,
                    petalColor,
                    pistilColor
                )
            );
        }

        return flowers;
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

            return {
                x,
                y: this.sampleGroundHeight(x, z),
                z,
            };
        }

        return {
            x,
            y: this.sampleGroundHeight(x, z),
            z,
        };
    }

    sampleGroundHeight(x, z) {
        return this.scene.ground?.getHeightAt ? this.scene.ground.getHeightAt(x, z) : 0.0;
    }

    display() {
        for (const flower of this.flowers) {
            flower.display();
        }

        this.scene.setActiveShader(this.scene.defaultShader);
    }
}