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

  initKeys() {
    // create reference from the scene to the GUI
    this.scene.gui=this;

    // disable the processKeyboard function
    this.processKeyboard=function(){};

    // create a named array to store which keys are being pressed
    this.activeKeys={};
  }

  processKeyDown(event) {
    // called when a key is pressed down
    // mark it as active in the array
    this.activeKeys[event.code]=true;
  }

  processKeyUp(event) {
    // called when a key is released, mark it as inactive in the array
    this.activeKeys[event.code]=false;
  }

  isKeyPressed(keyCode) {
    // returns true if a key is marked as pressed, false otherwise
    return this.activeKeys[keyCode] || false;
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
      return ctrl;
    };

    const addHealthBarStat = (folder, obj, prop, label) => {
      const ctrl = addReadOnlyStat(folder, obj, prop, label);
      const row = ctrl.domElement;
      row.style.display = "flex";
      row.style.alignItems = "center";

      const barWrap = document.createElement("div");
      barWrap.style.height = "20px";
      barWrap.style.width = "200%";
      barWrap.style.background = "#727272";
      barWrap.style.overflow = "hidden";
      barWrap.style.position = "relative";
      barWrap.style.borderRadius = "5px"
      barWrap.style.marginTop = "4px";
      barWrap.style.marginLeft = "4px";

      const barFill = document.createElement("div");
      barFill.style.height = "100%";
      barFill.style.width = "0%";
      barFill.style.background = "#48c774";
      barFill.style.transition = "width 0.2s linear, background 0.2s linear";
      barFill.style.borderRadius = "5px";

      barWrap.appendChild(barFill);
      row.appendChild(barWrap);

      const maxHealth = Number.isFinite(this.scene.maxHealth) ? this.scene.maxHealth : 100;
      const updateBar = () => {
        const value = Number(obj[prop] ?? 0);
        const percent = maxHealth > 0 ? Math.max(0, Math.min(100, (value / maxHealth) * 100)) : 0;
        barFill.style.width = percent.toFixed(1) + "%";
        barFill.style.background = percent > 60 ? "#48c774" : percent > 30 ? "#f2c14e" : "#ef476f";
      };

      updateBar();
      setInterval(updateBar, 200);
      return ctrl;
    };

    // Game Statistics
    const statsFolder = this.gui.addFolder('Stats');
    addReadOnlyStat(statsFolder, this.scene, "score", "Score");
    addHealthBarStat(statsFolder, this.scene, "health", "Health Points");
    addReadOnlyStat(statsFolder, this.scene, "haystacksDelivered", "Total Haystacks Delivered");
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
    controlsFolder.add(this.scene, 'cameraMode', ["Free", "Trailing Wagon", "Facing Wagon", "Above Wagon"]);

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

    this.initKeys();

    return true;
  }
}
