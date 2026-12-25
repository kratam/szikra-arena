'use strict';

const arenaMaps = (() => {
  function prop(kind, x, y, w, h = w) {
    const round = ['jam', 'bush', 'citrus', 'bowl', 'cookie'].includes(kind);
    const tall = ['jam', 'bush', 'island'].includes(kind);
    return { kind, x, y, w, h, radius: round ? w / 2 : 23, height: tall ? 55 : 36 };
  }

  return [
    {
      name: 'Lekváros piknik',
      theme: 'picnic',
      floor: ['#f3d9b6', '#e7aa94', '#fff0d6', '#d98974', '#a76562'],
      covers: [
        prop('jam', 278, 170, 104), prop('toast', 495, 149, 160, 88),
        prop('toast', 974, 188, 192, 86), prop('jam', 1137, 344, 110),
        prop('toast', 314, 359, 176, 82), prop('jam', 707, 313, 122),
        prop('toast', 760, 504, 157, 85), prop('jam', 483, 593, 100),
        prop('toast', 989, 610, 190, 86), prop('jam', 301, 672, 105)
      ]
    },
    {
      name: 'Citrusliget',
      theme: 'garden',
      floor: ['#a7ca83', '#dae29a', '#f3edc2', '#86aa69', '#5d8a61'],
      covers: [
        prop('bush', 290, 209, 113), prop('rock', 468, 150, 143, 62),
        prop('citrus', 842, 230, 120), prop('bush', 1109, 165, 126),
        prop('citrus', 417, 346, 103), prop('bush', 585, 427, 107), prop('rock', 841, 438, 157, 69),
        prop('bush', 1102, 393, 107), prop('rock', 269, 583, 135, 79), prop('bush', 489, 652, 117),
        prop('citrus', 856, 635, 108), prop('bush', 1108, 632, 125)
      ]
    },
    {
      name: 'Tálalópult',
      theme: 'counter',
      floor: ['#80c5bf', '#57a6ab', '#c4e7d6', '#5e9d9f', '#3d7584'],
      covers: [
        prop('bowl', 315, 174, 101), prop('island', 551, 232, 300, 75),
        prop('bowl', 1115, 176, 114), prop('island', 325, 360, 77, 247),
        prop('bowl', 533, 432, 87), prop('bowl', 905, 353, 94),
        prop('island', 939, 554, 250, 79), prop('bowl', 687, 620, 104),
        prop('island', 1172, 327, 71, 130)
      ]
    },
    {
      name: 'Cukrászműhely',
      theme: 'bakery',
      floor: ['#b2a1ce', '#9684b8', '#e6c6d9', '#8e75a0', '#6c597e'],
      covers: [
        prop('wafer', 299, 174, 219, 80), prop('cookie', 617, 213, 91),
        prop('wafer', 999, 177, 80, 207), prop('cookie', 1223, 224, 97),
        prop('cookie', 467, 379, 114), prop('wafer', 687, 367, 161, 96),
        prop('cookie', 1090, 459, 105), prop('wafer', 385, 554, 86, 169),
        prop('wafer', 575, 609, 158, 72), prop('cookie', 898, 640, 101),
        prop('wafer', 1090, 630, 195, 79)
      ]
    }
  ];
})();
