# Panel GastroHelp

Panel multi-restaurante de GastroHelp desarrollado con Next.js, TypeScript, Tailwind y Supabase.

- Producción: https://panel.gastrohelp.es
- Repositorio: `Joosee003/panel-restaurantes`
- Rama de producción: `main`
- Hosting: Vercel

## Función del proyecto

El panel centraliza, según los módulos activos de cada restaurante:

- reservas;
- clientes e historial;
- reseñas y seguimiento;
- fidelización y cupones;
- carta QR y pedidos;
- sala y cocina;
- rentabilidad;
- administración multi-restaurante.

## Desarrollo local

```bash
npm install
npm run dev
```

Abrir:

- `http://localhost:3000` para el panel.

## Comprobaciones

```bash
npm run lint
npm run build
```

El build necesita las variables de entorno requeridas por Supabase. Las credenciales nunca deben guardarse en el repositorio.

## Despliegue

El proyecto se despliega automáticamente en Vercel desde `main`.

Proyecto confirmado:

- Nombre: `panel-restaurantes`
- ID: `prj_Rqlfs38eGVHBGlfqFWT9xUrVAGvA`
- Dominio principal: `panel.gastrohelp.es`

Antes de fusionar cambios:

1. Trabajar en una rama separada.
2. Ejecutar lint.
3. Revisar el despliegue de previsualización de Vercel.
4. Probar `/login`.
5. Confirmar que no se han añadido secretos ni datos personales.

Después de fusionar:

1. Esperar a que el despliegue quede `READY`.
2. Verificar el commit servido por Vercel.
3. Abrir el dominio principal.
4. Revisar los errores de ejecución.
5. Registrar cualquier incidencia y el despliegue al que se volvería en caso de rollback.

## Seguridad

- Los archivos `.env*` están excluidos del repositorio.
- Las claves públicas y privadas deben distinguirse correctamente.
- Las políticas RLS de Supabase son parte de la seguridad, no un detalle opcional.
- La demo pública se retiró el 02/12/2026; no volver a publicarla.
- El repositorio es público: no deben aparecer secretos, identificadores sensibles de clientes ni datos reales.

## Documentación

- `docs/PRODUCTION_AUDIT.md`: estado confirmado de GitHub, Vercel y dominio.
- `docs/CIERRE-OPERATIVO-2026-08-11.md`: pruebas finales, seguridad, WhatsApp y recuperación.
