# Panel de casa

Una app web para usar un móvil viejo como panel de casa en la pared, en horizontal.
Se instala en la pantalla de inicio, funciona sin internet y no necesita cuenta.

La pantalla sigue la lógica de Apple Home y Google Home: un menú con seis secciones y fichas iguales con su icono, su nombre y su estado.
**Ficha blanca:** pide algo. **Ficha apagada:** está hecho o no hay nada.

- **Inicio:** la casa en 3D con lo que hay que limpiar, el tiempo, el entreno, las tareas, el gato, la cena, la compra, la basura y los temporizadores.
- **Zonas:** toca el círculo de una zona para marcarla como limpia o sucia, o ábrela para ver su maqueta. Cada una pide limpieza según los días que elijas.
- **Tareas:** lo de hoy, lo que hay por arreglar, las notas y lo próximo.
- **Entreno:** la semana, con series, repeticiones y notas de cada día.
- **Comida:** la compra, el menú de la semana e ideas de cenas con lo que tengas.
- **Ajustes:** la ciudad, el aspecto, el plano de la casa y las copias.
- **Oussi:** un asistente de voz. Le preguntas cualquier cosa o le pides que apunte algo, y contesta en voz alta. Es opcional.
- **Apuntar:** escribe o dicta «he limpiado la cocina y falta leche» y lo guarda en su sitio.
- **Reposo:** reloj grande con lo importante del día.

## Instalarla en el iPhone

1. Abre la dirección de la app en Safari.
2. Toca **Compartir** y luego **Añadir a pantalla de inicio**.
3. Ábrela desde el icono y gira el móvil.

## Poner tu casa

La app empieza con una casa de ejemplo. Puedes dibujar la tuya en **Ajustes → Cambiar el plano**, moviendo las zonas y cambiando su tamaño,
o cargar un archivo que ya la traiga con **Ajustes → Traer copia**. Ese archivo no va en este repositorio.

## Oussi, el asistente de voz

Oussi necesita una clave de [Groq](https://console.groq.com/keys), que tiene un plan gratis con límites de uso. Se pone en **Ajustes → Oussi**.

Para respuestas más listas, pon también una clave de [Google AI Studio](https://aistudio.google.com/apikey), con plan gratis, en **Ajustes → Oussi → Inteligencia**. Contesta Gemini y, si falla o gasta lo gratis, el panel pasa solo a la siguiente IA; Groq queda de reserva.

1. Toca el micrófono y habla. Al callarte, la pregunta se envía sola.
2. Para llamarlo por su nombre, activa **Contestar al oír «Oussi»** y enséñale la palabra: la dices cuatro veces, y luego una frase distinta.
   Funciona con la app abierta y en pantalla, también en reposo.
   En **Probar si me oye** ves si te reconoce desde donde lo vas a llamar; si falla, dile que sí era la palabra y la aprende.
   Si en Inicio pone «No te oigo», toca ahí.

El iPhone puede volver a pedir el permiso del micrófono cada vez que se abre la app. Si no lo pide, se cambia en los ajustes del iPhone, en **Apps → Safari → Micrófono**.

El nombre se reconoce dentro del aparato, comparando lo que oye con tus muestras (`app/oido.js`), sin enviar nada.
La transcripción la hace Whisper en Groq. La respuesta, Gemini si hay clave de Google y, si no, `gpt-oss-120b` en Groq. Lo que ha podido cambiar hace poco se busca en internet o en la Wikipedia. La voz que lee la respuesta es la del propio aparato.
Lo que Oussi apunta pasa por las mismas comprobaciones que «Apuntar» y se puede deshacer. No puede borrar nada.

## Datos y privacidad

Lo que apuntas se guarda solo en el aparato donde usas la app. No hay servidor ni cuentas.
En **Ajustes → Guardar copia** puedes sacar un archivo con todo, y con **Traer copia** lo recuperas.

La app solo se conecta a [Open-Meteo](https://open-meteo.com/) para el tiempo (recibe la ciudad que escribas)
y, la primera vez, a cdnjs para la biblioteca 3D.

Si pones una clave de Groq y hablas con Oussi, a Groq se envían la grabación de tu pregunta, el texto y los últimos mensajes de la conversación,
más los datos de la casa que hacen falta para contestar: zonas, tareas, averías, compra, menú, entrenos, gato, basura, temporizadores y tiempo.
Con **Que sepa de mi casa** apagado, esos datos no se envían. El plano no se envía nunca.
Si pones también una clave de Google, las preguntas y esos datos van a Google en lugar de a Groq, y la grabación solo si Groq no puede oírla. En las búsquedas, la Wikipedia recibe unas palabras clave.
Las claves, la imagen del reposo y las muestras de tu voz se quedan en el aparato y no van en las copias.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html`, `app/panel.css` | La pantalla y su aspecto |
| `app/panel.js` | La lógica del panel. La casa de ejemplo está en la función `demo()` |
| `app/motor3d.js`, `app/muebles.js` | La maqueta 3D, con [Three.js](https://threejs.org/) |
| `app/entrenos.js` | El plan de entrenos |
| `app/ayudante.js` | Entiende las frases de «Apuntar» y guarda las recetas |
| `app/tiempo.js` | Consulta el tiempo |
| `app/oussi.js` | El asistente de voz: micrófono, conversación y voz |
| `app/cerebro.js` | A qué IA se pregunta y qué hacer si falla |
| `app/oido.js`, `app/micro.js` | Reconocen cuándo hablas y la palabra «Oussi», sin internet |
| `sw.js` | Permite abrirla sin internet |

No hay que compilar nada. Para probarla en el ordenador:

```
python -m http.server 8741
```

y abre `http://localhost:8741`.

Al publicar un cambio, sube el número de `CAJA` en `sw.js` para que los aparatos descarguen la versión nueva.
En `localhost` no se guarda nada sin internet, salvo que abras `http://localhost:8741/?sw`.
