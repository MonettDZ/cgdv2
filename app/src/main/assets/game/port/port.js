// Port layer for the wide-window layout and the replaced backgrounds.
// Loaded after the engine and before main.js, so cc.Canvas can be patched.
(function () {
  var DESIGN_W = 720, DESIGN_H = 1280;
  // Edge mode moves side UI to the window edges and widens the window background. It is opt-in:
  // enable with window.PORT_EDGE_UI = true before the game starts. Off by default because moving
  // nodes after the engine has laid them out causes overlaps (see docs/PORT_LAYOUT.md).
  var EDGE_UI = !!window.PORT_EDGE_UI;
  // Side UI is any top-level node centred on the screen whose centre lies this far from the middle.
  var SIDE_MIN_ABS_X = 220;
  // Nodes below this height (design units from the centre) are the bottom bar; they stay put.
  var BOTTOM_MAX_Y = -400;
  // Background textures to replace: texture uuid -> image under port/bg/.
  var BG = {
    '7f1b24db-df60-47c0-8957-16af2d0db756': 'port/bg/chon_gioi_tinh.png',   // character select
    'ebd42ab2-bb32-4e07-8e16-7849b4324bab': 'port/bg/cay_uoc_nguyen.png',    // wish tree courtyard
    '85a1590b-3729-4b19-aea8-e4a8b504602b': 'port/bg/nen_xanh_mint.png',     // mint home background
    'cdaef4e4-3d41-42b6-9840-ab5575de2d61': 'port/bg/bia.jpg'                // cover art
  };

  // Chinese text that is written directly into scenes (not in the language table). Translated at runtime.
  var TEXT = {
    'Thêm lối tắt nhận quà': 'Quà mời khách'
  };

  // Loading screen: one fixed background for every loading view. No other image is used there.
  var LOADING_BG = 'port/bg/loading.jpg';
  var loadingRec = { img: new Image(), w: 0, h: 0, ready: false, sf: null };
  loadingRec.img.onload = function () {
    loadingRec.w = loadingRec.img.naturalWidth; loadingRec.h = loadingRec.img.naturalHeight;
    loadingRec.ready = true; applyLayout();
  };
  loadingRec.img.src = LOADING_BG;
  function loadingFrame() {
    if (loadingRec.sf) return loadingRec;
    if (!loadingRec.ready) return null;
    var tex = new cc.Texture2D();
    tex.initWithElement(loadingRec.img);
    tex.handleLoadedTexture();
    loadingRec.sf = new cc.SpriteFrame(tex);
    return loadingRec;
  }
  // A scene is a loading view when it shows one of the game's loading sprites.
  function isLoadingScene(scene) {
    var found = false;
    walk(scene, function (n) {
      if (found) return;
      var sp = n.getComponent(cc.Sprite);
      var nm = sp && sp.spriteFrame && sp.spriteFrame.name;
      if (nm && /加载/.test(nm)) found = true;
    });
    return found;
  }

  var images = {};   // uuid -> {img, w, h, ready}
  var frames = {};   // uuid -> {sf, w, h}

  Object.keys(BG).forEach(function (uuid) {
    var img = new Image();
    var rec = { img: img, w: 0, h: 0, ready: false };
    img.onload = function () { rec.w = img.naturalWidth; rec.h = img.naturalHeight; rec.ready = true; applyLayout(); };
    img.src = BG[uuid];
    images[uuid] = rec;
  });

  function frameFor(uuid) {
    if (frames[uuid]) return frames[uuid];
    var rec = images[uuid];
    if (!rec || !rec.ready) return null;
    var tex = new cc.Texture2D();
    tex.initWithElement(rec.img);
    tex.handleLoadedTexture();
    frames[uuid] = { sf: new cc.SpriteFrame(tex), w: rec.w, h: rec.h };
    return frames[uuid];
  }

  // Nodes inside a ScrollView are world content (e.g. the market map). They must not be moved.
  // Masks are not used here: the main HUD itself is under a mask.
  function insideScrollOrMask(node) {
    for (var n = node.parent; n; n = n.parent) {
      if (n.getComponent(cc.ScrollView)) return true;
    }
    return false;
  }

  // The loading bar is the node "New ProgressBar" with everything under it (its fill and frame).
  function inLoadingBar(node) {
    for (var n = node; n; n = n.parent) { if (n.name === 'New ProgressBar') return true; }
    return false;
  }
  function walk(node, fn) {
    fn(node);
    node.children.forEach(function (c) { walk(c, fn); });
  }
  // Window resized: make the canvas and every widget re-align with the new screen size.
  function relayoutScene() {
    try {
      var sc = cc.director.getScene();
      if (!sc) return;
      var cv = cc.Canvas && cc.Canvas.instance;
      if (cv && cv.alignWithScreen) cv.alignWithScreen();
      walk(sc, function (n) {
        var w = n.getComponent(cc.Widget);
        if (w && w.updateAlignment) w.updateAlignment();
      });
    } catch (e) { console.error('relayout failed: ' + (e && e.stack || e)); }
  }

  var canvasEl = null;
  function setCanvasReady(ready) {
    if (!canvasEl) canvasEl = document.getElementById('GameCanvas');
    if (!canvasEl) return;
    canvasEl.classList.toggle('port-hidden', !ready);
  }

  function applyLayout() {
    var replaced = 0;
    var scene = cc.director.getScene();
    var canvas = cc.Canvas && cc.Canvas.instance;
    if (!scene || !canvas) return;
    if (EDGE_UI) cc.view.setDesignResolutionSize(DESIGN_W, DESIGN_H, cc.ResolutionPolicy.FIXED_HEIGHT);
    var centre = canvas.node.convertToWorldSpaceAR(cc.v2(0, 0));
    var vs = cc.view.getVisibleSize();
    var extraHalf = (vs.width - DESIGN_W) / 2;

    // 0) Loading view: only the loading bar and the loading background are shown. Every other image is hidden.
    if (isLoadingScene(scene)) {
      var lf = loadingFrame();
      var big = null, bigArea = 0;
      walk(scene, function (node) {
        if (!node.activeInHierarchy) return;
        var sp0 = node.getComponent(cc.Sprite);
        if (!sp0 || !sp0.spriteFrame) return;
        var area = node.width * node.height;
        if (area > bigArea) { bigArea = area; big = { node: node, sp: sp0 }; }
      });
      walk(scene, function (node) {
        var sp1 = node.getComponent(cc.Sprite);
        if (!sp1) return;
        sp1.enabled = !!(inLoadingBar(node) || (big && node === big.node && lf));
      });
      if (big && lf) {
        if (big.sp.spriteFrame !== lf.sf) big.sp.spriteFrame = lf.sf;
        var sl = Math.max(vs.width / lf.w, vs.height / lf.h);
        big.sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        big.node.setContentSize(lf.w * sl, lf.h * sl);
        replaced++;
      }
    }

    // 1) Backgrounds: cover the visible area with the replacement image.
    walk(scene, function (node) {
      var sp = node.getComponent(cc.Sprite);
      if (!sp || !sp.spriteFrame || !sp.spriteFrame.getTexture) return;
      var tex = sp.spriteFrame.getTexture();
      var uuid = tex && tex._uuid;
      if (!uuid || !BG[uuid]) return;
      var f = frameFor(uuid);
      if (!f) return;
      if (sp.spriteFrame !== f.sf) sp.spriteFrame = f.sf;
      replaced++;
      var s = Math.max(vs.width / f.w, vs.height / f.h);
      sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
      node.setContentSize(f.w * s, f.h * s);
    });

    if (EDGE_UI) {
      // 1b) Full-screen layers: dim sprites behind dialogs, blocking layers, and full-screen masks
      // (the market view is clipped by a 720-wide mask). They are authored at 720 wide, so widen them.
      // Widgets are not an obstacle here: the widened size is re-applied on every pass.
      walk(scene, function (node) {
        if (!node.activeInHierarchy) return;
        if (Math.abs(node.width - DESIGN_W) > 1 || node.height < DESIGN_H - 1) return;
        if (Math.abs(node.x) > 1) return;
        var sp = node.getComponent(cc.Sprite);
        var isLayer = node.getComponent(cc.BlockInputEvents) || node.getComponent(cc.Mask) ||
                      (sp && node.parent && node.parent.name === "commonEventLayer");
        if (!isLayer) return;
        node.setContentSize(vs.width, node.height);
      });

      // 1d) Bottom fence bar: lay sprite-only copies end to end so the bar covers the visible width.
      // Copies are plain sprites: cc.instantiate would also copy the bar's buttons (duplicate row).
      walk(scene, function (node) {
        if (!node.activeInHierarchy || !node.parent || node.__portFenceDone) return;
        var sp = node.getComponent(cc.Sprite);
        if (!sp || Math.abs(node.width - DESIGN_W) > 1 || node.y > -450 || Math.abs(node.x) > 1) return;
        node.__portFenceDone = true;
        var extra = Math.ceil((vs.width - DESIGN_W) / 2 / DESIGN_W) + 1;
        for (var k = 1; k <= extra; k++) {
          [-1, 1].forEach(function (dir) {
            var c = new cc.Node("fenceExt");
            var csp = c.addComponent(cc.Sprite);
            csp.spriteFrame = sp.spriteFrame;
            csp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            csp.type = sp.type;
            c.setContentSize(node.width, node.height);
            c.anchorX = node.anchorX; c.anchorY = node.anchorY;
            c.x = node.x + dir * k * DESIGN_W;
            c.y = node.y;
            c.__portFenceCopy = true;
            node.parent.addChild(c, node.getSiblingIndex());
          });
        }
      });
    }
    // 1c) Chinese labels written into scenes.
    walk(scene, function (node) {
      var l = node.getComponent(cc.Label) || node.getComponent(cc.RichText);
      if (!l || !l.string) return;
      var t = TEXT[l.string];
      if (t && l.string !== t) l.string = t;
    });

    if (EDGE_UI) {
      // 2) Side button groups: whole containers move outwards. Children move with their container,
      // so icons and labels stay together. Only these three containers are moved.
      // Each entry: node name, optional parent name (the setting button also exists elsewhere), side.
      var EDGE_GROUPS = [
        { name: "leftBtnNode", side: -1 },
        { name: "Nút cài đặt", parent: "UI", side: -1 },
        { name: "rightBtnNode", side: 1 },
        { name: "_btn_招募家丁", parent: "UI", side: 1 },
        { name: "timeNode", side: 1 }
      ];
      walk(scene, function (node) {
        if (!node.activeInHierarchy || !node.parent) return;
        for (var g = 0; g < EDGE_GROUPS.length; g++) {
          var e = EDGE_GROUPS[g];
          if (node.name !== e.name) continue;
          if (e.parent && node.parent.name !== e.parent) continue;
          var desired = e.side * extraHalf;
          var applied = node.__portShift || 0;
          node.x += desired - applied;
          node.__portShift = desired;
          return;
        }
      });
    }
    return replaced;
  }


  // The design height is set inside applyLayout (see tick below). Calling engine view APIs before the
  // game container exists throws, so the attach step only waits for the engine.
  var timer = setInterval(function () {
    if (window.cc && cc.Canvas && cc.director && cc.view && cc.director.on) {
      clearInterval(timer);
      // Scene launch events are not reliable here, so watch the current scene directly.
      // Re-apply periodically, and hide the canvas while a new scene is still showing the original art.
      var lastScene = null, passesOnScene = 0, shownFirst = false;
      (function tick() {
        try {
          var sc = cc.director.getScene();
          if (sc !== lastScene) { lastScene = sc; passesOnScene = 0; setCanvasReady(false); }
          var replaced = applyLayout();
          passesOnScene++;
          // Show once this scene has a replaced background. A loading view never shows the game's own art:
          // it waits for the loading image (with a time limit so the screen can never stay hidden).
          var loadingView = isLoadingScene(sc);
          if (replaced > 0 || (!loadingView && passesOnScene >= 4) || performance.now() > 6000) setCanvasReady(true);
        } catch (e) { console.error('port layout failed: ' + (e && e.stack || e)); }
        setTimeout(tick, 60);
      })();
      var pending = null;
      window.addEventListener('resize', function () {
        clearTimeout(pending);
        pending = setTimeout(function () { relayoutScene(); applyLayout(); }, 60);
      });
    }
  }, 20);
})();
