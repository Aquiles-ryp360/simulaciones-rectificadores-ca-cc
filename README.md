# Simulaciones de Rectificadores CA/CC

Proyecto web estático con simulaciones animadas de rectificadores no controlados:

- Rectificador de media onda con carga R
- Rectificador de media onda con carga RL
- Rectificador de media onda con carga RLE
- Rectificador de onda completa con carga R
- Rectificador de onda completa con carga RL, L = 100 mH

Incluye circuito animado con flujo de corriente, lecturas instantáneas y osciloscopio sincronizado.

## Información general

- Simulaciones: Aquiles Taylor Ramos
- Curso: Electrónica de Potencia
- Responsable de asignatura: CHURA ACERO JULIO FREDY
- Sección: GRUPO B

## Ver localmente

```bash
python3 -m http.server 4173
```

Abrir:

```text
http://127.0.0.1:4173/
```

## Desplegar en Vercel

Este proyecto no necesita build. En Vercel usa:

- Framework Preset: `Other`
- Build Command: vacío
- Output Directory: `.`

## Archivos principales

- `index.html`: estructura de la página
- `styles.css`: diseño visual
- `script.js`: simulaciones, circuitos, osciloscopios y animación
- `capturas-simulaciones/`: capturas de cada circuito
