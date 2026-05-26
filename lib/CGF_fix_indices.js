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

    // Ensure we wrap drawElements only once per GL context to avoid recursion
    if (!gl.__cgfOrigDrawElements) {
      gl.__cgfOrigDrawElements = gl.drawElements.bind(gl);
    }
    if (!gl.__cgfDrawElementsWrapped) {
      gl.__cgfDrawElementsWrapped = true;
      gl.drawElements = function (mode, count, type, offset) {
        const forcedType = gl.__cgfForcedIndicesType || type;
        return gl.__cgfOrigDrawElements(mode, count, forcedType, offset);
      };
    }

    try {
      gl.__cgfForcedIndicesType = this._indicesType || null;
      return origDrawElementsMethod.call(this, primitiveType);
    } finally {
      gl.__cgfForcedIndicesType = null;
    }
  };
}
