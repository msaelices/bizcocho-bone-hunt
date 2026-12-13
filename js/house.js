// Medidas de la casa, en un solo sitio. Cada habitación va de x -7 a 7 y de z -4 (pared) a 6,5 (donde está la cámara).
export const ROOM_W = 14, ROOM_H = 5.2, BACK = -4, FRONT = 6.5, GAP = .3, STEP = ROOM_W + GAP;
export const WALK = { front: 5.1, width: ROOM_W };   // por dónde anda Bizcocho
export const DIVIDER = 1.4;                          // los tabiques llegan hasta aquí; por delante se pasa
export const PASS = 2.5;                             // z por la que se cruza de una habitación a otra
export const LIM_X = ROOM_W / 2 - .25, LIM_Z = [-3.75, 5]; // hasta dónde rueda lo que se cae
