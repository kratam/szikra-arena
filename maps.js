'use strict';

const arenaMaps = (() => {
  function prop(kind, x, y, w, h = w) {
    const round = ['jam', 'bush', 'citrus', 'bowl', 'cookie'].includes(kind);
    const tall = ['jam', 'bush', 'island', 'shrine'].includes(kind);
    return { kind, x, y, w, h, radius: round ? w / 2 : 23, height: tall ? 55 : 36 };
  }

  function slider(x, y, axis, travel, speed = 1) {
    return { ...prop('cart', x, y, 100, 84), axis, travel, speed, origin: axis === 'x' ? x : y };
  }

  function pool(x, y, w, h) {
    return { kind: 'pool', x, y, w, h, radius: Math.min(42, w / 2, h / 2), height: 0 };
  }

  function grove(x, y, w = 180, h = 108) {
    return { x, y, w, h };
  }

  return [
    {
      name: 'Sziromvölgy', theme: 'spring', floor: ['#9bc463','#77a451','#e8f2ab','#588957','#396055'],
      groves: [grove(260, 340), grove(1096, 444), grove(550, 645), grove(821, 139)],
      covers: [
        prop('shrine', 320, 175, 116), prop('shrine', 1100, 605, 116),
        prop('stone', 288, 605, 192, 84), prop('stone', 1056, 185, 192, 84),
        prop('shrine', 700, 378, 136),
        slider(490, 400, 'y', 145), slider(946, 400, 'y', -145)
      ]
    },
    {
      name: 'Korallöböl', theme: 'beach', floor: ['#42cecb','#2eb9bb','#b0fbeb','#317f90','#235977'],
      // Két félsziget, középen egyetlen keskeny átjáró.
      gates: [475, 1060],
      groves: [grove(296, 165, 160), grove(1080, 620, 160), grove(665, 389, 206, 115)],
      covers: [
        pool(595, 10, 346, 355), pool(595, 527, 346, 355),
        prop('stone', 290, 350, 94, 208), prop('stone', 1152, 334, 94, 208),
        slider(450, 331, 'y', 145), slider(986, 477, 'y', -145),
        prop('stone', 260, 654, 150, 72), prop('stone', 1126, 166, 150, 72)
      ]
    },
    {
      name: 'Holdudvar', theme: 'moon', floor: ['#6c73a8','#464779','#a4a8d7','#524c83','#323653'],
      // Körút a holdtó körül.
      groves: [grove(263, 337, 140, 230), grove(1133, 337, 140, 230), grove(668, 169, 200), grove(668, 620, 200)],
      covers: [
        pool(541, 307, 454, 278),
        prop('shrine', 306, 156, 112), prop('shrine', 1118, 624, 112),
        prop('shrine', 306, 624, 112), prop('shrine', 1118, 156, 112),
        slider(523, 180, 'x', 85, 1.28), slider(913, 637, 'x', -85, 1.28)
      ]
    },
    {
      name: 'Lekváros piknik',
      theme: 'picnic',
      groves: [grove(434, 340, 138), grove(944, 454, 138)],
      floor: ['#f3d9b6', '#e7aa94', '#fff0d6', '#d98974', '#a76562'],
      covers: [
        prop('toast', 296, 58, 88, 490), prop('jam', 288, 640, 105),
        prop('toast', 610, 339, 88, 495), prop('jam', 600, 150, 106),
        prop('toast', 838, 58, 88, 495), prop('jam', 830, 645, 105),
        prop('toast', 1152, 344, 88, 490), prop('jam', 1144, 152, 105),
        slider(446, 610, 'y', 112), slider(990, 198, 'y', -112)
      ]
    },
    {
      name: 'Citrusliget',
      theme: 'garden',
      groves: [grove(635, 270), grove(710, 545, 155, 80)],
      floor: ['#a7ca83', '#dae29a', '#f3edc2', '#86aa69', '#5d8a61'],
      covers: [
        pool(0, 252, 430, 97), pool(1106, 543, 430, 97),
        pool(550, 546, 112, 332), pool(874, 14, 112, 332),
        slider(281, 540, 'y', 124), prop('rock', 468, 150, 143, 62),
        prop('citrus', 1152, 230, 120), prop('bush', 1049, 119, 108),
        prop('citrus', 417, 413, 103), prop('bush', 585, 391, 107), prop('rock', 841, 438, 157, 69),
        prop('bush', 1102, 393, 107), prop('citrus', 856, 635, 108)
      ]
    },
    {
      name: 'Tálalópult',
      theme: 'counter',
      // Három hosszú sáv, eltolt átjárókkal.
      groves: [grove(335, 393, 196), grove(1000, 386, 196)],
      floor: ['#80c5bf', '#57a6ab', '#c4e7d6', '#5e9d9f', '#3d7584'],
      covers: [
        prop('island', 30, 259, 485, 78), prop('island', 699, 259, 586, 78),
        prop('island', 251, 555, 586, 78), prop('island', 1021, 555, 485, 78),
        prop('bowl', 351, 96, 80), prop('bowl', 1093, 716, 80),
        slider(718, 404, 'x', 151, 1.45)
      ]
    },
    {
      name: 'Cukrászműhely',
      theme: 'bakery',
      groves: [grove(309, 310, 120, 166), grove(1107, 416, 120, 166)],
      floor: ['#b2a1ce', '#9684b8', '#e6c6d9', '#8e75a0', '#6c597e'],
      covers: [
        prop('wafer', 287, 174, 315, 80), prop('wafer', 522, 248, 80, 145),
        prop('wafer', 934, 638, 315, 80), prop('wafer', 934, 499, 80, 145),
        prop('wafer', 287, 638, 315, 80), prop('wafer', 522, 499, 80, 145),
        prop('wafer', 934, 174, 315, 80), prop('wafer', 934, 248, 80, 145),
        prop('cookie', 396, 500, 94), prop('cookie', 1046, 290, 94),
        slider(718, 404, 'y', 168)
      ]
    }
  ];
})();
