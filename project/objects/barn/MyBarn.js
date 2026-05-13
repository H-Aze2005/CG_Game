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
        this.matBody.setEmission(0.35, 0.05, 0.05, 1);
        this.matBody.setShininess(20);

        // Darker red roof
        this.matRoof = new CGFappearance(scene);
        this.matRoof.setAmbient(0.50, 0.06, 0.06, 1);
        this.matRoof.setDiffuse(0.50, 0.06, 0.06, 1);
        this.matRoof.setSpecular(0.2, 0.1, 0.1, 1);
        this.matRoof.setEmission(0.22, 0.03, 0.03, 1);
        this.matRoof.setShininess(20);

        // Yellow door / trim
        this.matDoor = new CGFappearance(scene);
        this.matDoor.setAmbient(0.90, 0.75, 0.10, 1);
        this.matDoor.setDiffuse(0.90, 0.75, 0.10, 1);
        this.matDoor.setSpecular(0.3, 0.3, 0.1, 1);
        this.matDoor.setEmission(0.40, 0.33, 0.05, 1);
        this.matDoor.setShininess(20);

        // Blue silo
        this.matSilo = new CGFappearance(scene);
        this.matSilo.setAmbient(0.25, 0.45, 0.80, 1);
        this.matSilo.setDiffuse(0.25, 0.45, 0.80, 1);
        this.matSilo.setSpecular(0.3, 0.3, 0.5, 1);
        this.matSilo.setEmission(0.12, 0.22, 0.40, 1);
        this.matSilo.setShininess(40);

        // Orange trim (bright)
        this.matTrim = new CGFappearance(scene);
        this.matTrim.setAmbient(0.90, 0.40, 0.05, 1);
        this.matTrim.setDiffuse(0.90, 0.40, 0.05, 1);
        this.matTrim.setSpecular(0.3, 0.2, 0.1, 1);
        this.matTrim.setEmission(0.40, 0.18, 0.02, 1);
        this.matTrim.setShininess(20);

        // Orange trim (dark) — alternate shade for door interior pinwheel
        this.matTrimDark = new CGFappearance(scene);
        this.matTrimDark.setAmbient(0.60, 0.20, 0.02, 1);
        this.matTrimDark.setDiffuse(0.60, 0.20, 0.02, 1);
        this.matTrimDark.setSpecular(0.2, 0.1, 0.05, 1);
        this.matTrimDark.setEmission(0.28, 0.09, 0.01, 1);
        this.matTrimDark.setShininess(20);
    }

    // ---------------------------------------------------------------
    // Helper: draw the gable face pieces in their local XY coords.
    // Called for both front (z=0) and back (wrapped in a parent rotate).
    // ---------------------------------------------------------------
    _drawGableFace() {
        const s = this.scene;

        // === LEFT WALL: x=[-4,-1.5], y=[0,4] ===
        // Two rows of height 2, each row split diagonally into dark + body halves.

        // Bottom row (y=[0,2]) dark: right angle at (-4,0), legs → (-1.5,0) and (-4,2)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-2.75, 1, 0);
        s.scale(1.25, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // Bottom row body: right angle at (-1.5,2), legs → (-4,2) and (-1.5,0)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-2.75, 1, 0);
        s.scale(-1.25, -1, 1);
        this.triangle.display();
        s.popMatrix();

        // Top row (y=[2,4]) dark: right angle at (-4,4), legs → (-1.5,4) and (-4,2)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-2.75, 3, 0);
        s.scale(1.25, -1, 1);
        this.triangle.display();
        s.popMatrix();

        // Top row body: right angle at (-1.5,2), legs → (-4,2) and (-1.5,4)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-2.75, 3, 0);
        s.scale(-1.25, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // === RIGHT WALL: x=[1.5,4], y=[0,4] (mirror of left) ===

        // Bottom row dark: right angle at (4,0), legs → (1.5,0) and (4,2)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(2.75, 1, 0);
        s.scale(-1.25, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // Bottom row body: right angle at (1.5,2), legs → (4,2) and (1.5,0)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(2.75, 1, 0);
        s.scale(1.25, -1, 1);
        this.triangle.display();
        s.popMatrix();

        // Top row dark: right angle at (4,4), legs → (1.5,4) and (4,2)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(2.75, 3, 0);
        s.scale(-1.25, -1, 1);
        this.triangle.display();
        s.popMatrix();

        // Top row body: right angle at (1.5,2), legs → (4,2) and (1.5,4)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(2.75, 3, 0);
        s.scale(1.25, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // === ABOVE DOOR: x=[-1.5,1.5], y=[3,4] ===
        // Two 1.5×1 rectangles, each split diagonally, meeting in a V above the door.

        // Left rect dark: right angle at (-1.5,3) → (-1.5,4) and (0,3)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-0.75, 3.5, 0);
        s.scale(0.75, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // Left rect body: right angle at (0,4) → (0,3) and (-1.5,4)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-0.75, 3.5, 0);
        s.scale(-0.75, -0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // Right rect dark: right angle at (1.5,3) → (1.5,4) and (0,3)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(0.75, 3.5, 0);
        s.scale(-0.75, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // Right rect body: right angle at (0,4) → (0,3) and (1.5,4)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(0.75, 3.5, 0);
        s.scale(0.75, -0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // === GABLE TRIANGLE: base y=4 full-width, apex at (0,7) ===
        // this.matRoof.apply();
        // s.pushMatrix();
        // s.translate(0, 4, 0);
        // s.scale(2, 1.5, 1);
        // this.triangleBig.display();
        // s.popMatrix();

        // === DOOR FRAME (yellow): x=[-1.5,1.5], y=[0,3] ===
        this.matDoor.apply();

        s.pushMatrix();
        s.translate(0, 1.5, 0);
        s.scale(1.5, 1.5, 1);
        this.triangle.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(0, 1.5, 0);
        s.scale(-1.5, -1.5, 1);
        this.triangle.display();
        s.popMatrix();

        // === DOOR INTERIOR: 8-triangle star x=[-1,1], y=[0.5,2.5], center (0,1.5) ===
        // Each edge midpoint is the right angle of 2 right-isoceles triangles (legs=1)
        // whose apices both meet at the center. Alternating matTrim / matTrimDark.

        // T1: right angle (0,0.5) → legs to (-1,0.5) and (0,1.5)
        this.matTrim.apply();
        s.pushMatrix();
        s.translate(-0.5, 1, 0.001);
        s.scale(-0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T2: right angle (0,0.5) → legs to (1,0.5) and (0,1.5)
        this.matTrimDark.apply();
        s.pushMatrix();
        s.translate(0.5, 1, 0.001);
        s.scale(0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T3: right angle (1,1.5) → legs to (1,0.5) and (0,1.5)
        this.matTrim.apply();
        s.pushMatrix();
        s.translate(0.5, 1, 0.001);
        s.scale(-0.5, -0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T4: right angle (1,1.5) → legs to (1,2.5) and (0,1.5)
        this.matTrimDark.apply();
        s.pushMatrix();
        s.translate(0.5, 2, 0.001);
        s.scale(-0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T5: right angle (0,2.5) → legs to (1,2.5) and (0,1.5)
        this.matTrim.apply();
        s.pushMatrix();
        s.translate(0.5, 2, 0.001);
        s.scale(0.5, -0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T6: right angle (0,2.5) → legs to (-1,2.5) and (0,1.5)
        this.matTrimDark.apply();
        s.pushMatrix();
        s.translate(-0.5, 2, 0.001);
        s.scale(-0.5, -0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T7: right angle (-1,1.5) → legs to (-1,2.5) and (0,1.5)
        this.matTrim.apply();
        s.pushMatrix();
        s.translate(-0.5, 2, 0.001);
        s.scale(0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T8: right angle (-1,1.5) → legs to (-1,0.5) and (0,1.5)
        this.matTrimDark.apply();
        s.pushMatrix();
        s.translate(-0.5, 1, 0.001);
        s.scale(0.5, -0.5, 1);
        this.triangle.display();
        s.popMatrix();
    }

    // ---------------------------------------------------------------
    // Helper: draw the rectangular side wall in local XY coords.
    // Wall spans local x=[0,10] (depth), y=[0,4] (height).
    // Ten 2×2 cells (5 cols × 2 rows), diagonals alternate \ / \ / \ per row.
    // ---------------------------------------------------------------
    _drawSideWall() {
        const s = this.scene;

        for (let col = 0; col < 5; col++) {
            const cx = 2 * col + 1;
            const flip = (col % 2 === 1); // alternate diagonal direction each column

            // Bottom row (y=[0,2])
            this.matRoof.apply();
            s.pushMatrix();
            s.translate(cx, 1, 0);
            s.scale(flip ? -1 : 1, 1, 1);
            this.triangle.display();
            s.popMatrix();

            this.matBody.apply();
            s.pushMatrix();
            s.translate(cx, 1, 0);
            s.scale(flip ? 1 : -1, -1, 1);
            this.triangle.display();
            s.popMatrix();

            // Top row (y=[2,4])
            this.matRoof.apply();
            s.pushMatrix();
            s.translate(cx, 3, 0);
            s.scale(flip ? -1 : 1, -1, 1);
            this.triangle.display();
            s.popMatrix();

            this.matBody.apply();
            s.pushMatrix();
            s.translate(cx, 3, 0);
            s.scale(flip ? 1 : -1, 1, 1);
            this.triangle.display();
            s.popMatrix();
        }

        // === GABLE TRIANGLE: base y=4 full-width (x=[0,10]), apex at (5,7) ===
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(5, 4, 0);
        s.scale(2.5, 1.5, 1);
        this.triangleBig.display();
        s.popMatrix();
    }

    // ---------------------------------------------------------------
    // Helper: draw a single silo face in local XY, 2 wide × 8 tall.
    // ---------------------------------------------------------------
    _drawSiloFace() {
        const s = this.scene;
        this.matSilo.apply();

        // 4 diamonds stacked: each centred at x=1, filling x=[0,2] y=[0,8]
        for (let i = 0; i < 4; i++) {
            s.pushMatrix();
            s.translate(1, 2 * i + 1, 0);
            this.diamond.display();
            s.popMatrix();
        }

        // Dome cap
        this.matTrim.apply();
        s.pushMatrix();
        s.translate(1, 8.5, 0);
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
        // B. BACK GABLE FACE  (z = −10, mirrored)
        // ============================================================
        s.pushMatrix();
        s.translate(0, 0, -10);
        s.rotate(Math.PI, 0, 1, 0);
        this._drawGableFace();
        s.popMatrix();

        // ============================================================
        // C. LEFT ROOF SLOPE
        // Peak at ridge midpoint (0, 7, −5), base on left eave (x=−4, y=4)
        // ============================================================
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-4, 4, -5);
        s.rotate(-slopeAngle, 0, 0, 1);   // tilt peak toward +X, +Y
        s.rotate(-Math.PI / 2, 0, 1, 0);  // lay base along Z
        s.scale(2.5, 2.5, 1);             // base 4→10 (depth), height 2→5 (slope len)
        this.triangleBig.display();
        s.popMatrix();

        // ============================================================
        // D. RIGHT ROOF SLOPE  (mirror of C)
        // ============================================================
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(4, 4, -5);
        s.rotate(slopeAngle, 0, 0, 1);    // tilt peak toward −X, +Y
        s.rotate(-Math.PI / 2, 0, 1, 0);
        s.scale(2.5, 2.5, 1);
        this.triangleBig.display();
        s.popMatrix();

        // ============================================================
        // E. LEFT SIDE WALL  (x = −4 plane)
        // Rotate −90° around Y so local +X points along world +Z
        // ============================================================
        s.pushMatrix();
        s.translate(-4, 0, -10);
        s.rotate(-Math.PI / 2, 0, 1, 0);
        this._drawSideWall();
        s.popMatrix();

        // ============================================================
        // F. RIGHT SIDE WALL  (x = +4 plane, faces outward)
        // ============================================================
        s.pushMatrix();
        s.translate(4, 0, 0);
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
