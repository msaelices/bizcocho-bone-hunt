# 🐶 Bizcocho busca sus huesos

Minijuego web en 3D para tablet pensado para peques. Bizcocho es un perrito color crema
con una oreja marrón y una mancha en el ojo que ha perdido **10 huesos** por la casa.

## Cómo se juega

- **Toca las cosas** de la habitación para que Bizcocho vaya a tirarlas al suelo. ¡Debajo de algunas hay un hueso!
- **Toca el hueso** que brilla para guardarlo. Arriba se ven los huesos encontrados.
- **Toca a Bizcocho** para que ladre y dé saltitos. Toca el suelo y va hacia allí.
- Cambia de habitación con los botones de arriba: 🛋️ salón rosa, 🍳 cocina amarilla, 🛏️ dormitorio azul.
- 🛁 **Baño**: bañera, ducha, váter y un empapador para el pipí.
- **Cuidar a Bizcocho**: cuando necesita algo aparece un bocadillo sobre su cabeza
  (🍖 hambre, 💧 sed, 💦 pipí, 💤 sueño, 🛁 sucio, 🎾 aburrido). Al tocarlo se va a la habitación
  donde se resuelve y una manita 👇 señala qué tocar.
  - Cuencos de comida y agua en la cocina.
  - Pipí en el empapador del baño (¡premio!). Si nadie le lleva, deja un charquito que se friega tocándolo 🧽.
  - Baño: tocar la bañera, frotar a Bizcocho con el dedo para hacer espuma y tocar la ducha para aclarar. Al salir se sacude.
  - Dormir en su camita del dormitorio: baja la luz y salen Zzz. Tocarle le despierta.
  - 🎾 lanza la pelota y Bizcocho la trae.
  - Frotarle con el dedo le hace cosquillas; si se le frota mucho se tumba panza arriba.
- **Trastadas**: lo que ya está en el suelo, si se vuelve a tocar, Bizcocho lo muerde y lo destroza
  (los jarrones se hacen añicos, los peluches sueltan relleno, el papel higiénico lo desenrolla
  por todo el baño, la maceta acaba en un montón de tierra y la comida se la come). También puede
  morder el sofá y la cama, y si está sucio deja huellas de barro.
- 🚗 **Mamá vuelve**: el cochecito de arriba avanza hacia casa y pita cuando está cerca (tocarlo la
  hace venir ya). Al llegar, mamá entra, mira el desastre y reacciona. La tarjeta da estrellas 💥
  según el destrozo (o 😇 si todo está recogido); con 🔄 mamá lo recoge todo y se vuelve a ir.
- 👚 **Armario**: sombreros, gafas, collares y ropa para vestir a Bizcocho. 🎲 elige un conjunto sorpresa.
- 🧹 vuelve a colocar todo en su sitio. 🔊 quita o pone el sonido.
- Si pasa un rato sin encontrar nada, algo se mueve para dar una pista.

Con los 10 huesos hay fiesta 🎉 y se puede volver a empezar con 🔄.
El progreso y la ropa se guardan en la tablet.

No hay textos que leer, ni anuncios, ni conexiones externas. Todo está hecho con código:
el perrito, los muebles y los objetos son modelos 3D construidos con formas básicas
([Three.js](https://threejs.org), incluido en `vendor/`), las texturas se pintan en un canvas
y los sonidos se generan en el propio navegador.

Si la tablet no puede mostrar 3D, hay una versión clásica en 2D en `clasico/`.

## Estructura

- `index.html`, `css/style.css`: página e interfaz.
- `js/main.js`: casa, cámara, física de los objetos, huesos, toques y pistas.
- `js/mischief.js`: trastadas (romper, morder, papel, huellas) y la vuelta de mamá.
- `js/care.js`: necesidades y cuidados (comer, beber, pipí, baño, dormir, pelota, caricias).
- `js/dog.js`: Bizcocho y todas las prendas del armario.
- `js/models.js`: muebles, objetos para tirar y huesos.
- `js/textures.js`, `js/audio.js`: texturas y sonidos generados.
- `vendor/three.min.js`: Three.js 0.187.0 con `RoundedBoxGeometry` y `RoomEnvironment`
  (se regenera con `tools/build-three.sh`).
- `clasico/`: la primera versión en 2D.

## Publicar con GitHub Pages

1. Settings → Pages.
2. *Source*: **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. En un minuto estará en `https://<usuario>.github.io/<repositorio>/`.

En la tablet, abre la página y usa «Añadir a pantalla de inicio» para que se abra
a pantalla completa como una app. Se juega mejor en horizontal.

## Probar en local

Hay que servir la carpeta (abriendo `index.html` directamente el navegador no carga los módulos):

```sh
python3 -m http.server 8000
```

Y abrir http://localhost:8000.
