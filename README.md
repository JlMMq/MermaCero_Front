# MermaCero (frontend)

Aplicación web de MermaCero, un sistema para que los restaurantes controlen su inventario, sus ventas y sus mermas. Permite registrar insumos y compras por lotes, armar la carta con recetas y su margen, vender desde caja descontando el stock del lote que vence primero (FEFO), anular ventas, registrar mermas y consultar su costo en un reporte con gráfico.

Este repositorio contiene solo el frontend. Se conecta a la API REST del backend (Spring Boot).

## Tecnologías

- Angular 20 (componentes standalone, signals y formularios reactivos)
- Angular Material 20
- Chart.js 4 con ng2-charts 8 (gráfico del reporte de mermas)
- Karma y Jasmine (pruebas)

## Requisitos

- [Node.js](https://nodejs.org/) 20.19 o superior, o 22.12 o superior (se desarrolló con Node 22)
- npm (incluido con Node.js)
- [Angular CLI](https://angular.dev/tools/cli) 20:

  ```bash
  npm install -g @angular/cli@20
  ```

- Google Chrome o Chromium, para ejecutar las pruebas
- El backend de MermaCero en ejecución (ver más abajo)

## Instalación

```bash
git clone https://github.com/JlMMq/MermaCero_Front.git
cd MermaCero_Front
npm install
```

## Ejecución

```bash
ng serve
```

Abre `http://localhost:4200/`. La aplicación se recarga sola al modificar el código.

Para generar la versión de producción:

```bash
ng build
```

Los archivos quedan en `dist/`.

## URL del backend

El frontend consume la API en `http://localhost:8080/api`. Esa URL se define en `src/environments/environment.ts` (`apiUrl`); cámbiala ahí si el backend corre en otra dirección. El backend debe estar levantado antes de iniciar sesión.

## Pruebas y cobertura

```bash
ng test --watch=false --browsers=ChromeHeadless
```

Para generar el reporte de cobertura:

```bash
ng test --code-coverage --watch=false --browsers=ChromeHeadless
```

El reporte HTML queda en `coverage/`.

Estado actual: **421 pruebas** en verde.

| Métrica | Cobertura |
|---|---|
| Statements | 99,89 % |
| Branches | 96,42 % |
| Functions | 100 % |
| Lines | 99,88 % |

## Pantallas por rol

Al iniciar sesión, cada usuario ve solo las opciones de su rol y entra a su pantalla inicial.

| Pantalla | Ruta | Administrador | Cajero | Cocinero |
|---|---|:---:|:---:|:---:|
| Inicio (alertas de stock, lotes por vencer y merma del mes) | `/inicio` | Sí | | |
| Insumos | `/insumos` | Sí | | |
| Compras y proveedores | `/compras` | Sí | | |
| Carta y recetas | `/carta` | Sí | | |
| Caja (nueva venta) | `/caja` | Sí | Sí | |
| Historial y anulación de ventas | `/ventas` | Sí | Sí | |
| Mermas | `/mermas` | Sí | | Sí |
| Reporte de mermas | `/reportes/mermas` | Sí | | |
| Usuarios | `/usuarios` | Sí | | |

Pantalla inicial al ingresar: administrador en `/inicio`, cajero en `/caja` y cocinero en `/mermas`. El acceso a cada ruta está protegido en el frontend y también lo valida el backend.

## Licencia

Distribuido bajo la licencia Apache 2.0. Consulta el archivo [LICENSE](LICENSE).
