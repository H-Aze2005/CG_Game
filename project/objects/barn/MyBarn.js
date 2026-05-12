import { CGFobject, CGFappearance } from '../../../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig } from "./MyTriangleBig.js";

export class MyBarn extends CGFobject {
    constructor(scene) {
        super(scene);

        this.triangleBig   = new MyTriangleBig(scene);
        this.triangle      = new MyTriangle(scene);
        this.triangleSmall = new MyTriangleSmall(scene);
        this.diamond       = new MyDiamond(scene);
        this.parallelogram = new MyParallelogram(scene);

        // Red barn body
        this.matBody = new CGFappearance(scene);
        this.matBody.setAmbient(0.75, 0.10, 0.10, 1);
        this.matBody.setDiffuse(0.75, 0.10, 0.10, 1);
        this.matBody.setSpecular(0.2, 0.1, 0.1, 1);
        this.matBody.setShininess(20);

        // Darker red roof
        this.matRoof = new CGFappearance(scene);
        this.matRoof.setAmbient(0.50, 0.06, 0.06, 1);
        this.matRoof.setDiffuse(0.50, 0.06, 0.06, 1);
        this.matRoof.setSpecular(0.2, 0.1, 0.1, 1);
        this.matRoof.setShininess(20);

        // Yellow door / trim
        this.matDoor = new CGFappearance(scene);
        this.matDoor.setAmbient(0.90, 0.75, 0.10, 1);
        this.matDoor.setDiffuse(0.90, 0.75, 0.10, 1);
        this.matDoor.setSpecular(0.3, 0.3, 0.1, 1);
        this.matDoor.setShininess(20);

        // Blue silo
        this.matSilo = new CGFappearance(scene);
        this.matSilo.setAmbient(0.25, 0.45, 0.80, 1);
        this.matSilo.setDiffuse(0.25, 0.45, 0.80, 1);
        this.matSilo.setSpecular(0.3, 0.3, 0.5, 1);
        this.matSilo.setShininess(40);

        // Orange trim
        this.matTrim = new CGFappearance(scene);
        this.matTrim.setAmbient(0.90, 0.40, 0.05, 1);
        this.matTrim.setDiffuse(0.90, 0.40, 0.05, 1);
        this.matTrim.setSpecular(0.3, 0.2, 0.1, 1);
        this.matTrim.setShininess(20);
    }

    // ---------------------------------------------------------------
    // Helper: draw the gable face pieces in their local XY coords.
    // Called for both front (z=0) and back (wrapped in a parent rotate).
    // ---------------------------------------------------------------
    _drawGableFace() {
        const s = this.scene;

        // --- Body wall (8 wide × 4 tall) ---
        this.matBody.apply();

        // bottom-left up-triangle  → covers x=[−4,0], y=[0,2]
        s.pushMatrix();
        s.translate(-2, 0, 0);
        this.triangleBig.display();
        s.popMatrix();

        // bottom-right up-triangle → covers x=[0,4], y=[0,2]
        s.pushMatrix();
        s.translate(2, 0, 0);
        this.triangleBig.display();
        s.popMatrix();

        // top-left inverted triangle → covers x=[−4,0], y=[2,4]
        s.pushMatrix();
        s.translate(-2, 4, 0);
        s.rotate(Math.PI, 0, 0, 1);
        this.triangleBig.display();
        s.popMatrix();

        // top-right inverted triangle → covers x=[0,4], y=[2,4]
        s.pushMatrix();
        s.translate(2, 4, 0);
        s.rotate(Math.PI, 0, 0, 1);
        this.triangleBig.display();
        s.popMatrix();

        // --- Gable triangle (peaks at y=7) ---
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(0, 4, 0);
        s.scale(2, 1.5, 1);     // base: 4→8, height: 2→3 → peak at y=7
        this.triangleBig.display();
        s.popMatrix();

        // --- Door (centred at x=0, y=0..2) ---
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(0, 1, 0);
        this.diamond.display();
        s.popMatrix();

        // --- Loft window in gable ---
        this.matTrim.apply();
        s.pushMatrix();
        s.translate(0, 5.5, 0);
        s.scale(0.35, 0.35, 1);
        this.diamond.display();
        s.popMatrix();
    }

    // ---------------------------------------------------------------
    // Helper: draw the rectangular side wall in local XY coords.
    // Wall spans local x=[0,6] (depth), y=[0,4] (height).
    // ---------------------------------------------------------------
    _drawSideWall() {
        const s = this.scene;
        this.matBody.apply();

        // row 0-2: three up-triangles along depth
        s.pushMatrix();
        s.translate(1, 0, 0);
        this.triangleBig.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(3, 0, 0);
        s.rotate(Math.PI, 0, 0, 1);
        s.translate(0, -4, 0);
        this.triangleBig.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(5, 0, 0);
        this.triangleBig.display();
        s.popMatrix();

        // row 2-4: inverted copies on top
        s.pushMatrix();
        s.translate(1, 4, 0);
        s.rotate(Math.PI, 0, 0, 1);
        this.triangleBig.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(3, 4, 0);
        this.triangleBig.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(5, 4, 0);
        s.rotate(Math.PI, 0, 0, 1);
        this.triangleBig.display();
        s.popMatrix();

        // Gable triangle on side wall (height 3, peaking at local x=3)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(3, 4, 0);
        s.rotate(-Math.PI / 2, 0, 0, 1);  // point rightward → up
        s.scale(1, 1.5, 1);
        this.triangleBig.display();
        s.popMatrix();
    }

    // ---------------------------------------------------------------
    // Helper: draw a single silo face in local XY, 2 wide × 8 tall.
    // ---------------------------------------------------------------
    _drawSiloFace() {
        const s = this.scene;
        this.matSilo.apply();

        // 4 parallelogram strips stacked (each ~0.5 wide × 2 tall after scale)
        // MyParallelogram spans x=[0,3], y=[0,1]; we scale to fit 2×2 sections
        for (let row = 0; row < 4; row++) {
            s.pushMatrix();
            s.translate(-0.25, row * 2, 0);
            s.scale(2 / 3, 2, 1);
            this.parallelogram.display();
            s.popMatrix();
        }

        // Dome cap: small diamond centred at (1, 8)
        this.matTrim.apply();
        s.pushMatrix();
        s.translate(1, 8, 0);
        s.scale(0.6, 0.6, 1);
        this.diamond.display();
        s.popMatrix();
    }

    // ---------------------------------------------------------------
    // Main display
    // ---------------------------------------------------------------
    display() {
        const s = this.scene;

        // Roof slope angle: rise=3 over run=4 → atan2(4,3) ≈ 53.13°
        const slopeAngle = Math.atan2(4, 3);

        // ============================================================
        // A. FRONT GABLE FACE  (z = 0)
        // ============================================================
        this._drawGableFace();

        // ============================================================
        // B. BACK GABLE FACE  (z = −6, mirrored)
        // ============================================================
        s.pushMatrix();
        s.translate(0, 0, -6);
        s.rotate(Math.PI, 0, 1, 0);
        this._drawGableFace();
        s.popMatrix();

        // ============================================================
        // C. LEFT ROOF SLOPE
        // Peak at ridge midpoint (0, 7, −3), base on left eave (x=−4, y=4)
        // Transform derivation: scale → rotate-Y → rotate-Z → translate
        // ============================================================
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-4, 4, -3);
        s.rotate(-slopeAngle, 0, 0, 1);   // tilt peak toward +X, +Y
        s.rotate(-Math.PI / 2, 0, 1, 0);  // lay base along Z
        s.scale(1.5, 2.5, 1);             // base 4→6 (depth), height 2→5 (slope len)
        this.triangleBig.display();
        s.popMatrix();

        // ============================================================
        // D. RIGHT ROOF SLOPE  (mirror of C)
        // ============================================================
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(4, 4, -3);
        s.rotate(slopeAngle, 0, 0, 1);    // tilt peak toward −X, +Y
        s.rotate(-Math.PI / 2, 0, 1, 0);
        s.scale(1.5, 2.5, 1);
        this.triangleBig.display();
        s.popMatrix();

        // ============================================================
        // E. LEFT SIDE WALL  (x = −4 plane)
        // Rotate −90° around Y so local +X points along world +Z
        // ============================================================
        s.pushMatrix();
        s.translate(-4, 0, 0);
        s.rotate(-Math.PI / 2, 0, 1, 0);
        this._drawSideWall();
        s.popMatrix();

        // ============================================================
        // F. RIGHT SIDE WALL  (x = +4 plane, faces outward)
        // ============================================================
        s.pushMatrix();
        s.translate(4, 0, -6);
        s.rotate(Math.PI / 2, 0, 1, 0);
        this._drawSideWall();
        s.popMatrix();

        // ============================================================
        // G. SILO  (x = 4..6, y = 0..8, z = −0.5..−2.5)
        //    Each face is 2 wide × 8 tall in its local XY plane.
        // ============================================================

        // G1 — silo front face (z = −0.5)
        s.pushMatrix();
        s.translate(4, 0, -0.5);
        this._drawSiloFace();
        s.popMatrix();

        // G2 — silo back face (z = −2.5, mirrored)
        s.pushMatrix();
        s.translate(6, 0, -2.5);
        s.rotate(Math.PI, 0, 1, 0);
        this._drawSiloFace();
        s.popMatrix();

        // G3 — silo right face (x = 6)
        s.pushMatrix();
        s.translate(6, 0, -0.5);
        s.rotate(Math.PI / 2, 0, 1, 0);
        this._drawSiloFace();
        s.popMatrix();

        // G4 — silo left face (x = 4, faces barn wall)
        s.pushMatrix();
        s.translate(4, 0, -2.5);
        s.rotate(-Math.PI / 2, 0, 1, 0);
        this._drawSiloFace();
        s.popMatrix();
    }
}
