import { CGFinterface, dat } from "../lib/CGF.js";

export class MyInterface extends CGFinterface {
  constructor() {
    super();
  }

  init(application) {
    super.init(application);
    this.gui = new dat.GUI();

    this.gui.add(this.scene, "displayAxis").name("Show Axis");
    this.gui.add(this.scene, "displayClouds").name("Show Clouds");
    this.gui.add(this.scene, 'displayNormals').name('Display Normals');
    this.gui.add(this.scene, 'seed', 0, 1000000, 1).name('Seed').onChange((value) => {
        this.scene.setSeed(value);
    });

    const groundElemsFolder = this.gui.addFolder('Ground Elements');
    groundElemsFolder.add(this.scene, 'treeCount', 0, 50, 1).name('Tree Count').onChange(() => {
      this.scene.setSeed(this.scene.seed);
    });
    groundElemsFolder.add(this.scene, 'flowerCount', 0, 200, 1).name('Flower Count').onChange(() => {
      this.scene.setSeed(this.scene.seed);
    });
    groundElemsFolder.add(this.scene, 'grassCount', 0, 200, 1).name('Grass Count').onChange(() => {
      this.scene.setSeed(this.scene.seed);
    });
    groundElemsFolder.add(this.scene, 'rockCount', 10, 500, 10).name('Rock Count').onChange((value) => {
        this.scene.setSeed(this.scene.seed);
    });
    groundElemsFolder.open();

    return true;
  }
}
