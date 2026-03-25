# RemNote MCP Bridge Plugin

Plugin de RemNote que conecta con el servidor MCP para permitir control desde Claude Code.

## 🎯 Funcionalidades

- ✅ Crear documentos y folders
- ✅ Crear tablas simples y avanzadas
- ✅ Buscar notas
- ✅ Leer y actualizar notas
- ✅ Añadir a daily document
- ✅ Insertar fechas
- ✅ Estado de conexión

## 📦 Instalación

### 1. Preparar el proyecto

```bash
cd remnote-mcp-plugin
npm install
```

### 2. Compilar el plugin

```bash
npm run build
```

### 3. Instalar en RemNote

1. Abre RemNote
2. Ve a Settings → Plugins
3. Click en "Add Local Plugin"
4. Selecciona la carpeta `remnote-mcp-plugin`
5. Activa el plugin

## 🔧 Configuración

El plugin tiene dos configuraciones:

- **MCP Server URL**: URL del servidor MCP (default: `ws://localhost:3002`)
- **Auto-connect**: Conectar automáticamente al iniciar (default: `true`)

## 🚀 Uso

### Conexión automática

Si tienes `auto-connect` activado, el plugin se conectará automáticamente al servidor cuando RemNote inicie.

### Comandos manuales

Usa el Command Palette (`Ctrl/Cmd + P`) y busca:

- **Connect to MCP Server**: Conectar manualmente
- **Disconnect from MCP Server**: Desconectar
- **MCP Connection Status**: Ver estado de conexión

### Estado de conexión

Cuando está conectado correctamente:
- Verás en la consola: `[MCP Bridge] Connected to MCP server`
- Los comandos desde Claude Code funcionarán

## 🔍 Troubleshooting

### El plugin no conecta

1. Verifica que el servidor MCP esté corriendo:
   ```bash
   node dist/index.js
   ```

2. Revisa la URL en la configuración del plugin

3. Abre la consola del navegador (F12) y busca errores

### Errores en las acciones

Todas las acciones se registran en la consola. Busca mensajes con `[MCP Bridge]` para debug.

## 📝 Desarrollo

### Modo desarrollo

```bash
npm run dev
```

Esto compilará el plugin en modo desarrollo con hot reload.

### Estructura del código

```
src/
├── index.tsx              # Punto de entrada
├── websocket.ts           # Cliente WebSocket
├── types.ts               # Tipos TypeScript
└── actions/
    ├── createNote.ts      # Crear notas/documentos/folders
    ├── createTable.ts     # Crear tablas
    └── index.ts           # Otras acciones
```

## 🛠️ Próximos pasos

Una vez que el plugin esté instalado y funcionando:

1. Inicia el servidor MCP: `node dist/index.js`
2. Abre RemNote - el plugin debería conectarse automáticamente
3. Abre Claude Code
4. Prueba crear un documento: "Crea un documento llamado 'Test' en RemNote"

## 📚 Documentación

- [RemNote Plugin API](https://plugins.remnote.com/api)
- [Documentación del servidor MCP](../server/README.md)

## ❓ Ayuda

Si tienes problemas:
1. Revisa la consola del navegador
2. Verifica que el servidor MCP esté corriendo
3. Prueba desconectar y reconectar manualmente
