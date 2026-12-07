# Portafolio — Francisco Rodríguez Quiñónez

Sitio estático (HTML, CSS y JS sin dependencias) publicado con GitHub Pages.

- Contenido de los casos: `_build/content.py` (categorías, proyectos, servicios, herramientas).
- Generador: `python _build/site.py` → escribe `index.html`, `proyectos/*.html`, `sitemap.xml`, `robots.txt` y `_build/PENDIENTES.md`.
- Correo de contacto: crea `_build/contacto.txt` con la dirección (o la variable `PORTFOLIO_EMAIL`). Sin ella, el enlace de correo se omite.
- Datos por completar: abre cualquier página con `?revision` para ver los avisos de información pendiente.
- Diseño: `css/style.css`. Lógica: `js/main.js`.
