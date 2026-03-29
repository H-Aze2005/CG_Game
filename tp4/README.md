# CG 2025/2026

## Group T03G02

## TP 4 Notes

### Exercise 1 - Applying Textures to Tangram Pieces

In this exercise, we defined texture coordinates for all tangram pieces and applied the texture mapping so that each polygon correctly samples the intended region of the image.

Main steps completed:
- Defined and adjusted texture coordinates for each primitive used in the tangram.
- Applied texture mapping consistently across all pieces.
- Validated the result visually to ensure alignment and continuity using the tangram-lines auxiliary image.

![Tangram with textures](./screenshots/cg-t03g02-tp4-1.png)

### Exercise 2 - Displaying the Mine Cube

In this exercise, we created and displayed a cube using `MyUnitCubeQuad`, with independent textures for each face.

Main steps completed:
- Extended `MyUnitCubeQuad` to support six optional textures, one per face, in the order:
	top (+Y), front (+Z), right (+X), back (-Z), left (-X), bottom (-Y).
- Instantiated the cube with:
	- `mineSide.png` on all lateral faces,
	- `mineTop.png` on the top face,
	- `mineBottom.png` on the bottom face.
- Enabled nearest-neighbor magnification filtering (`NEAREST`) on cube textures to preserve the pixel-art look.

![Mine Cube](./screenshots/cg-t03g02-tp4-2.png)

