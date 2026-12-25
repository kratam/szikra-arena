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
      groves: [grove(270, 165, 160), grove(1106, 620, 160), grove(660, 380, 216, 128)],
      covers: [
        prop('stone', 320, 350, 94, 208), prop('stone', 1122, 334, 94, 208),
        prop('shrine', 500, 300, 112), prop('shrine', 924, 480, 112),
        slider(700, 197, 'x', 164), slider(736, 614, 'x', -164),
        prop('stone', 342, 654, 150, 72), prop('stone', 1044, 166, 150, 72)
      ]
    },
    {
      name: 'Holdudvar', theme: 'moon', floor: ['#6c73a8','#464779','#a4a8d7','#524c83','#323653'],
      groves: [grove(288, 328, 140, 230), grove(1108, 334, 140, 230), grove(668, 230, 200), grove(668, 554, 200)],
      covers: [
        prop('shrine', 306, 156, 112), prop('shrine', 1118, 624, 112),
        prop('shrine', 306, 624, 112), prop('shrine', 1118, 156, 112),
        prop('stone', 500, 218, 90, 166), prop('stone', 946, 508, 90, 166),
        prop('stone', 500, 508, 90, 166), prop('stone', 946, 218, 90, 166),
        slider(718, 404, 'x', 106, 1.28)
      ]
    },
    {
      name: 'Lekváros piknik',
      theme: 'picnic',
      groves: [grove(534, 340, 138), grove(925, 327)],
      floor: ['#f3d9b6', '#e7aa94', '#fff0d6', '#d98974', '#a76562'],
      covers: [
        prop('jam', 278, 170, 104), prop('toast', 495, 149, 160, 88),
        prop('toast', 974, 188, 192, 86), prop('jam', 1137, 344, 110),
        prop('toast', 314, 359, 176, 82), prop('jam', 707, 313, 122),
        slider(763, 508, 'x', 120), prop('jam', 483, 593, 100),
        prop('toast', 989, 610, 190, 86), prop('jam', 301, 672, 105)
      ]
    },
    {
      name: 'Citrusliget',
      theme: 'garden',
      groves: [grove(635, 270), grove(710, 545, 155, 80)],
      floor: ['#a7ca83', '#dae29a', '#f3edc2', '#86aa69', '#5d8a61'],
      covers: [
        slider(278, 221, 'y', 106), prop('rock', 468, 150, 143, 62),
        prop('citrus', 842, 230, 120), prop('bush', 1109, 165, 126),
        prop('citrus', 417, 346, 103), prop('bush', 585, 427, 107), prop('rock', 841, 438, 157, 69),
        prop('bush', 1102, 393, 107), prop('rock', 269, 583, 135, 79), prop('bush', 489, 652, 117),
        prop('citrus', 856, 635, 108), prop('bush', 1108, 632, 125)
      ]
    },
    {
      name: 'Tálalópult',
      theme: 'counter',
      groves: [grove(675, 385), grove(1000, 221, 110, 130)],
      floor: ['#80c5bf', '#57a6ab', '#c4e7d6', '#5e9d9f', '#3d7584'],
      covers: [
        prop('bowl', 315, 174, 101), prop('island', 551, 232, 300, 75),
        prop('bowl', 1115, 176, 114), prop('island', 325, 360, 77, 247),
        prop('bowl', 533, 432, 87), prop('bowl', 905, 353, 94),
        prop('island', 939, 554, 250, 79), slider(687, 613, 'x', 99),
        prop('island', 1172, 327, 71, 130)
      ]
    },
    {
      name: 'Cukrászműhely',
      theme: 'bakery',
      groves: [grove(309, 310, 120, 166), grove(863, 374, 151, 110)],
      floor: ['#b2a1ce', '#9684b8', '#e6c6d9', '#8e75a0', '#6c597e'],
      covers: [
        prop('wafer', 299, 174, 219, 80), prop('cookie', 617, 213, 91),
        prop('wafer', 999, 177, 80, 207), prop('cookie', 1223, 224, 97),
        prop('cookie', 467, 379, 114), slider(717, 367, 'y', 100),
        prop('cookie', 1090, 459, 105), prop('wafer', 385, 554, 86, 169),
        prop('wafer', 575, 609, 158, 72), prop('cookie', 898, 640, 101),
        prop('wafer', 1090, 630, 195, 79)
      ]
    }
  ];
})();
