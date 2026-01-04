# Configuración de Row Level Security (RLS)

## 🚀 Pasos para Habilitar RLS

### Opción A: Habilitar RLS desde la Interfaz (Recomendado)

1. Ve a tu Dashboard de Supabase
2. Abre **Table Editor**
3. Para cada tabla (users, appointments, whatsapp_configs):
   - Haz clic en la tabla
   - Busca el botón **"RLS disabled"** (botón rojo)
   - Haz clic en él para habilitar RLS
   - Debería cambiar a **"RLS enabled"** (verde)

### 2. Crear las Políticas (Script SQL)

Después de habilitar RLS desde la interfaz:

1. Ve a **SQL Editor** en Supabase
2. Haz clic en **"New Query"**
3. Copia y pega el contenido de `prisma/rls-policies-only.sql`
4. Haz clic en **"Run"** o presiona `Ctrl+Enter`

### Opción B: Todo desde SQL (Alternativa)

Si prefieres hacerlo todo desde SQL:

1. Ve a **SQL Editor** en Supabase
2. Haz clic en **"New Query"**
3. Copia y pega el contenido de `prisma/rls-policies-custom-auth.sql`
4. Haz clic en **"Run"** o presiona `Ctrl+Enter`

### 2. Verificar que RLS está Habilitado

Después de ejecutar el script:

1. Ve a **Table Editor** en Supabase
2. Selecciona cualquier tabla (users, appointments, whatsapp_configs)
3. Deberías ver que ahora dice **"RLS enabled"** en lugar de "RLS disabled"

### 3. Probar las Políticas

Las políticas están configuradas para que:
- ✅ Cada usuario solo puede ver/editar sus propios datos
- ✅ Los usuarios no pueden acceder a datos de otros usuarios
- ✅ Las inserciones están protegidas (solo puedes crear datos para ti mismo)

## 📋 Políticas Implementadas

### Tabla `users`
- Ver: Solo tu propio perfil
- Actualizar: Solo tu propio perfil
- Insertar: Permitido (para registro)

### Tabla `appointments`
- Ver: Solo tus propias citas
- Crear: Solo citas para ti mismo
- Actualizar: Solo tus propias citas
- Eliminar: Solo tus propias citas

### Tabla `whatsapp_configs`
- Ver: Solo tu propia configuración
- Crear: Solo configuración para ti mismo
- Actualizar: Solo tu propia configuración
- Eliminar: Solo tu propia configuración

## 🔧 Cómo Funciona

El script crea una función `get_user_id()` que obtiene el ID del usuario desde el contexto de la sesión. Las políticas RLS usan esta función para verificar que el usuario solo acceda a sus propios datos.

## ⚠️ Nota Importante

Con autenticación custom, el contexto del usuario se establece automáticamente en las queries de Prisma cuando hay un `userId` en los datos. Si necesitas hacer queries directas, puedes usar:

```typescript
import { setUserContext } from '@/lib/prisma'

// Establecer contexto antes de hacer queries
await setUserContext(userId)
```

## 🧪 Probar RLS

1. Crea dos usuarios diferentes
2. Cada usuario debería solo ver sus propias citas
3. Intenta acceder a datos de otro usuario (no debería funcionar)

## 🆘 Solución de Problemas

### Error: "permission denied for table"
- Verifica que ejecutaste el script SQL completo
- Asegúrate de que RLS está habilitado en todas las tablas

### No puedo ver mis propios datos
- Verifica que el `userId` se está pasando correctamente en las queries
- Revisa que el contexto del usuario se establece antes de las queries

### Las políticas no funcionan
- Verifica que ejecutaste `rls-policies-custom-auth.sql` (no el otro)
- Asegúrate de que la función `get_user_id()` existe en la base de datos

