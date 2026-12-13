# 🐶 Bizcocho busca sus huesos

Minijuego web en 3D para tablet pensado para peques. Bizcocho es un perrito color crema
con una oreja marrón y una mancha en el ojo que ha perdido **10 huesos** por la casa.

## Cómo se juega

- **Toca las cosas** de la habitación para que Bizcocho vaya a tirarlas al suelo. ¡Debajo de algunas hay un hueso!
- **Toca el hueso** que brilla para guardarlo. La huella de arriba lleva la cuenta.
- **Toca a Bizcocho** para que ladre y dé saltitos. Toca el suelo y va hacia allí, rodeando los muebles.
- **Botón verde de salto**: corriendo salta hacia delante, y si se pulsa otra vez en el aire da un doble salto con giro.
- **Subirse a los muebles**: toca el sofá, la cama, la mesa, la encimera o el tejado de la caseta, o salta justo al lado.
  Por arriba anda y tira lo que se encuentra. Toca el suelo y baja.
- La cámara le sigue de cerca. **Arrastra el dedo** para mirar alrededor.
- **Kiko, el loro**, pide trastadas en voz alta y da una **insignia** por cada una. Hay 28: destrozar un cojín, explotar el globo,
  hacerse pipí en la alfombra, que mamá pille a Bizcocho con todo hecho un desastre... Vuela a su percha de la habitación donde esté Bizcocho.
  - De vez en cuando anima a portarse mal en general, sin pedir nada concreto.
  - Al tocar a Kiko o su bocadillo, repite lo que quiere y enseña dónde es.
  - Cualquier trastada de la lista vale, aunque no sea la que pide en ese momento.
  - 🏅 abre el álbum. Las insignias que faltan salen en gris: al tocar una, Kiko la pide.
  - Cada insignia enciende una almohadilla de la huella y con cuatro hay fiesta. Con las 28 se puede volver a empezar.
- **De una habitación a otra**: deja el dedo puesto en el suelo y Bizcocho corre hacia él, cruzando las habitaciones. También vale
  tocar el suelo de la habitación de al lado, o los botones de abajo: 🛋️ salón, 🍳 cocina, 🛏️ dormitorio, 🛁 baño, 🧸 sala de juegos, 👚 armario y 🌳 jardín.
- **Jardín**: se sale por la puerta de cristal del salón, y antes hay que romperla. Toca la bola azul para que Bizcocho la coja y
  después la puerta para que la lance: al segundo golpe se rompe. En el jardín hay gnomos, flores y montones de tierra para cavar.
  La bola también se puede lanzar a cualquier otra cosa.
- **Cosas que funcionan** al tocarlas:
  - Dormitorio: un **piano** de colores que toca saltando por las teclas.
  - Cocina: la **nevera** se abre y Bizcocho se come lo que cae; la **lavadora** llena todo de pompas, que explota al pasar.
  - Baño: el **lavabo** se desborda y deja un charco para chapotear (otro toque cierra el grifo); del **váter** bebe.
  - Sala de juegos: la **piscina de bolas**, donde se tira de cabeza, bucea y hace volar las bolas.
  - Jardín: **cama elástica**, **aspersor**, **caseta** donde esconderse y **pájaros** que salen volando si se acerca.
- **Aspiradora robot**: limpia sola por la casa y se traga la pelusa, las migas, las huellas de barro y los charcos.
  Al tocarla, Bizcocho se sube y da una vuelta montado. Toca el suelo y se baja.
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
  (los jarrones se hacen añicos, los cojines y peluches llenan el suelo de pelusa que vuela al pasar, el papel higiénico lo desenrolla
  por todo el baño, la maceta acaba en un montón de tierra y la comida se la come). También puede
  morder el sofá y la cama (un toque lo sube, el siguiente muerde), y si está sucio deja huellas de barro.
- 🚗 **Mamá vuelve**: el cochecito de abajo avanza hacia casa y pita cuando está cerca (tocarlo la
  hace venir ya); si no, tarda 5 minutos. Al llegar, mamá entra, mira el desastre y reacciona. La tarjeta da estrellas 💥
  según el destrozo (o 😇 si todo está recogido); con 🔄 mamá lo recoge todo y se vuelve a ir.
- 👚 **Armario**: sombreros, gafas, collares y ropa para vestir a Bizcocho. 🎲 elige un conjunto sorpresa.
- 🧹 vuelve a colocar todo en su sitio. 🔊 quita o pone el sonido.
- Si pasa un rato sin encontrar nada, algo se mueve para dar una pista.

Con los 10 huesos hay fiesta 🎉 y se puede volver a empezar con 🔄.
El progreso y la ropa se guardan en la tablet. Para empezar de cero, toca **🔄 Partida nueva** en la pantalla de inicio y luego **Sí, borrar**.

No hace falta saber leer. No hay anuncios, ni conexiones externas (la voz es la del propio dispositivo). Todo está hecho con código:
el perrito, los muebles y los objetos son modelos 3D construidos con formas básicas
([Three.js](https://threejs.org), incluido en `vendor/`), las texturas se pintan en un canvas
y los sonidos se generan en el propio navegador.

Si la tablet no puede mostrar 3D, hay una versión clásica en 2D en `clasico/`.

## Estructura

- `index.html`, `css/style.css`: página e interfaz.
- `js/main.js`: casa, cámara, física de los objetos, huesos, toques y pistas.
- `js/house.js`: medidas de la casa.
- `js/surfaces.js`: tarimas, baldosas, papel pintado, telas y madera con relieve, y sombras de contacto.
- `js/decor.js`: muebles y adornos de cada habitación, y la luz de las ventanas.
- `js/ballpit.js`: la piscina de bolas.
- `js/robot.js`: la aspiradora robot.
- `js/mischief.js`: trastadas (romper, morder, papel, huellas) y la vuelta de mamá.
- `js/parrot.js`: Kiko, el loro, y sus perchas.
- `js/badges.js`: lo que pide Kiko, las insignias y el álbum.
- `js/garden.js`: el jardín, la puerta de cristal y la bola.
- `js/toys.js`: piano, nevera, lavadora, lavabo, cama elástica y demás cosas que funcionan.
- `js/climb.js`: subirse a los muebles y bajar.
- `js/tasks.js`: los pasos de lo que Bizcocho está haciendo, y cómo se cortan.
- `js/nav.js`: por dónde puede andar Bizcocho.
- `js/fluff.js`: la pelusa del suelo.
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
