# ADC · Camino a Diamante

Manual de consulta rápida para jugar ADC en League of Legends, pensado para usar en segunda pantalla durante la clasificatoria.

**Web:** https://juanexpensive.github.io/adc-camino-a-diamante/

## Uso

Abre `index.html` o publica la carpeta en GitHub Pages. No hay build ni dependencias.

- Cabecera fija con campeón y estado de la partida.
- Teclas `1`-`7` para cambiar de sección. `◐` cambia el tema.
- El estado se guarda en `localStorage`.

## Estructura

```
index.html      vistas
css/styles.css  tema blanco y negro
js/app.js       router, estado y render
data/data.js    contenido y datos del parche
archive/        versiones anteriores
docs/CONTEXTO.md  historial, decisiones y razones
```

Contexto completo y pendientes en [docs/CONTEXTO.md](docs/CONTEXTO.md).
