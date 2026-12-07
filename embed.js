// Parent-page loader. Chat code, content and styling stay inside the iframe.
(function () {
  'use strict';

  var script = document.currentScript;
  if (!script || !window.URL || !document.body || document.getElementById('yashimauma-ai-frame')) return;
  if (!/^https?:$/.test(location.protocol)) return;

  var source = new URL('widget.html', script.src);
  source.search = '?parentOrigin=' + encodeURIComponent(location.origin);
  var frame = document.createElement('iframe');
  frame.id = 'yashimauma-ai-frame';
  frame.title = 'ヤシマウマ AI 研究サポートアシスタント';
  frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
  frame.setAttribute('referrerpolicy', 'no-referrer');
  frame.src = source.href;
  var viewport = window.visualViewport;
  var expanded = false;

  function size() {
    var width = viewport ? viewport.width : window.innerWidth;
    var height = viewport ? viewport.height : window.innerHeight;
    var left = viewport ? viewport.offsetLeft : 0;
    var top = viewport ? viewport.offsetTop : 0;
    var mobile = width <= 600;
    var safeRight = mobile ? 0 : 16;
    var safeBottom = mobile ? 0 : 16;
    var frameWidth = Math.max(0, Math.min(width - safeRight, expanded ? (mobile ? width : 484) : 244));
    var frameHeight = Math.max(0, Math.min(height - safeBottom, expanded ? (mobile ? height : 710) : 80));
    var rules = {
      position: 'fixed', display: 'block', margin: '0', padding: '0', border: '0',
      background: 'transparent', 'z-index': '1000', right: 'auto', bottom: 'auto',
      'max-width': 'none', 'max-height': 'none', 'min-width': '0', 'min-height': '0',
      width: frameWidth + 'px', height: frameHeight + 'px',
      left: left + width - safeRight - frameWidth + 'px',
      top: top + height - safeBottom - frameHeight + 'px'
    };
    Object.keys(rules).forEach(function (key) { frame.style.setProperty(key, rules[key], 'important'); });
  }

  window.addEventListener('message', function (event) {
    if (event.origin !== source.origin || event.source !== frame.contentWindow || !event.data ||
      event.data.type !== 'yashimauma-ai:state' || typeof event.data.open !== 'boolean') return;
    expanded = event.data.open;
    size();
  });
  window.addEventListener('resize', size);
  if (viewport) {
    viewport.addEventListener('resize', size);
    viewport.addEventListener('scroll', size);
  }
  size();
  document.body.appendChild(frame);
}());
