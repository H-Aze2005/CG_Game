import { CGFobject } from './CGF.js';

// Monkey-patch CGFobject.drawElements to support large models with > 65535 indices.
if (CGFobject && CGFobject.prototype && typeof CGFobject.prototype.drawElements === 'function') {
  const origDrawElementsMethod = CGFobject.prototype.drawElements;

  CGFobject.prototype.drawElements = function (primitiveType) {
    const gl = this.scene && this.scene.gl;
    if (!gl) return origDrawElementsMethod.call(this, primitiveType);

    // If model has many indices and no index type set, try to re-upload as 32-bit
    try {
      if (this.indices && this.indices.length > 65535 && !this._indicesType) {
        let canUse32 = false;
        try {
          if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) canUse32 = true;
          else if (gl.getExtension && gl.getExtension('OES_element_index_uint')) canUse32 = true;
        } catch (e) {}

        if (canUse32 && this.indicesBuffer) {
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indicesBuffer);
          try {
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(this.indices), gl.STATIC_DRAW);
            this._indicesType = gl.UNSIGNED_INT;
            this.indicesBuffer.numValues = this.indices.length;
          } catch (e) {
            // fallback to 16-bit
            this._indicesType = gl.UNSIGNED_SHORT;
          }
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
        } else {
          this._indicesType = gl.UNSIGNED_SHORT;
        }
      }
    } catch (e) {
      // ignore; keep default behavior
    }

    // Temporarily wrap gl.drawElements to force the index type if needed
    const realDrawElements = gl.drawElements.bind(gl);
    const self = this;
    gl.drawElements = function (mode, count, type, offset) {
      const forcedType = (self._indicesType || type);
      return realDrawElements(mode, count, forcedType, offset);
    };

    try {
      return origDrawElementsMethod.call(this, primitiveType);
    } finally {
      // restore
      gl.drawElements = realDrawElements;
    }
  };
}
