import { CGFinterface, dat } from "../lib/CGF.js";

export class MyInterface extends CGFinterface {
  constructor() {
    super();
  }

  scheduleSceneRefresh(callback) {
    if (this.sceneRefreshTimer) {
      clearTimeout(this.sceneRefreshTimer);
    }

    this.sceneRefreshTimer = setTimeout(callback, 120);
  }


  init(application) {
    super.init(application);
    this.gui = new dat.GUI();

    // Helper function to create read only inputs
    const addReadOnlyStat = (folder, obj, prop, label) => {
      const ctrl = folder.add(obj, prop).name(label);
      ctrl.listen();

      const input = ctrl.domElement.querySelector("input");
      if (input) {
        input.setAttribute("readonly", "true");
        input.style.pointerEvents = "none";
        input.style.fontWeight = "bold";
      }
    }

    // Game Statistics
    const statsFolder = this.gui.addFolder('Stats');
    addReadOnlyStat(statsFolder, this.scene, "score", "Score");
    addReadOnlyStat(statsFolder, this.scene, "health", "Health Points");
    addReadOnlyStat(statsFolder, this.scene, "baleDelivered", "Total Bales Delivered");
    addReadOnlyStat(statsFolder, this.scene, "fps", "FPS");
    statsFolder.open();

    // General Controls
    const controlsFolder = this.gui.addFolder('Control');
    controlsFolder.add(this.scene, "displayAxis").name("Show Axis");
    controlsFolder.add(this.scene, "displayClouds").name("Show Clouds");
    controlsFolder.add(this.scene, 'displayNormals').name('Display Normals');
    controlsFolder.add(this.scene, 'seed', 0, 1000000, 1).name('Seed').onChange((value) => {
        this.scheduleSceneRefresh(() => this.scene.setSeed(value));
    });

    // Scene Elements
    const groundElemsFolder = this.gui.addFolder('Ground Elements');
    groundElemsFolder.add(this.scene, 'treeCount', 0, 50, 1).name('Tree Count').onChange(() => {
      this.scheduleSceneRefresh(() => this.scene.rebuildTrees());
    });
    groundElemsFolder.add(this.scene, 'flowerCount', 0, 200, 1).name('Flower Count').onChange(() => {
      this.scheduleSceneRefresh(() => this.scene.rebuildFlowers());
    });
    groundElemsFolder.add(this.scene, 'grassCount', 0, 200, 1).name('Grass Count').onChange(() => {
      this.scheduleSceneRefresh(() => this.scene.rebuildGrass());
    });
    groundElemsFolder.add(this.scene, 'rockCount', 10, 500, 10).name('Rock Count').onChange((value) => {
        this.scheduleSceneRefresh(() => this.scene.rebuildRocks());
    });

    return true;
  }
}
