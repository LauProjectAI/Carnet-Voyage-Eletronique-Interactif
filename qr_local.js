/**
 * qr_local.js — Générateur de QR Code 100 % local (zéro appel réseau externe)
 * S'appuie sur assets/vendor/qrcode.min.js (licence MIT) pour produire un SVG Data URL net.
 */
(function (global) {
  'use strict';

  /**
   * Génère une image QR Code au format Data URL SVG.
   * @param {string} text - Contenu texte ou URL à encoder.
   * @param {object} [options]
   * @param {string} [options.color='#144534'] - Couleur des modules (hex/CSS).
   * @param {string} [options.bgColor='#ffffff'] - Couleur de fond.
   * @param {number} [options.size=240] - Largeur/hauteur en pixels du SVG.
   * @param {number} [options.margin=2] - Marge tranquille en nombre de modules.
   * @returns {string} Data URL SVG (data:image/svg+xml;charset=utf-8,...)
   */
  function generateLocalQrDataUrl(text, options) {
    var opts = options || {};
    var color = opts.color || '#144534';
    var bgColor = opts.bgColor || '#ffffff';
    var size = Number(opts.size) > 0 ? Number(opts.size) : 240;
    var margin = typeof opts.margin === 'number' && opts.margin >= 0 ? opts.margin : 2;
    var payload = String(text == null || text === '' ? 'GIRARDOT' : text);

    if (typeof global.qrcode !== 'function') {
      console.warn('qrcode.min.js non chargé — impossible de générer le QR Code local.');
      return '';
    }

    // Activer l'encodage UTF-8 pour supporter les caractères accentués
    if (global.qrcode.stringToBytesFuncs && global.qrcode.stringToBytesFuncs['UTF-8']) {
      global.qrcode.stringToBytes = global.qrcode.stringToBytesFuncs['UTF-8'];
    }

    var qr = global.qrcode(0, 'M');
    qr.addData(payload);
    qr.make();

    var count = qr.getModuleCount();
    var total = count + margin * 2;
    var pathParts = [];

    for (var row = 0; row < count; row++) {
      for (var col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          pathParts.push('M' + (col + margin) + ',' + (row + margin) + 'h1v1h-1z');
        }
      }
    }

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" ' +
      'width="' + size + '" height="' + size + '" shape-rendering="crispEdges">' +
      '<rect width="100%" height="100%" fill="' + bgColor + '"/>' +
      '<path d="' + pathParts.join('') + '" fill="' + color + '"/>' +
      '</svg>';

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  global.generateLocalQrDataUrl = generateLocalQrDataUrl;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generateLocalQrDataUrl: generateLocalQrDataUrl };
  }
})(typeof window !== 'undefined' ? window : globalThis);
