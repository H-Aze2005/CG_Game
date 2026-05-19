import { CGFobject, CGFappearance } from '../../../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig } from "./MyTriangleBig.js";
import { MySilo } from "../MySilo.js";

export class MyBarn extends CGFobject {
    constructor(scene) {
        super(scene);

        this.triangleBig   = new MyTriangleBig(scene);
        this.triangle      = new MyTriangle(scene);
        this.triangleSmall = new MyTriangleSmall(scene);
        this.diamond       = new MyDiamond(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.silo          = new MySilo(scene);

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
    // Helper: draw the gambrel upper section of the gable face (above y=4).
    // Gambrel geometry: eave x=±4 y=4, break x=±2 y=6, ridge x=0 y=8.
    // Fills the pentagon (-4,4),(-2,6),(0,8),(2,6),(4,4) with tangram pieces.
    // ---------------------------------------------------------------
    _drawUpperGableFace() {
        const s = this.scene;
        const z = 0.002;

        // === LEFT LOWER CORNER: right-triangle (-4,4)(-2,4)(-2,6), RA at (-2,4) ===
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-3, 5, z);
        s.scale(-1, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // === MIDDLE LOWER STRIP: rectangle x=[-2,2] y=[4,6] — 2 columns ===
        // Col A: x=[-2,0], center (-1,5)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-1, 5, z);
        s.scale(1, 1, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-1, 5, z);
        s.scale(-1, -1, 1);
        this.triangle.display();
        s.popMatrix();

        // Col B: x=[0,2], center (1,5)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(1, 5, z);
        s.scale(-1, 1, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(1, 5, z);
        s.scale(1, -1, 1);
        this.triangle.display();
        s.popMatrix();

        // === RIGHT LOWER CORNER: right-triangle (2,4)(4,4)(2,6), RA at (2,4) ===
        this.matBody.apply();
        s.pushMatrix();
        s.translate(3, 5, z);
        s.scale(1, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // === UPPER GABLE TRIANGLE: (-2,6)(0,8)(2,6) split vertically at x=0 ===
        // Left half: RA at (0,6), legs to (-2,6) and (0,8)
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-1, 7, z);
        s.scale(-1, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // Right half: RA at (0,6), legs to (2,6) and (0,8)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(1, 7, z);
        s.scale(1, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // === ORANGE TRIM along gambrel break line y=6, x=[-2,2] ===
        this.matTrim.apply();
        s.pushMatrix();
        s.translate(0, 6, z * 2);
        s.scale(2, 0.12, 1);
        this.triangle.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(0, 6, z * 2);
        s.scale(-2, -0.12, 1);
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

    }

    // ---------------------------------------------------------------
    // Helper: draw the annex building attached to the left side (x=-4).
    // Annex spans x=[-8,-4], y=[0,3], z=[0,-10].
    // Gable ridge at x=-6, y=4.5. Slope length = 2.5, angle α = atan2(2,1.5).
    // ---------------------------------------------------------------
    _drawAnnex() {
        const s = this.scene;
        const A = Math.atan2(2, 1.5); // ≈ 53.13° — slope rotation angle

        // ===== FRONT GABLE FACE (z = 0) =====
        // Rectangle x=[-8,-4] y=[0,3]: center (-6,1.5), half-extents (2,1.5)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-6, 1.5, 0.002);
        s.scale(2, 1.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-6, 1.5, 0.002);
        s.scale(-2, -1.5, 1);
        this.triangle.display();
        s.popMatrix();

        // Gable triangle: base (-8,3)(-4,3), apex (-6,4.5)
        // MyTriangleBig scale(1,0.75) → base ±2, apex y+1.5
        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-6, 3, 0.002);
        s.scale(1, 0.75, 1);
        this.triangleBig.display();
        s.popMatrix();

        // ===== BACK GABLE FACE (z = -5, mirrored) =====
        // translate(-12,0,-5) Ry(PI): maps x=-6 center → 6-12=-6 at z=-5 ✓
        s.pushMatrix();
        s.translate(-12, 0, -5);
        s.rotate(Math.PI, 0, 1, 0);

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-6, 1.5, 0.002);
        s.scale(2, 1.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-6, 1.5, 0.002);
        s.scale(-2, -1.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matRoof.apply();
        s.pushMatrix();
        s.translate(-6, 3, 0.002);
        s.scale(1, 0.75, 1);
        this.triangleBig.display();
        s.popMatrix();

        s.popMatrix(); // end back face

        // ===== LEFT SIDE WALL (x = -8, normal -X) =====
        s.pushMatrix();
        s.translate(-8, 0, -5);
        s.rotate(-Math.PI / 2, 0, 1, 0);
        // 5×3 rectangle at local x=[0,5] y=[0,3]
        this.matBody.apply();
        s.pushMatrix();
        s.translate(2.5, 1.5, 0);
        s.scale(2.5, 1.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matRoof.apply();
        s.pushMatrix();
        s.translate(2.5, 1.5, 0);
        s.scale(-2.5, -1.5, 1);
        this.triangle.display();
        s.popMatrix();
        s.popMatrix(); // end left side wall

        // ===== LEFT ROOF PANEL — eave (-8,3) → ridge (-6,4.5), depth 5 =====
        // Midpoint: (-7, 3.75, -2.5). sx=2.5 (depth/2), sy=1.25 (slope 2.5/2)
        this.matRoof.apply();

        s.pushMatrix(); // E1: RA at (-8,3,-5)
        s.translate(-7, 3.75, -2.5);
        s.rotate(-A, 0, 0, 1);
        s.rotate(-Math.PI / 2, 0, 1, 0);
        s.scale(2.5, 1.25, 1);
        this.triangle.display();
        s.popMatrix();

        s.pushMatrix(); // E2: RA at (-6,4.5,0)
        s.translate(-7, 3.75, -2.5);
        s.rotate(Math.PI - A, 0, 0, 1);
        s.rotate(Math.PI / 2, 0, 1, 0);
        s.scale(2.5, 1.25, 1);
        this.triangle.display();
        s.popMatrix();

        // ===== RIGHT ROOF PANEL — ridge (-6,4.5) → eave (-4,3), depth 5 =====
        // Midpoint: (-5, 3.75, -2.5). Negative sx flips winding for outward normal.

        s.pushMatrix(); // F1: RA at (-4,3,-5)
        s.translate(-5, 3.75, -2.5);
        s.rotate(A, 0, 0, 1);
        s.rotate(-Math.PI / 2, 0, 1, 0);
        s.scale(-2.5, 1.25, 1);
        this.triangle.display();
        s.popMatrix();

        s.pushMatrix(); // F2: RA at (-6,4.5,0)
        s.translate(-5, 3.75, -2.5);
        s.rotate(A - Math.PI, 0, 0, 1);
        s.rotate(Math.PI / 2, 0, 1, 0);
        s.scale(-2.5, 1.25, 1);
        this.triangle.display();
        s.popMatrix();
    }

    // ---------------------------------------------------------------
    // Main display
    // ---------------------------------------------------------------
    display() {
        const s = this.scene;

        // Gambrel slope angle: rise=2, run=2 → 45° (both pitches are equal here)
        const gambrelAngle = Math.PI / 4;

        // ============================================================
        // A. FRONT GABLE FACE  (z = 0)
        // ============================================================
        this._drawGableFace();
        this._drawUpperGableFace();

        // ============================================================
        // B. BACK GABLE FACE  (z = −10, mirrored)
        // ============================================================
        s.pushMatrix();
        s.translate(0, 0, -10);
        s.rotate(Math.PI, 0, 1, 0);
        this._drawGableFace();
        this._drawUpperGableFace();
        s.popMatrix();

        // ============================================================
        // C. LEFT ROOF PANEL — rectangle (−4,4,0),(−4,4,−10),(0,8,−10),(0,8,0)
        // Ridge runs front-to-back at (0,8,z). Split along diagonal into 2 right
        // triangles using MyTriangle (RA at (-1,-1,0), legs 2 in +X and +Y).
        //
        // Each triangle maps via:  T * Rz(α) * Ry(β) * S(sx, sy, 1)
        //   sx = 5  → z-leg  = 2*5 = 10  (full depth)
        //   sy = 2√2 → XY-leg = 2*2√2 = 4√2 (slope length from (−4,4) to (0,8))
        //   shared translate: (−2, 6, −5)  [midpoint of the 4 panel vertices]
        //
        // C1: triangle (−4,4,0),(−4,4,−10),(0,8,−10)  RA at (−4,4,−10)
        // C2: triangle (−4,4,0),(0,8,−10),(0,8,0)     RA at (0,8,0)
        // ============================================================
        this.matRoof.apply();

        s.pushMatrix();                              // C1
        s.translate(-2, 6, -5);
        s.rotate(-gambrelAngle, 0, 0, 1);           // Rz(−45°)
        s.rotate(-Math.PI / 2, 0, 1, 0);            // Ry(−90°): local X → world +Z
        s.scale(5, 2 * Math.SQRT2, 1);
        this.triangle.display();
        s.popMatrix();

        s.pushMatrix();                              // C2
        s.translate(-2, 6, -5);
        s.rotate(3 * gambrelAngle, 0, 0, 1);        // Rz(135°)
        s.rotate(Math.PI / 2, 0, 1, 0);             // Ry(+90°): local X → world −Z
        s.scale(5, 2 * Math.SQRT2, 1);
        this.triangle.display();
        s.popMatrix();

        // ============================================================
        // D. RIGHT ROOF PANEL — rectangle (4,4,0),(4,4,−10),(0,8,−10),(0,8,0)
        // Mirror of C: flip x-scale so front-face normals point outward (+1,+1,0).
        // D1: triangle (0,8,0),(4,4,0),(4,4,−10)    RA at (4,4,−10)
        // D2: triangle (0,8,−10),(4,4,−10),(0,8,0)  RA at (0,8,0) via back face
        // ============================================================
        s.pushMatrix();                              // D1
        s.translate(2, 6, -5);
        s.rotate(gambrelAngle, 0, 0, 1);            // Rz(+45°)
        s.rotate(-Math.PI / 2, 0, 1, 0);
        s.scale(-5, 2 * Math.SQRT2, 1);             // negative sx flips winding
        this.triangle.display();
        s.popMatrix();

        s.pushMatrix();                              // D2
        s.translate(2, 6, -5);
        s.rotate(-3 * gambrelAngle, 0, 0, 1);       // Rz(−135°)
        s.rotate(Math.PI / 2, 0, 1, 0);
        s.scale(-5, 2 * Math.SQRT2, 1);
        this.triangle.display();
        s.popMatrix();

        // ============================================================
        // F. LEFT SIDE WALL  (x = −4 plane)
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
        // G. SILO  — cylindrical, centred at (5, 0, −1.5), r=1, h=8
        // ============================================================
        s.pushMatrix();
        s.translate(5, -0.3, -1.5);
        this.silo.display(1, 8);
        s.popMatrix();

        // ============================================================
        // H. ANNEX — small building on the left (x=[-8,-4], y=[0,3])
        //    Shifted 3 units back from the front face (z=[-3,-8])
        // ============================================================
        s.pushMatrix();
        s.translate(0, 0, -3);
        this._drawAnnex();
        s.popMatrix();
    }
}
