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
- **Apuntar:** escribe o dicta «he limpiado la cocina y falta leche» y lo guarda en su sitio.
- **Reposo:** reloj grande con lo importante del día.

## Instalarla en el iPhone

1. Abre la dirección de la app en Safari.
2. Toca **Compartir** y luego **Añadir a pantalla de inicio**.
3. Ábrela desde el icono y gira el móvil.

## Poner tu casa

La app empieza con una casa de ejemplo. Puedes dibujar la tuya en **Ajustes → Cambiar el plano**, moviendo las zonas y cambiando su tamaño,
o cargar un archivo que ya la traiga con **Ajustes → Traer copia**. Ese archivo no va en este repositorio.

## Datos y privacidad

Lo que apuntas se guarda solo en el aparato donde usas la app. No hay servidor ni cuentas.
En **Ajustes → Guardar copia** puedes sacar un archivo con todo, y con **Traer copia** lo recuperas.

La app solo se conecta a [Open-Meteo](https://open-meteo.com/) para el tiempo (recibe la ciudad que escribas)
y, la primera vez, a cdnjs para la biblioteca 3D.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html`, `app/panel.css` | La pantalla y su aspecto |
| `app/panel.js` | La lógica del panel. La casa de ejemplo está en la función `demo()` |
| `app/motor3d.js`, `app/muebles.js` | La maqueta 3D, con [Three.js](https://threejs.org/) |
| `app/entrenos.js` | El plan de entrenos |
| `app/ayudante.js` | Entiende las frases de «Apuntar» y guarda las recetas |
| `app/tiempo.js` | Consulta el tiempo |
| `sw.js` | Permite abrirla sin internet |

No hay que compilar nada. Para probarla en el ordenador:

```
python -m http.server 8741
```

y abre `http://localhost:8741`.

Al publicar un cambio, sube el número de `CAJA` en `sw.js` para que los aparatos descarguen la versión nueva.
En `localhost` no se guarda nada sin internet, salvo que abras `http://localhost:8741/?sw`.
