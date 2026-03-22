Vas por buen camino, pero lo que estás pidiendo ya no es solo un “almacén”… es **control de consumo + proyección de alimento**. Si lo planteas mal ahora, después no te van a cuadrar los números.

Te lo ordeno bien y luego te dejo **prompts listos para Gemini CLI** 👇

---

# 🧠 IDEA CLARA DEL MÓDULO “ALMACÉN”

Esto debe hacer realmente:

### 🎯 Objetivo

* Saber **cuánto alimento tienes**
* Saber **cuántos animales hay**
* Calcular **para cuántos días alcanza**
* Distribuir alimento por tipo de animal

---

# 🔥 LÓGICA CLAVE (esto es lo importante)

Necesitas este cálculo base:

```
consumo_diario_total = Σ (cantidad_animales × consumo_por_animal)

dias_que_alcanza = stock_total / consumo_diario_total
```

💥 Sin esto, el módulo no sirve.

---

# 🧩 LO QUE TE FALTA (MUY IMPORTANTE)

Debes tener (o crear):

### 1. Tabla de animales (o fuente)

* tipo_animal (lechón, engorde, madre, etc.)
* cantidad

### 2. Tabla de consumo por animal

```sql
consumo_animales (
  id,
  tipo_animal,
  consumo_diario_kg
)
```

👉 Ejemplo:

* Madre: 3 kg/día
* Engorde: 2.5 kg/día
* Lechón: 1 kg/día

---

# 🏗️ ESTRUCTURA DEL MÓDULO ALMACÉN

## 📦 NO necesitas duplicar compras

Solo debes **leer de compras (proveedores)**

👉 solo donde:

```
tipo_alimento IS NOT NULL
```

---

# 🚀 PROMPTS PARA GEMINI CLI

---

## 🔹 PASO 1 — Contexto

```bash
Vamos a crear el módulo "Almacen de Alimentos".

Este módulo debe:
- Usar las compras existentes (tabla compras)
- NO duplicar datos
- Calcular stock total de alimento
- Calcular duración en días según consumo animal

Sigue GUIA_CREACION_MODULOS.md

Solo backend por ahora.

Confirma antes de continuar.
```

---

## 🔹 PASO 2 — Tabla consumo animales

```bash
Crear tabla:

consumo_animales
- id INTEGER PK AUTOINCREMENT
- tipo_animal VARCHAR(50)
- consumo_diario REAL

Insertar datos de ejemplo:
- Madre → 3
- Engorde → 2.5
- Lechon → 1
```

---

## 🔹 PASO 3 — controlador almacen

```bash
Crea:
backend/src/controllers/almacenController.js

Funciones:

getResumen

Debe calcular:

1. total_alimento:
SUM(cantidad) de compras

2. consumo_diario_total:
JOIN con tabla animales + consumo_animales

3. dias_disponibles:
total_alimento / consumo_diario_total

4. respuesta:
{
  total_alimento,
  consumo_diario,
  dias_disponibles
}
```

---

## 🔹 PASO 4 — detalle por compra (CLAVE 🔥)

```bash
Agregar función:

getComprasConCalculo

Por cada compra calcular:

- dias_que_alcanza
- animales_alimentados

Formula:
dias = cantidad_compra / consumo_diario_total

Retornar:
[
 {
   id,
   tipo_alimento,
   cantidad,
   dias_que_alcanza
 }
]
```

---

## 🔹 PASO 5 — rutas

```bash
Crear:
backend/src/routes/almacenRoutes.js

Endpoints:
GET /resumen
GET /compras

Registrar en server.js:

app.use('/api/almacen', almacenRoutes);
```

---

# 💎 FRONTEND (LO QUE QUIERES VISUAL)

---

## 🔹 PASO 6 — Página

```bash
Crea:
frontend/src/pages/AlmacenPage.jsx

Debe mostrar:

- total alimento
- consumo diario
- días disponibles

Cards tipo dashboard
```

---

## 🔹 PASO 7 — lista compras con cálculo

```bash
Mostrar tabla:

- tipo alimento
- cantidad
- dias que alcanza

IMPORTANTE:
scroll interno con scrollbar-hide
```

---

## 🔹 PASO 8 — modal compra (MEJORA PRO)

```bash
Cuando crees una compra:

Mostrar preview en tiempo real:

"Esta compra alimenta X animales por Y días"
```

---

# 🔥 ESTO ES LO QUE LO HACE PRO

Con esto tienes:

✅ inventario dinámico
✅ proyección automática
✅ decisiones reales (no solo registro)
✅ integración con proveedores

---

# ⚠️ ERROR COMÚN QUE ESTÁS EVITANDO

No hagas esto:

* ❌ guardar “stock” manual
* ❌ duplicar compras en otra tabla
* ❌ calcular en frontend

👉 TODO se calcula en backend

---

# 💡 SIGUIENTE NIVEL (si quieres)

Después de esto puedes agregar:

* 📊 eficiencia alimenticia
* 📉 alertas: “te quedan 3 días”
* 🐖 consumo por etapa (engorde, maternidad, etc.)

---

Si quieres, te hago:
👉 el SQL + queries exactos ya listos
👉 o el controller completo listo para copiar

Solo dime 😎
