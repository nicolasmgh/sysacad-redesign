# Rediseño para el SYSACAD

Extensión para navegadores basados en Chromium que cambia el diseño del SYSACAD de la UTN Facultad Regional Delta ([autogestion.frd.utn.edu.ar](https://autogestion.frd.utn.edu.ar)).

> [!IMPORTANT]
> Sólo se cambia la apariencia. Los formularios, los datos y el funcionamiento siguen dependiendo del sitio original.

## Funciones

- Nuevo diseño para login, menú, materias, estado académico, exámenes, notas, correlatividades, trámites e inscripciones.
- Modo claro, oscuro o según el sistema.
- Temas Verde, Aero, Clásico o Personal, con 12 colores para elegir.
- Interruptor para volver al SYSACAD original en cualquier momento.
- Aviso cuando hay una versión nueva.

## Instalación

Para la correcta instalación de la extensión se debe:

1. Descargar el `.zip` del [último release](https://github.com/nicolasmgh/sysacad-redesign/releases/latest).

    ![Descargar el zip](docs/instalacion/1-descargar.png)

2. Descomprimir.

    ![Descomprimir](docs/instalacion/2-descomprimir.png)

3. Ingresar a `chrome://extensions`, activar el **Modo de desarrollador** y tocar **Cargar extensión sin empaquetar**.

    ![Modo de desarrollador](docs/instalacion/3-modo-desarrollador.png)

4. Elegir la carpeta descomprimida y tocar **Seleccionar carpeta**.

    ![Elegir carpeta](docs/instalacion/4-elegir-carpeta.png)

5. La extensión queda instalada y activa.

    ![Extensión cargada](docs/instalacion/5-extension-cargada.png)

## Actualización

> [!IMPORTANT]
> Extraer la nueva versión en la misma ubicación que la anterior, reemplazando los archivos. El navegador carga la extensión desde dicha carpeta.

1. Al publicarse una versión nueva, el ícono de la extensión muestra un **1**. Abrir el popup y tocar **Descargar**.

    ![Aviso de actualización](docs/actualizacion/1-aviso.png)

2. Descargar el `.zip` y extraerlo en el mismo lugar que la versión anterior, aceptando **Reemplazar los archivos en el destino**.

    ![Reemplazar archivos](docs/actualizacion/2-reemplazar.png)

3. En `chrome://extensions`, tocar el botón de **recargar** de la extensión.

    ![Recargar](docs/actualizacion/3-recargar.png)

## Privacidad

- La extensión no lee, guarda ni envía contraseñas ni datos personales.
- Únicamente funciona en `autogestion.frd.utn.edu.ar`.
- Posee una única conexión externa y es a GitHub, para consultar por nuevas versiones.
- Las preferencias se guardan únicamente en el navegador.

## Limitaciones

- Algunas pantallas poco frecuentes podrían mostrarse con el diseño original.
- Si se cambia el SYSACAD original, alguna/s pantalla/s podrían dejar de verse bien. En ese caso, es recomendable desactivar la extensión y reportarlo.

## Reportar un problema

Para reportar un problema, tocar **Reportar un problema** en el popup de la extensión o abrir un [issue](https://github.com/nicolasmgh/sysacad-redesign/issues/new) indicando:

- Qué pantalla falla y qué se esperaba ver.
- Versión de la extensión (figura en el popup).
- Navegador utilizado.
- De ser posible, una captura.

Antes de reportar, comprobar si el problema también ocurre con el rediseño desactivado: en ese caso, la falla es del SYSACAD original.

> [!WARNING]
> No incluir datos personales (nombre, legajo, notas) en el texto ni en las capturas.

## Desarrollo

Estructura:

```
manifest.json      Configuración de la extensión
background.js      Service worker: activa/desactiva el rediseño y busca actualizaciones
content.js         Detecta la pantalla y aplica el diseño
screens/           Lógica de cada pantalla
styles/            Estilos CSS
popup.*            Popup de la extensión
tema.js            Paleta de colores y temas
config.js          Repositorio y sitio
```

Para probar cambios, cargar la carpeta del repositorio con **Cargar extensión sin empaquetar** y recargar la extensión después de cada cambio.

Para publicar una versión: subir `version` en `manifest.json`, pushear y crear un release con el tag `vX.Y.Z` correspondiente.

## Licencia

Código bajo licencia [MIT](LICENSE).

Proyecto independiente, no oficial. El nombre, logos e imágenes de la UTN pertenecen a la Universidad Tecnológica Nacional. Las tipografías Red Hat Display, Comic Neue y Nunito se distribuyen bajo licencia SIL Open Font License.
