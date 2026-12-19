/* Deuxième touche : démarrage. */
(function (global) {
  'use strict';
  const A = global.DTA, S = global.DT_STORE;
  S.load(); A.applyTheme();
  global.addEventListener('hashchange', A.go);
  A.go(); A.startLoop();
  /* Hors de Claude (version installée sur l'appareil), l'appli se met en cache pour fonctionner sans réseau. */
  try {
    if ('serviceWorker' in global.navigator && global.location.protocol === 'https:' && /github\.io$/.test(global.location.hostname)) global.navigator.serviceWorker.register('sw.js');
  } catch (e) { /* rien */ }
})(window);
