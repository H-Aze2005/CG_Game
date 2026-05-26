import { CGFobject } from "../CGF.js";

/*
CGFobjModel class
Loads a .obj file and parses it to create the corresponding model. The .obj
file is expected to be in the same format as the one exported by Blender, which
is a common format for 3D models.

Use:
 this.suzanne = new CGFobjModel(this, "models/suzanne.obj");

 ...
 this.suzanne.display();
 
*/
export class CGFobjModel extends CGFobject {
  /*
   * constructor(scene, modelUrl)
   * scene: the CGFscene to which this model belongs
   * modelUrl: the URL of the .obj file containing the model data
   */
  constructor(scene, modelUrl, options = {}) {
    super(scene);
    this.modelData = null;
    this.ready = false;
    this.flipV = !!options.flipV;
    (async () => {
      const response = await fetch(modelUrl);
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      this.loadData(await response.text());
      this.initBuffers();
    })();
  }

  loadData(objectData) {
    /*
     The OBJ file format does a sort of compression when saving a model in a
     program like Blender. There are at least 3 sections (4 including textures)
     within the file. Each line in a section begins with the same string:
       * 'v': indicates vertex section
       * 'vn': indicates vertex normal section
       * 'f': indicates the faces section
       * 'vt': indicates vertex texture section (if textures were used on the model)
     Each of the above sections (except for the faces section) is a list/set of
     unique vertices.

     Each line of the faces section contains a list of
     (vertex, [texture], normal) groups
     Some examples:
         // the texture index is optional, both formats are possible for models
         // without a texture applied
         f 1/25 18/46 12/31
         f 1//25 18//46 12//31

         // A 3 vertex face with texture indices
         f 16/92/11 14/101/22 1/69/1

         // A 4 vertex face
         f 16/92/11 40/109/40 38/114/38 14/101/22

     The first two lines are examples of a 3 vertex face without a texture applied.
     The second is an example of a 3 vertex face with a texture applied.
     The third is an example of a 4 vertex face. Note: a face can contain N
     number of vertices.

     Each number that appears in one of the groups is a 1-based index
     corresponding to an item from the other sections (meaning that indexing
     starts at one and *not* zero).

     For example:
         `f 16/92/11` is saying to
           - take the 16th element from the [v] vertex array
           - take the 92nd element from the [vt] texture array
           - take the 11th element from the [vn] normal array
         and together they make a unique vertex.
     Using all 3+ unique Vertices from the face line will produce a polygon.

     Now, you could just go through the OBJ file and create a new vertex for
     each face line and WebGL will draw what appears to be the same model.
     However, vertices will be overlapped and duplicated all over the place.

     Consider a cube in 3D space centered about the origin and each side is
     2 units long. The front face (with the positive Z-axis pointing towards
     you) would have a Top Right vertex (looking orthogonal to its normal)
     mapped at (1,1,1) The right face would have a Top Left vertex (looking
     orthogonal to its normal) at (1,1,1) and the top face would have a Bottom
     Right vertex (looking orthogonal to its normal) at (1,1,1). Each face
     has a vertex at the same coordinates, however, three distinct vertices
     will be drawn at the same spot.

     To solve the issue of duplicate Vertices (the `(vertex, [texture], normal)`
     groups), while iterating through the face lines, when a group is encountered
     the whole group string ('16/92/11') is checked to see if it exists in the
     packed.hashindices object, and if it doesn't, the indices it specifies
     are used to look up each attribute in the corresponding attribute arrays
     already created. The values are then copied to the corresponding unpacked
     array (flattened to play nice with WebGL's ELEMENT_ARRAY_BUFFER indexing),
     the group string is added to the hashindices set and the current unpacked
     index is used as this hashindices value so that the group of elements can
     be reused. The unpacked index is incremented. If the group string already
     exists in the hashindices object, its corresponding value is the index of
     that group and is appended to the unpacked indices array.
     */
    var verts = [];
    var normals = [];
    var textures = [];
    var texStride = 2;
    var unpacked = {};

    var materialGroups = {};
    var materialOrder = [];
    var currentMaterial = "default";
    var materialLibs = [];

    var ensureGroup = function (name) {
      if (!materialGroups[name]) {
        materialGroups[name] = [];
        materialOrder.push(name);
      }
      return materialGroups[name];
    };
    ensureGroup(currentMaterial);

    // unpacking stuff
    unpacked.verts = [];
    unpacked.normals = [];
    unpacked.textures = [];
    unpacked.hashindices = {};
    unpacked.indices = [];
    unpacked.index = 0;
    // array of lines separated by the newline
    var lines = objectData.split("\n");

    var VERTEX_RE = /^v\s/;
    var NORMAL_RE = /^vn\s/;
    var TEXTURE_RE = /^vt\s/;
    var FACE_RE = /^f\s/;
    var MTL_RE = /^mtllib\s/;
    var USEMTL_RE = /^usemtl\s/;
    var WHITESPACE_RE = /\s+/;

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      var elements = line.split(WHITESPACE_RE);
      elements.shift();

      if (MTL_RE.test(line)) {
        if (elements.length) materialLibs.push(elements.join(" "));
      } else if (USEMTL_RE.test(line)) {
        currentMaterial = elements.join(" ") || "default";
        ensureGroup(currentMaterial);
      } else if (VERTEX_RE.test(line)) {
        // if this is a vertex
        verts.push.apply(verts, elements);
      } else if (NORMAL_RE.test(line)) {
        // if this is a vertex normal
        normals.push.apply(normals, elements);
      } else if (TEXTURE_RE.test(line)) {
        // if this is a texture
        if (elements.length >= 2) texStride = elements.length;
        textures.push.apply(textures, elements);
      } else if (FACE_RE.test(line)) {
        // if this is a face
        /*
        split this face into an array of vertex groups
        for example:
           f 16/92/11 14/101/22 1/69/1
        becomes:
          ['16/92/11', '14/101/22', '1/69/1'];
        */
        var quad = false;
        var group = ensureGroup(currentMaterial);
        for (var j = 0, eleLen = elements.length; j < eleLen; j++) {
          // Triangulating quads
          // quad: 'f v0/t0/vn0 v1/t1/vn1 v2/t2/vn2 v3/t3/vn3/'
          // corresponding triangles:
          //      'f v0/t0/vn0 v1/t1/vn1 v2/t2/vn2'
          //      'f v2/t2/vn2 v3/t3/vn3 v0/t0/vn0'
          if (j === 3 && !quad) {
            // add v2/t2/vn2 in again before continuing to 3
            j = 2;
            quad = true;
          }
          if (elements[j] in unpacked.hashindices) {
            var reusedIndex = unpacked.hashindices[elements[j]];
            unpacked.indices.push(reusedIndex);
            group.push(reusedIndex);
          } else {
            /*
                Each element of the face line array is a vertex which has its
                attributes delimited by a forward slash. This will separate
                each attribute into another array:
                    '19/92/11'
                becomes:
                    vertex = ['19', '92', '11'];
                where
                    vertex[0] is the vertex index
                    vertex[1] is the texture index
                    vertex[2] is the normal index
                 Think of faces having Vertices which are comprised of the
                 attributes location (v), texture (vt), and normal (vn).
                 */
            var vertex = elements[j].split("/");
            /*
                 The verts, textures, and normals arrays each contain a
                 flattend array of coordinates.

                 Because it gets confusing by referring to vertex and then
                 vertex (both are different in my descriptions) I will explain
                 what's going on using the vertexNormals array:

                 vertex[2] will contain the one-based index of the vertexNormals
                 section (vn). One is subtracted from this index number to play
                 nice with javascript's zero-based array indexing.

                 Because vertexNormal is a flattened array of x, y, z values,
                 simple pointer arithmetic is used to skip to the start of the
                 vertexNormal, then the offset is added to get the correct
                 component: +0 is x, +1 is y, +2 is z.

                 This same process is repeated for verts and textures.
                 */
            // vertex position
            unpacked.verts.push(+verts[(vertex[0] - 1) * 3 + 0]);
            unpacked.verts.push(+verts[(vertex[0] - 1) * 3 + 1]);
            unpacked.verts.push(+verts[(vertex[0] - 1) * 3 + 2]);

            // vertex textures
            if (textures.length && vertex[1] !== "") {
              var tIndex = (vertex[1] - 1) * texStride;
              var u = +textures[tIndex + 0];
              var v = +textures[tIndex + 1];
              unpacked.textures.push(u);
              unpacked.textures.push(this.flipV ? 1 - v : v);
            }

            // vertex normals
            unpacked.normals.push(+normals[(vertex[2] - 1) * 3 + 0]);
            unpacked.normals.push(+normals[(vertex[2] - 1) * 3 + 1]);
            unpacked.normals.push(+normals[(vertex[2] - 1) * 3 + 2]);

            // add the newly created vertex to the list of indices
            unpacked.hashindices[elements[j]] = unpacked.index;
            unpacked.indices.push(unpacked.index);
            group.push(unpacked.index);

            // increment the counter
            unpacked.index += 1;
          }
          if (j === 3 && quad) {
            // add v0/t0/vn0 onto the second triangle
            var firstIndex = unpacked.hashindices[elements[0]];
            unpacked.indices.push(firstIndex);
            group.push(firstIndex);
          }
        }
      }
    }
    // If the OBJ has no texture coordinates, generate a basic planar UV set
    // so textures can still be applied.
    if (unpacked.textures.length === 0 && unpacked.verts.length >= 3) {
      let minX = Number.POSITIVE_INFINITY;
      let minZ = Number.POSITIVE_INFINITY;
      let maxX = Number.NEGATIVE_INFINITY;
      let maxZ = Number.NEGATIVE_INFINITY;

      for (let i = 0; i < unpacked.verts.length; i += 3) {
        const x = unpacked.verts[i];
        const z = unpacked.verts[i + 2];
        if (x < minX) minX = x;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (z > maxZ) maxZ = z;
      }

      const rangeX = maxX - minX || 1;
      const rangeZ = maxZ - minZ || 1;

      for (let i = 0; i < unpacked.verts.length; i += 3) {
        const x = unpacked.verts[i];
        const z = unpacked.verts[i + 2];
        const u = (x - minX) / rangeX;
        const vRaw = (z - minZ) / rangeZ;
        const v = this.flipV ? 1 - vRaw : vRaw;
        unpacked.textures.push(u, v);
      }
    }

    unpacked.materialGroups = materialGroups;
    unpacked.materialOrder = materialOrder;
    this.materialLibs = materialLibs;
    this.modelData = unpacked;
  }

  /*
   * initBuffers()
   * Initializes the WebGL buffers corresponding to the model data. This method
   * is called after the model data is loaded and parsed, and it creates the
   * buffers for the vertices, normals, textures, and indices that will be used
   * to render the model in WebGL.
   */
  initBuffers() {
    this.vertices = this.modelData.verts;
    this.indices = this.modelData.indices;
    this.normals = this.modelData.normals;
    this.texCoords = this.modelData.textures;
    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();

    this.materialGroups = this.modelData.materialGroups || null;
    this.materialOrder = this.modelData.materialOrder || null;
    this.materialIndexBuffers = null;
    if (this.materialGroups && this.materialOrder && this.materialOrder.length) {
      const gl = this.scene.gl;
      this.materialIndexBuffers = {};
      for (let i = 0; i < this.materialOrder.length; i++) {
        const name = this.materialOrder[i];
        const indices = this.materialGroups[name];
        if (!indices || !indices.length) continue;

        let maxIndex = 0;
        for (let j = 0; j < indices.length; j++) {
          if (indices[j] > maxIndex) maxIndex = indices[j];
        }

        let use32 = false;
        try {
          if (maxIndex > 65535) {
            if (typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext) use32 = true;
            else if (gl.getExtension && gl.getExtension("OES_element_index_uint")) use32 = true;
          }
        } catch (e) {}

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
        if (use32) {
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
        } else {
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
        }
        buffer.numValues = indices.length;
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);

        this.materialIndexBuffers[name] = {
          buffer,
          count: indices.length,
          type: use32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
        };
      }
    }
    this.ready = true;
  }

  displayWithMaterials(materialMap, fallbackMaterial) {
    if (!this.ready || !this.materialIndexBuffers || !this.materialOrder) {
      this.display();
      return;
    }

    const prevBuffer = this.indicesBuffer;
    const prevType = this._indicesType;

    for (let i = 0; i < this.materialOrder.length; i++) {
      const name = this.materialOrder[i];
      const info = this.materialIndexBuffers[name];
      if (!info) continue;

      const mat = (materialMap && materialMap[name]) ? materialMap[name] : fallbackMaterial;
      if (mat && typeof mat.apply === "function") mat.apply();

      this.indicesBuffer = info.buffer;
      this.indicesBuffer.numValues = info.count;
      this._indicesType = info.type;

      // Use base drawElements to render this material group
      CGFobject.prototype.drawElements.call(this, this.primitiveType);
    }

    this.indicesBuffer = prevBuffer;
    this._indicesType = prevType;
  }

  /*
   * display()
   * Overrides the display method of CGFobject to ensure that the model is only
   * rendered once it is fully loaded and the buffers are initialized. If the model is not ready, the display method will not attempt to render it, preventing
   * errors and ensuring that the scene is only drawn when the model data is available.
   */
  display() {
    if (this.ready) super.display();
  }
}
