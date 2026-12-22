# Panel de casa

Una app web para usar un móvil viejo como panel de casa en la pared, en horizontal.
Se instala en la pantalla de inicio, funciona sin internet y no necesita cuenta.

- **Casa en 3D:** toca una zona para marcarla como limpia o sucia. Cada una pide limpieza según los días que elijas.
- **Entreno de hoy:** el plan de la semana, con series, repeticiones y notas.
- **Tareas, averías y notas** por zona.
- **Comida:** menú de la semana, ideas de cenas con lo que tengas y lista de la compra.
- **Gato:** desayuno, cena, agua, arenero y fechas del veterinario.
- **Avisos:** temporizadores y qué basura se saca cada día.
- **Decir:** escribe o dicta «he limpiado la cocina y falta leche» y lo apunta.
- **Reposo:** reloj grande con lo importante del día.

## Instalarla en el iPhone

1. Abre la dirección de la app en Safari.
2. Toca **Compartir** y luego **Añadir a pantalla de inicio**.
3. Ábrela desde el icono y gira el móvil.

## Poner tu casa

La app empieza con una casa de ejemplo. Puedes dibujar la tuya en **Mi casa**, moviendo las zonas y cambiando su tamaño,
o cargar un archivo que ya la traiga con **Mi casa → Traer copia**. Ese archivo no va en este repositorio.

## Datos y privacidad

Lo que apuntas se guarda solo en el aparato donde usas la app. No hay servidor ni cuentas.
En **Mi casa → Guardar copia** puedes sacar un archivo con todo, y con **Traer copia** lo recuperas.

La app solo se conecta a [Open-Meteo](https://open-meteo.com/) para el tiempo (recibe la ciudad que escribas)
y, la primera vez, a cdnjs y Google Fonts para la biblioteca 3D y la letra.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html`, `css/panel.css` | La pantalla y su aspecto |
| `js/panel.js` | La lógica del panel. La casa de ejemplo está en la función `demo()` |
| `js/motor3d.js`, `js/muebles.js` | La maqueta 3D, con [Three.js](https://threejs.org/) |
| `js/entrenos.js` | El plan de entrenos |
| `js/ayudante.js` | Entiende las frases de «Decir» y guarda las recetas |
| `js/tiempo.js` | Consulta el tiempo |
| `sw.js` | Permite abrirla sin internet |

No hay que compilar nada. Para probarla en el ordenador:

```
python -m http.server 8741
```

y abre `http://localhost:8741`.
