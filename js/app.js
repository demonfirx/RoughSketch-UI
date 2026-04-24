/**
 * app.js - Main app: toolbar wiring, templates, export
 */
document.addEventListener('DOMContentLoaded', function() {
  var svgEl = document.getElementById('rough-canvas');
  var canvas = new SketchCanvas(svgEl);

  // Tool buttons
  document.querySelectorAll('.tool-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.tool-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      canvas.currentTool = btn.dataset.tool;
    });
  });

  // Color palette
  document.querySelectorAll('#color-palette .color-swatch').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('#color-palette .color-swatch').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      canvas.strokeColor = btn.dataset.color;
    });
  });

  // Fill palette
  document.querySelectorAll('#fill-palette .color-swatch').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('#fill-palette .color-swatch').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      canvas.fillColor = btn.dataset.fill;
    });
  });

  // Stroke width
  document.querySelectorAll('.stroke-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.stroke-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      canvas.strokeWidth = parseInt(btn.dataset.stroke);
    });
  });

  // Clear
  document.getElementById('btn-clear').addEventListener('click', function() {
    if (canvas.elements.length === 0) return;
    if (confirm('Clear all elements?')) canvas.clear();
  });

  // Export PNG
  document.getElementById('btn-export').addEventListener('click', function() {
    exportAsPng();
  });

  function exportAsPng() {
    var wrapper = document.getElementById('canvas-wrapper');
    html2canvas(wrapper, {
      backgroundColor: '#fffef9',
      scale: 2,
      useCORS: true,
      logging: false
    }).then(function(c) {
      var link = document.createElement('a');
      link.download = 'roughsketch-wireframe.png';
      link.href = c.toDataURL('image/png');
      link.click();
    }).catch(function(err) {
      alert('Export failed: ' + err.message);
    });
  }

  // Templates dropdown
  var templateBtn = document.getElementById('btn-templates');
  var templateMenu = document.getElementById('template-menu');

  templateBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    templateMenu.classList.toggle('open');
  });

  document.addEventListener('click', function() {
    templateMenu.classList.remove('open');
  });

  // Template definitions
  var templates = {
    login: function() {
      canvas.clear();
      var cx = Math.floor(canvas.width / 2);
      var cy = 60;
      // Title
      canvas.addElement({ type: 'text', x: cx - 60, y: cy, w: 120, h: 30, text: 'Login Page', stroke: '#2c3e50', fill: 'transparent', strokeWidth: 2 });
      // Card background
      canvas.addElement({ type: 'rectangle', x: cx - 160, y: cy + 50, w: 320, h: 340, stroke: '#2c3e50', fill: '#ffeaa7', strokeWidth: 2 });
      // Avatar circle
      canvas.addElement({ type: 'circle', x: cx - 35, y: cy + 70, w: 70, h: 70, stroke: '#2c3e50', fill: '#dfe6e9', strokeWidth: 2 });
      // Username field
      canvas.addElement({ type: 'rectangle', x: cx - 120, y: cy + 160, w: 240, h: 40, stroke: '#2c3e50', fill: '#fff', strokeWidth: 1 });
      canvas.addElement({ type: 'text', x: cx - 110, y: cy + 162, w: 100, h: 30, text: 'Username', stroke: '#999', fill: 'transparent', strokeWidth: 1 });
      // Password field
      canvas.addElement({ type: 'rectangle', x: cx - 120, y: cy + 220, w: 240, h: 40, stroke: '#2c3e50', fill: '#fff', strokeWidth: 1 });
      canvas.addElement({ type: 'text', x: cx - 110, y: cy + 222, w: 100, h: 30, text: 'Password', stroke: '#999', fill: 'transparent', strokeWidth: 1 });
      // Login button
      canvas.addElement({ type: 'rectangle', x: cx - 120, y: cy + 290, w: 240, h: 44, stroke: '#3498db', fill: '#74b9ff', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: cx - 30, y: cy + 295, w: 60, h: 30, text: 'Login', stroke: '#2c3e50', fill: 'transparent', strokeWidth: 2 });
      // Forgot password
      canvas.addElement({ type: 'text', x: cx - 60, y: cy + 350, w: 120, h: 30, text: 'Forgot password?', stroke: '#3498db', fill: 'transparent', strokeWidth: 1 });
    },

    dashboard: function() {
      canvas.clear();
      // Top nav bar
      canvas.addElement({ type: 'rectangle', x: 20, y: 20, w: canvas.width - 40, h: 50, stroke: '#2c3e50', fill: '#dfe6e9', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: 40, y: 25, w: 100, h: 30, text: 'Dashboard', stroke: '#2c3e50', fill: 'transparent', strokeWidth: 2 });
      // Sidebar
      canvas.addElement({ type: 'rectangle', x: 20, y: 80, w: 180, h: canvas.height - 140, stroke: '#2c3e50', fill: '#f0f0f0', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: 40, y: 90, w: 60, h: 30, text: 'Menu', stroke: '#2c3e50', fill: 'transparent', strokeWidth: 2 });
      // Menu items
      var menuItems = ['Home', 'Analytics', 'Users', 'Settings'];
      for (var i = 0; i < menuItems.length; i++) {
        canvas.addElement({ type: 'text', x: 45, y: 130 + i * 40, w: 80, h: 30, text: menuItems[i], stroke: '#7f8c8d', fill: 'transparent', strokeWidth: 1 });
      }
      // Stat cards
      var cardW = Math.floor((canvas.width - 280) / 3) - 15;
      for (var j = 0; j < 3; j++) {
        var cx = 220 + j * (cardW + 15);
        canvas.addElement({ type: 'rectangle', x: cx, y: 90, w: cardW, h: 100, stroke: '#2c3e50', fill: '#ffeaa7', strokeWidth: 2 });
        canvas.addElement({ type: 'text', x: cx + 15, y: 100, w: 60, h: 30, text: ['Users', 'Revenue', 'Orders'][j], stroke: '#7f8c8d', fill: 'transparent', strokeWidth: 1 });
        canvas.addElement({ type: 'text', x: cx + 15, y: 135, w: 60, h: 30, text: ['1,234', '$5.6k', '89'][j], stroke: '#2c3e50', fill: 'transparent', strokeWidth: 2 });
      }
      // Chart area
      canvas.addElement({ type: 'rectangle', x: 220, y: 210, w: canvas.width - 260, h: 200, stroke: '#2c3e50', fill: '#fff', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: 240, y: 220, w: 80, h: 30, text: 'Chart Area', stroke: '#999', fill: 'transparent', strokeWidth: 1 });
      // Fake chart lines
      canvas.addElement({ type: 'line', x: 260, y: 380, w: 200, h: 50, startX: 260, startY: 380, endX: 380, endY: 300, stroke: '#3498db', fill: 'transparent', strokeWidth: 2 });
      canvas.addElement({ type: 'line', x: 380, y: 300, w: 200, h: 50, startX: 380, startY: 300, endX: 500, endY: 340, stroke: '#3498db', fill: 'transparent', strokeWidth: 2 });
      canvas.addElement({ type: 'line', x: 500, y: 340, w: 200, h: 50, startX: 500, startY: 340, endX: 650, endY: 270, stroke: '#3498db', fill: 'transparent', strokeWidth: 2 });
    },

    landing: function() {
      canvas.clear();
      var w = canvas.width;
      // Nav bar
      canvas.addElement({ type: 'rectangle', x: 20, y: 20, w: w - 40, h: 50, stroke: '#2c3e50', fill: '#dfe6e9', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: 40, y: 25, w: 80, h: 30, text: 'Logo', stroke: '#2c3e50', fill: 'transparent', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: w - 300, y: 25, w: 200, h: 30, text: 'Home  About  Pricing  Contact', stroke: '#7f8c8d', fill: 'transparent', strokeWidth: 1 });
      // Hero section
      canvas.addElement({ type: 'rectangle', x: 20, y: 80, w: w - 40, h: 220, stroke: '#2c3e50', fill: '#74b9ff', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: Math.floor(w / 2) - 100, y: 120, w: 200, h: 30, text: 'Big Hero Title', stroke: '#2c3e50', fill: 'transparent', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: Math.floor(w / 2) - 120, y: 165, w: 240, h: 30, text: 'Subtitle goes here nicely', stroke: '#2c3e50', fill: 'transparent', strokeWidth: 1 });
      // CTA button
      canvas.addElement({ type: 'rectangle', x: Math.floor(w / 2) - 70, y: 220, w: 140, h: 44, stroke: '#e74c3c', fill: '#fab1a0', strokeWidth: 2 });
      canvas.addElement({ type: 'text', x: Math.floor(w / 2) - 50, y: 225, w: 100, h: 30, text: 'Get Started', stroke: '#2c3e50', fill: 'transparent', strokeWidth: 2 });
      // Features section - 3 columns
      var colW = Math.floor((w - 80) / 3) - 10;
      for (var k = 0; k < 3; k++) {
        var fx = 30 + k * (colW + 15);
        canvas.addElement({ type: 'rectangle', x: fx, y: 320, w: colW, h: 160, stroke: '#2c3e50', fill: '#ffeaa7', strokeWidth: 1 });
        canvas.addElement({ type: 'circle', x: fx + colW / 2 - 25, y: 335, w: 50, h: 50, stroke: '#2c3e50', fill: '#dfe6e9', strokeWidth: 1 });
        canvas.addElement({ type: 'text', x: fx + 20, y: 395, w: 80, h: 30, text: ['Feature 1', 'Feature 2', 'Feature 3'][k], stroke: '#2c3e50', fill: 'transparent', strokeWidth: 1 });
        canvas.addElement({ type: 'text', x: fx + 15, y: 425, w: 100, h: 30, text: 'Description text', stroke: '#999', fill: 'transparent', strokeWidth: 1 });
      }
      // Footer
      canvas.addElement({ type: 'rectangle', x: 20, y: 500, w: w - 40, h: 50, stroke: '#2c3e50', fill: '#dfe6e9', strokeWidth: 1 });
      canvas.addElement({ type: 'text', x: Math.floor(w / 2) - 60, y: 505, w: 120, h: 30, text: '(c) 2026 Company', stroke: '#999', fill: 'transparent', strokeWidth: 1 });
    }
  };

  // Wire template buttons
  document.querySelectorAll('#template-menu button').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var tpl = btn.dataset.template;
      if (templates[tpl]) {
        templates[tpl]();
      }
      templateMenu.classList.remove('open');
    });
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', function(e) {
    if (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT') return;
    switch (e.key.toLowerCase()) {
      case 'v': selectTool('select'); break;
      case 'r': selectTool('rectangle'); break;
      case 'c': selectTool('circle'); break;
      case 'l': selectTool('line'); break;
      case 'a': selectTool('arrow'); break;
      case 't': selectTool('text'); break;
      case 'i': selectTool('image'); break;
    }
  });

  function selectTool(tool) {
    document.querySelectorAll('.tool-btn').forEach(function(b) { b.classList.remove('active'); });
    var btn = document.querySelector('.tool-btn[data-tool="' + tool + '"]');
    if (btn) {
      btn.classList.add('active');
      canvas.currentTool = tool;
    }
  }
});
