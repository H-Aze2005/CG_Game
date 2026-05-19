import { CGFobject, CGFappearance, CGFtexture } from '../../../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig } from "./MyTriangleBig.js";
import { MySilo } from "../MySilo.js";
import { MyQuad } from "./MyQuad.js";

export class MyBarn extends CGFobject {
    constructor(scene) {
        super(scene);

        this.triangleBig   = new MyTriangleBig(scene);
        this.triangle      = new MyTriangle(scene);
        this.quad          = new MyQuad(scene);
        this.triangleSmall = new MyTriangleSmall(scene);
        this.diamond       = new MyDiamond(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.silo          = new MySilo(scene);

        // Textures
        const texWall = new CGFtexture(scene, 'textures/barn/wall.jpg');
        const texRoof = new CGFtexture(scene, 'textures/barn/roof.jpg');
        const texWindow = new CGFtexture(scene, 'textures/barn/window.jpg');
        const texSteel = new CGFtexture(scene, 'textures/barn/steel.jpg');

        this.matBody = new CGFappearance(scene);
        this.matBody.setAmbient(1.0, 0.25, 0.25, 1);
        this.matBody.setDiffuse(1.0, 1.0, 1.0, 1);
        this.matBody.setSpecular(0.05, 0.05, 0.05, 1);
        this.matBody.setShininess(5);
        this.matBody.setEmission(0.35, 0.35, 0.35, 1);
        this.matBody.setTexture(texWall);
        this.matBody.setTextureWrap('REPEAT', 'REPEAT');

        this.matRoof = new CGFappearance(scene);
        this.matRoof.setAmbient(1.0, 1.0, 1.0, 1);
        this.matRoof.setDiffuse(1.0, 1.0, 1.0, 1);
        this.matRoof.setSpecular(0.1, 0.1, 0.1, 1);
        this.matRoof.setShininess(10);
        this.matRoof.setEmission(0.35, 0.35, 0.35, 1);
        this.matRoof.setTexture(texRoof);
        this.matRoof.setTextureWrap('REPEAT', 'REPEAT');

        this.matDoor = new CGFappearance(scene);
        this.matDoor.setAmbient(1.0, 1.0, 1.0, 1);
        this.matDoor.setDiffuse(1.0, 1.0, 1.0, 1);
        this.matDoor.setSpecular(0.5, 0.5, 0.5, 1);
        this.matDoor.setShininess(40);
        this.matDoor.setTexture(texSteel);
        this.matDoor.setTextureWrap('REPEAT', 'REPEAT');

        this.matGlass = new CGFappearance(scene);
        this.matGlass.setAmbient(0.45, 0.66, 1.0, 1);
        this.matGlass.setDiffuse(1.0, 1.0, 1.0, 1);
        this.matGlass.setSpecular(0.9, 0.9, 1.0, 1);
        this.matGlass.setEmission(0.3, 0.3, 0.3, 1);
        this.matGlass.setShininess(120);
        this.matGlass.setTexture(texWindow);
        this.matGlass.setTextureWrap('REPEAT', 'REPEAT');
    }

    // ---------------------------------------------------------------
    // Helper: draw the gable face pieces in their local XY coords.
    // Called for both front (z=0) and back (wrapped in a parent rotate).
    // ---------------------------------------------------------------
    _drawGableFace() {
        const s = this.scene;

        // === LEFT WALL: x=[-4,-1.5], y=[0,4] ===
        // Two rows of height 2, each row split diagonally into dark + body halves.

        // Bottom row (y=[0,2]): two halves of the rectangle, both wall texture
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-2.75, 1, 0);
        s.scale(1.25, 1, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-2.75, 1, 0);
        s.scale(-1.25, -1, 1);
        this.triangle.display();
        s.popMatrix();

        // Top row (y=[2,4])
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-2.75, 3, 0);
        s.scale(1.25, 1, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-2.75, 3, 0);
        s.scale(-1.25, -1, 1);
        this.triangle.display();
        s.popMatrix();

        // === RIGHT WALL: x=[1.5,4], y=[0,4] ===

        this.matBody.apply();
        s.pushMatrix();
        s.translate(2.75, 1, 0);
        s.scale(1.25, 1, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(2.75, 1, 0);
        s.scale(-1.25, -1, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(2.75, 3, 0);
        s.scale(-1.25, -1, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(2.75, 3, 0);
        s.scale(1.25, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // === WINDOWS on left and right wall panels ===
        this._drawWindow(-2.75, 2, 0.55, 0.45);
        this._drawWindow( 2.75, 2, 0.55, 0.45);

        // === ABOVE DOOR: x=[-1.5,1.5], y=[3,4] ===

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-0.75, 3.5, 0);
        s.scale(0.75, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-0.75, 3.5, 0);
        s.scale(-0.75, -0.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(0.75, 3.5, 0);
        s.scale(0.75, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(0.75, 3.5, 0);
        s.scale(-0.75, -0.5, 1);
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
        // whose apices both meet at the center. Alternating matDoor / matDoor.

        // T1: right angle (0,0.5) → legs to (-1,0.5) and (0,1.5)
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(-0.5, 1, 0.001);
        s.rotate(Math.PI / 2, 0, 0, 1);
        s.scale(0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T2: right angle (0,0.5) → legs to (1,0.5) and (0,1.5)
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(0.5, 1, 0.001);
        s.scale(0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T3: right angle (1,1.5) → legs to (1,0.5) and (0,1.5)
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(0.5, 1, 0.001);
        s.scale(-0.5, -0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T4: right angle (1,1.5) → legs to (1,2.5) and (0,1.5)
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(0.5, 2, 0.001);
        s.rotate(Math.PI / 2, 0, 0, 1);
        s.scale(0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T5: right angle (0,2.5) → legs to (1,2.5) and (0,1.5)
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(0.5, 2, 0.001);
        s.rotate(-Math.PI / 2, 0, 0, 1);
        s.scale(0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T6: right angle (0,2.5) → legs to (-1,2.5) and (0,1.5)
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(-0.5, 2, 0.001);
        s.scale(-0.5, -0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T7: right angle (-1,1.5) → legs to (-1,2.5) and (0,1.5)
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(-0.5, 2, 0.001);
        s.scale(0.5, 0.5, 1);
        this.triangle.display();
        s.popMatrix();

        // T8: right angle (-1,1.5) → legs to (-1,0.5) and (0,1.5)
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(-0.5, 1, 0.001);
        s.rotate(-Math.PI / 2, 0, 0, 1);
        s.scale(0.5, 0.5, 1);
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
        // Rz(90°) rotates the triangle so RA lands at bottom, avoiding sign-flip winding issue
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-3, 5, z);
        s.rotate(Math.PI / 2, 0, 0, 1);
        s.scale(1, 1, 1);
        this.triangle.display();
        s.popMatrix();

        // === MIDDLE LOWER STRIP: rectangle x=[-2,2] y=[4,6] — 2 columns ===
        // Col A: x=[-2,0], center (-1,5)
        this.matBody.apply();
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
        this.matBody.apply();
        s.pushMatrix();
        s.translate(1, 5, z);
        s.scale(1, 1, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(1, 5, z);
        s.scale(-1, -1, 1);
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
        // Left half: RA at (0,6), legs to (-2,6) and (0,8) — Rz(90°) avoids sign-flip
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-1, 7, z);
        s.rotate(Math.PI / 2, 0, 0, 1);
        s.scale(1, 1, 1);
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
        this.matDoor.apply();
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

            // Bottom row (y=[0,2]): scale(+,+) and scale(-,-) always give front-face normals
            this.matBody.apply();
            s.pushMatrix();
            s.translate(cx, 1, 0);
            s.scale(1, 1, 1);
            this.triangle.display();
            s.popMatrix();

            this.matBody.apply();
            s.pushMatrix();
            s.translate(cx, 1, 0);
            s.scale(-1, -1, 1);
            this.triangle.display();
            s.popMatrix();

            // Top row (y=[2,4])
            this.matBody.apply();
            s.pushMatrix();
            s.translate(cx, 3, 0);
            s.scale(1, 1, 1);
            this.triangle.display();
            s.popMatrix();

            this.matBody.apply();
            s.pushMatrix();
            s.translate(cx, 3, 0);
            s.scale(-1, -1, 1);
            this.triangle.display();
            s.popMatrix();

            // Window in columns 1 and 3 (cx=3 and cx=7), centred vertically
            if (col === 1 || col === 3) {
                this._drawWindow(cx, 2, 0.65, 0.55);
            }
        }

    }

    // ---------------------------------------------------------------
    // Helper: draw a rectangular window (steel frame + glass pane) in the current
    // local XY plane. cx/cy = centre, wx/wy = half-extents, z = draw offset.
    // ---------------------------------------------------------------
    _drawWindow(cx, cy, wx, wy, z = 0.003) {
        const s = this.scene;
        const f = 0.07; // frame border half-thickness

        // Steel frame — slightly larger rectangle
        this.matDoor.apply();
        s.pushMatrix();
        s.translate(cx, cy, z);
        s.scale(wx + f, wy + f, 1);
        this.triangle.display();
        s.popMatrix();
        s.pushMatrix();
        s.translate(cx, cy, z);
        s.scale(-(wx + f), -(wy + f), 1);
        this.triangle.display();
        s.popMatrix();

        // Glass pane — single quad so the sky texture maps without a diagonal seam
        this.matGlass.apply();
        s.pushMatrix();
        s.translate(cx, cy, z + 0.001);
        s.scale(wx, wy, 1);
        this.quad.display();
        s.popMatrix();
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

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-6, 1.5, 0.002);
        s.scale(-2, -1.5, 1);
        this.triangle.display();
        s.popMatrix();

        // Gable triangle: base (-8,3)(-4,3), apex (-6,4.5)
        this.matBody.apply();
        s.pushMatrix();
        s.translate(-6, 3, 0.002);
        s.scale(1, 0.75, 1);
        this.triangleBig.display();
        s.popMatrix();

        // ===== BACK GABLE FACE (z = -5, mirrored) =====
        s.pushMatrix();
        s.translate(-12, 0, -5);
        s.rotate(Math.PI, 0, 1, 0);

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-6, 1.5, 0.002);
        s.scale(2, 1.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
        s.pushMatrix();
        s.translate(-6, 1.5, 0.002);
        s.scale(-2, -1.5, 1);
        this.triangle.display();
        s.popMatrix();

        this.matBody.apply();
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

        this.matBody.apply();
        s.pushMatrix();
        s.translate(2.5, 1.5, 0);
        s.scale(-2.5, -1.5, 1);
        this.triangle.display();
        s.popMatrix();

        this._drawWindow(2.5, 1.5, 0.65, 0.5);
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
        s.scale(1.0, 0.9, 1.0);
        this.silo.display(1, 8);
        s.popMatrix();

        s.pushMatrix();
        s.translate(5, -0.3, -4.5);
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
