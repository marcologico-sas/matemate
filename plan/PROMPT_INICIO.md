# Cómo iniciar la sesión de implementación

1. Abre una sesión nueva de Claude Code **en la carpeta del proyecto** (`matemate claude`).
2. Elige el modelo **Claude Haiku 5.5** (`claude-haiku-5-5`) en el selector de modelo.
3. Pega este mensaje tal cual:

---

```
Vas a construir MateMate siguiendo el plan que ya está en este repositorio.

1. Lee CLAUDE.md, PLAN.md, plan/AVANCE.md y plan/06-fases-de-implementacion.md.
2. Implementa las fases F0 a F7 en orden, empezando por la primera que no esté marcada en plan/AVANCE.md.
   En cada fase lee solo los documentos que la fase indica.
3. Lo que está en plan/referencia/ ya está probado: cópialo tal cual (fase F0) y no lo reescribas.
4. Al cerrar cada fase: node pruebas/correr.js en verde, revisión en la vista previa del navegador
   (375 px y 1280 px, consola sin errores), commit, y actualizar plan/AVANCE.md. Luego sigue con la
   siguiente fase sin esperarme.
5. Solo detente a preguntarme para: crear el repositorio en GitHub, hacer push, activar GitHub Pages,
   o una decisión que el plan no resuelva.
6. Si el contexto se te va a acabar, cierra la fase en curso, haz commit y deja escrito en
   plan/AVANCE.md exactamente qué falta.

Al terminar, dame: lista de fases completadas, resultado de las pruebas, capturas a 375 px del
inicio, de una suma con llevada a medio resolver y de un problema de vueltas, y lo que quedó pendiente.
```

---

## Si la sesión se corta a mitad de camino

Abre otra sesión (también con Haiku 5.5) y pega:

```
Continúa la implementación de MateMate. Lee CLAUDE.md y plan/AVANCE.md, y sigue desde la primera
fase sin marcar de plan/06-fases-de-implementacion.md, con el mismo protocolo de cierre por fase.
```

## Qué revisar tú al final

- Abre `index.html` con doble clic (o la URL de GitHub Pages) en el celular del niño.
- Haz tú mismo un nivel de "Sumar llevando" equivocándote a propósito: las explicaciones deben ser claras y amables.
- Revisa la pantalla **📈 Progreso** después de unas sesiones del niño: te dice qué reforzar en papel.
