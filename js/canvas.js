/**
 * canvas.js — rough.js SVG canvas rendering, element management, drag & drop
 */

class SketchCanvas {
  constructor(svgEl) {
    this.svg = svgEl;
    this.rc = rough.svg(svgEl);
    this.elements = [];
    this.selectedId = null;
    this.nextId = 1;

    // Drawing state
    this.drawing = false;
    this.drawStart = null;
    this.previewGroup = null;

    // Drag state
    this.dragging = false;
    this.dragOffset = { x: 0, y: 0 };

    // Current style
    this.strokeColor = '#2c3e50';
    this.fillColor = 'transparent';
    this.strokeWidth = 2;
    this.currentTool = 'select';

    this._bindEvents();
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    const rect = this.svg.parentElement.getBoundingClientRect();
    this.svg.setAttribute('width', rect.width);
    this.svg.setAttribute('height', rect.height);
    this.width = rect.width;
    this.height = rect.height;
  }

  _bindEvents() {
    this.svg.addEventListener('mousedown', (e) => this._onMouseDown(e));
    this.svg.addEventListener('mousemove', (e) => this._onMouseMove(e));
    this.svg.addEventListener('mouseup', (e) => this._onMouseUp(e));
    this.svg.addEventListener('mouseleave', (e) => this._onMouseUp(e));

    // Touch support
    this.svg.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this._onMouseDown(this._touchToMouse(e));
    }, { passive: false });
    this.svg.addEventListener('touchmove', (e) => {
      e.preventDefault();
      this._onMouseMove(this._touchToMouse(e));
    }, { passive: false });
    this.svg.addEventListener('touchend', (e) => {
      e.preventDefault();
      this._onMouseUp(this._touchToMouse(e));
    }, { passive: false });

    // Delete key
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedId && document.activeElement.tagName !== 'TEXTAREA') {
        this.deleteElement(this.selectedId);
      }
    });
  }

  _touchToMouse(e) {
    const touch = e.touches[0] || e.changedTouches[0];
    const rect = this.svg.getBoundingClientRect();
    return { clientX: touch.clientX, clientY: touch.clientY, offsetX: touch.clientX - rect.left, offsetY: touch.clientY - rect.top };
  }

  _getPos(e) {
    if (e.offsetX !== undefined) return { x: e.offsetX, y: e.offsetY };
    const rect = this.svg.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  // ===== Mouse handlers =====
  _onMouseDown(e) {
    const pos = this._getPos(e);

    if (this.currentTool === 'select') {
      const hit = this._hitTest(pos);
      this.selectElement(hit ? hit.id : null);
      if (hit) {
        this.dragging = true;
        this.dragOffset = { x: pos.x - hit.x, y: pos.y - hit.y };
      }
      return;
    }

    if (this.currentTool === 'text') {
      this._startTextInput(pos);
      return;
    }

    // Start drawing
    this.drawing = true;
    this.drawStart = pos;
  }

  _onMouseMove(e) {
    const pos = this._getPos(e);

    if (this.dragging && this.selectedId) {
      const el = this.elements.find(el => el.id === this.selectedId);
      if (el) {
        el.x = pos.x - this.dragOffset.x;
        el.y = pos.y - this.dragOffset.y;
        this.render();
      }
      return;
    }

    if (this.drawing && this.drawStart) {
      this._drawPreview(this.drawStart, pos);
    }
  }

  _onMouseUp(e) {
    const pos = this._getPos(e);

    if (this.dragging) {
      this.dragging = false;
      return;
    }

    if (this.drawing && this.drawStart) {
      this.drawing = false;
      this._clearPreview();

      const s = this.drawStart;
      const dx = pos.x - s.x;
      const dy = pos.y - s.y;

      // Minimum size
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
        this.drawStart = null;
        return;
      }

      const w = Math.abs(dx);
      const h = Math.abs(dy);
      const x = Math.min(s.x, pos.x);
      const y = Math.min(s.y, pos.y);

      this._addShapeElement(this.currentTool, x, y, w, h, s, pos);
      this.drawStart = null;
    }
  }

  // ===== Element creation =====
  _addShapeElement(tool, x, y, w, h, start, end) {
    const el = {
      id: this.nextId++,
      type: tool,
      x, y, w, h,
      startX: start.x, startY: start.y,
      endX: end.x, endY: end.y,
      stroke: this.strokeColor,
      fill: this.fillColor,
      strokeWidth: this.strokeWidth,
    };
    this.elements.push(el);
    this.render();
    return el;
  }

  addTextElement(x, y, text) {
    const el = {
      id: this.nextId++,
      type: 'text',
      x, y,
      w: text.length * 14,
      h: 30,
      text,
      stroke: this.strokeColor,
      fill: this.fillColor,
      strokeWidth: this.strokeWidth,
    };
    this.elements.push(el);
    this.render();
    return el;
  }

  addElement(el) {
    el.id = this.nextId++;
    this.elements.push(el);
    this.render();
    return el;
  }

  deleteElement(id) {
    this.elements = this.elements.filter(el => el.id !== id);
    if (this.selectedId === id) this.selectedId = null;
    this.render();
  }

  clear() {
    this.elements = [];
    this.selectedId = null;
    this.nextId = 1;
    this.render();
  }

  // ===== Rendering =====
  render() {
    // Clear SVG
    while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);

    for (const el of this.elements) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const opts = {
        stroke: el.stroke,
        strokeWidth: el.strokeWidth,
        fill: el.fill === 'transparent' ? 'none' : el.fill,
        fillStyle: 'hachure',
        roughness: 1.5,
        bowing: 1.2,
      };

      if (el.fill && el.fill !== 'transparent' && el.fill !== 'none') {
        opts.fillWeight = 1;
      }

      let node;
      switch (el.type) {
        case 'rectangle':
          node = this.rc.rectangle(el.x, el.y, el.w, el.h, opts);
          g.appendChild(node);
          break;

        case 'circle':
          node = this.rc.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w, el.h, opts);
          g.appendChild(node);
          break;

        case 'line':
          node = this.rc.line(el.startX, el.startY, el.endX, el.endY, opts);
          g.appendChild(node);
          break;

        case 'arrow':
          node = this.rc.line(el.startX, el.startY, el.endX, el.endY, opts);
          g.appendChild(node);
          // Arrowhead
          const angle = Math.atan2(el.endY - el.startY, el.endX - el.startX);
          const headLen = 16;
          const a1x = el.endX - headLen * Math.cos(angle - Math.PI / 6);
          const a1y = el.endY - headLen * Math.sin(angle - Math.PI / 6);
          const a2x = el.endX - headLen * Math.cos(angle + Math.PI / 6);
          const a2y = el.endY - headLen * Math.sin(angle + Math.PI / 6);
          g.appendChild(this.rc.line(el.endX, el.endY, a1x, a1y, opts));
          g.appendChild(this.rc.line(el.endX, el.endY, a2x, a2y, opts));
          break;

        case 'text': {
          const textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          textEl.setAttribute('x', el.x);
          textEl.setAttribute('y', el.y + 24);
          textEl.setAttribute('font-family', "'Caveat', cursive");
          textEl.setAttribute('font-size', '22');
          textEl.setAttribute('fill', el.stroke);
          textEl.textContent = el.text;
          g.appendChild(textEl);
          break;
        }

        case 'image': {
          // Draw rectangle with X through it (image placeholder)
          node = this.rc.rectangle(el.x, el.y, el.w, el.h, { ...opts, fill: '#f0f0f0', fillStyle: 'solid' });
          g.appendChild(node);
          g.appendChild(this.rc.line(el.x, el.y, el.x + el.w, el.y + el.h, opts));
          g.appendChild(this.rc.line(el.x + el.w, el.y, el.x, el.y + el.h, opts));
          // Label
          const imgLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          imgLabel.setAttribute('x', el.x + el.w / 2);
          imgLabel.setAttribute('y', el.y + el.h / 2 + 6);
          imgLabel.setAttribute('text-anchor', 'middle');
          imgLabel.setAttribute('font-family', "'Caveat', cursive");
          imgLabel.setAttribute('font-size', '18');
          imgLabel.setAttribute('fill', '#999');
          imgLabel.textContent = '🖼 Image';
          g.appendChild(imgLabel);
          break;
        }
      }

      // Selection indicator
      if (el.id === this.selectedId) {
        const bx = el.type === 'line' || el.type === 'arrow'
          ? Math.min(el.startX, el.endX) - 4
          : el.x - 4;
        const by = el.type === 'line' || el.type === 'arrow'
          ? Math.min(el.startY, el.endY) - 4
          : el.y - 4;
        const bw = el.type === 'line' || el.type === 'arrow'
          ? Math.abs(el.endX - el.startX) + 8
          : el.w + 8;
        const bh = el.type === 'line' || el.type === 'arrow'
          ? Math.abs(el.endY - el.startY) + 8
          : el.h + 8;

        const selRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        selRect.setAttribute('x', bx);
        selRect.setAttribute('y', by);
        selRect.setAttribute('width', Math.max(bw, 20));
        selRect.setAttribute('height', Math.max(bh, 20));
        selRect.setAttribute('fill', 'none');
        selRect.setAttribute('stroke', '#3498db');
        selRect.setAttribute('stroke-width', '1.5');
        selRect.setAttribute('stroke-dasharray', '6 3');
        selRect.setAttribute('rx', '3');
        g.appendChild(selRect);
      }

      this.svg.appendChild(g);
    }
  }

  // ===== Preview while drawing =====
  _drawPreview(start, end) {
    this._clearPreview();
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('id', 'preview-group');
    g.style.opacity = '0.5';

    const opts = {
      stroke: this.strokeColor,
      strokeWidth: this.strokeWidth,
      fill: 'none',
      roughness: 1.5,
      bowing: 1.2,
    };

    const x = Math.min(start.x, end.x);
    const y = Math.min(start.y, end.y);
    const w = Math.abs(end.x - start.x);
    const h = Math.abs(end.y - start.y);

    switch (this.currentTool) {
      case 'rectangle':
        g.appendChild(this.rc.rectangle(x, y, w, h, opts));
        break;
      case 'circle':
        g.appendChild(this.rc.ellipse(x + w / 2, y + h / 2, w, h, opts));
        break;
      case 'line':
        g.appendChild(this.rc.line(start.x, start.y, end.x, end.y, opts));
        break;
      case 'arrow':
        g.appendChild(this.rc.line(start.x, start.y, end.x, end.y, opts));
        break;
      case 'image':
        g.appendChild(this.rc.rectangle(x, y, w, h, opts));
        break;
    }

    this.svg.appendChild(g);
  }

  _clearPreview() {
    const prev = this.svg.querySelector('#preview-group');
    if (prev) prev.remove();
  }

  // ===== Hit testing =====
  _hitTest(pos) {
    // Reverse order — top elements first
    for (let i = this.elements.length - 1; i >= 0; i--) {
      const el = this.elements[i];
      if (this._pointInElement(pos, el)) return el;
    }
    return null;
  }

  _pointInElement(pos, el) {
    const pad = 8;
    if (el.type === 'line' || el.type === 'arrow') {
      return this._pointNearLine(pos, el.startX, el.startY, el.endX, el.endY, 12);
    }
    if (el.type === 'text') {
      return pos.x >= el.x - pad && pos.x <= el.x + el.w + pad &&
             pos.y >= el.y - pad && pos.y <= el.y + el.h + pad;
    }
    return pos.x >= el.x - pad && pos.x <= el.x + el.w + pad &&
           pos.y >= el.y - pad && pos.y <= el.y + el.h + pad;
  }

  _pointNearLine(p, x1, y1, x2, y2, threshold) {
    const A = p.x - x1, B = p.y - y1;
    const C = x2 - x1, D = y2 - y1;
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let t = lenSq !== 0 ? dot / lenSq : -1;
    t = Math.max(0, Math.min(1, t));
    const xx = x1 + t * C, yy = y1 + t * D;
    const dist = Math.sqrt((p.x - xx) ** 2 + (p.y - yy) ** 2);
    return dist < threshold;
  }

  selectElement(id) {
    this.selectedId = id;
    this.render();
  }

  // ===== Text input =====
  _startTextInput(pos) {
    const wrapper = document.getElementById('canvas-wrapper');
    let overlay = document.getElementById('text-input-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'text-input-overlay';
      wrapper.appendChild(overlay);
    }

    overlay.style.display = 'block';
    overlay.style.left = pos.x + 'px';
    overlay.style.top = pos.y + 'px';
    overlay.innerHTML = '<textarea rows="1" placeholder="Type here..."></textarea>';

    const ta = overlay.querySelector('textarea');
    ta.style.color = this.strokeColor;
    ta.focus();

    const commit = () => {
      const text = ta.value.trim();
      if (text) {
        this.addTextElement(pos.x, pos.y, text);
      }
      overlay.style.display = 'none';
      overlay.innerHTML = '';
    };

    ta.addEventListener('blur', commit);
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        ta.blur();
      }
      if (e.key === 'Escape') {
        ta.value = '';
        ta.blur();
      }
    });
  }
}

// Export for app.js
window.SketchCanvas = SketchCanvas;
