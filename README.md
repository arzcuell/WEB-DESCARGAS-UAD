# Centro de Noticias y Descargas - SENIAT

Portal web para las Unidades Administradoras Desconcentradas (UAD) del SENIAT.

## Descripción

Plataforma centralizada de recursos digitales para la administración eficiente del Servicio Nacional Integrado de Administración Aduanera y Tributaria de Venezuela.

## Características

- **Cartelera Informativa**: Carrusel de noticias y actualizaciones
- **Clasificador Presupuestario**: Búsqueda de códigos presupuestarios de recursos y egresos
- **Validador de Cuentas Bancarias**: Verificación de cuentas bancarias venezolanas (algoritmo MOD 11)
- **Repositorio de Descargas**: Manuales, instructivos, macros y aplicativos oficiales

## Estructura del Proyecto

```
WEB DESCARGAS UAD/
├── public/
│   ├── index.html          # Página principal
│   ├── css/
│   │   └── style.css       # Estilos
│   ├── js/
│   │   └── script.js       # Funcionalidad JavaScript
│   └── assets/
│       ├── data/
│       │   ├── clasificador.json  # Códigos presupuestarios
│       │   ├── bancos.json        # Datos de bancos venezolanos
│       │   └── logos/             # Logotipos de bancos
│       ├── downloads/             # Archivos para descarga
│       ├── images/                # Imágenes y recursos gráficos
│       ├── video/                 # Videos tutoriales
│       └── icons/                # Favicon e iconos
├── firebase.json           # Configuración Firebase Hosting
└── .firebaserc           # Configuración Firebase
```

## Tecnologías

- HTML5
- CSS3 (Flexbox, Grid, Variables CSS)
- JavaScript (Vanilla)
- Font Awesome 6.5.1
- Google Fonts (Inter)
- Firebase Hosting

## Instalación

1. Clonar el repositorio
2. Abrir `public/index.html` en un navegador
3. O desplegar en Firebase Hosting:

```bash
firebase deploy
```

## Configuración

### Códigos Presupuestarios

Los códigos del clasificador están en `public/assets/data/clasificador.json` con el formato:

```json
{
  "codigo": "4.01.01.01",
  "descripcion": "Tributos directos",
  "tipo": "recursos"
}
```

### Bancos Venezolanos

Los datos de bancos están en `public/assets/data/bancos.json`:

```json
{
  "codigo": "0102",
  "nombre": "Banco de Venezuela",
  "sigla": "BDV"
}
```

Los logotipos deben estar en `public/assets/data/logos/` con el nombre `{codigo}.{ext}`.

## Despliegue

El proyecto está configurado para Firebase Hosting. Para desplegar:

1. Instalar Firebase CLI: `npm install -g firebase-tools`
2. Iniciar sesión: `firebase login`
3. Desplegar: `firebase deploy`

## Licencia

© 2026 SENIAT - Gerencia General de Administración
RIF: G-20000303-0

## Autor

Frenedy Arzuro Cuello
