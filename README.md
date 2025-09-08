# 📡 ERCO Backend - Prueba Técnica

Este proyecto implementa un backend en **NestJS + TypeScript** para procesar y validar datos de dispositivos solares, generar alertas en tiempo real mediante **WebSockets** y almacenar información en **PostgreSQL** usando **Prisma ORM**.  

Incluye un sistema de validación automática de datos, clasificación según reglas de negocio, un módulo de alertas en vivo, y un entorno completo de pruebas unitarias y e2e.  

---

## 🚀 Tecnologías utilizadas

- **NestJS 11** – Framework modular para backend en Node.js  
- **TypeScript** – Tipado estático y soporte moderno de JS  
- **Prisma ORM** – ORM para PostgreSQL con tipado automático  
- **PostgreSQL** – Base de datos relacional  
- **Socket.IO** – WebSockets para notificaciones en tiempo real  
- **Jest** – Framework de testing unitario y e2e  
- **pnpm** – Gestor de dependencias  

---

## 📂 Estructura del proyecto

```bash
src/
 ├── alerts/               # Módulo de alertas en tiempo real
 │   ├── alerts.controller.ts
 │   ├── alerts.gateway.ts # WebSockets
 │   ├── alerts.service.ts
 │
 ├── prisma/               # Configuración de Prisma
 │   ├── prisma.service.ts
 │
 ├── validation/           # Módulo de validación de datos
 │   ├── validation.controller.ts
 │   ├── validation.service.ts
 │
 └── main.ts               # Bootstrap de la app
```

---

## 🗄️ Base de datos

Se utiliza **PostgreSQL** con Prisma ORM.  

### Entidades principales

- **projects** → Contiene la información de cada proyecto solar.  
- **devices** → Dispositivos asociados a un proyecto.  
- **raw_data** → Datos crudos generados por los dispositivos.  
- **alerts** → Alertas generadas tras la validación de datos.  

---

## 🌱 Seed de datos

Para llenar la base de datos con datos de ejemplo:

```bash
pnpm run db:seed
```

Esto genera:  
- 1 proyecto de prueba.  
- 2 dispositivos.  
- Datos históricos simulados (últimos 2 días).  

---

## ⚡ Validación de datos

El módulo de validación clasifica cada registro en:  
- **valid** → Dato correcto, dentro del rango esperado.  
- **uncertain** → Dato sospechoso (desviación > 30% del promedio histórico o falta de datos).  
- **quarantine** → Dato inválido (ej: valores negativos).  

La clasificación se realiza usando datos históricos por hora (`raw_data`).  

---

## 🔔 Sistema de alertas en tiempo real

- Implementado con **Socket.IO (WebSockets)**.  
- Cuando un registro inválido o sospechoso es detectado → se genera una alerta.  
- Los clientes conectados reciben las notificaciones instantáneamente.  

---

## 🧪 Testing

El proyecto incluye **tests unitarios y de integración**.  

### Ejecutar todos los tests:
```bash
pnpm run test
```

### Tests en modo watch:
```bash
pnpm run test:watch
```

### Cobertura:
```bash
pnpm run test:cov
```

### End-to-End (E2E):
```bash
pnpm run test:e2e
```

Los tests usan mocks centralizados para **PrismaService**, lo que permite aislar la lógica de negocio de la base de datos real.  

---

## ▶️ Levantar el proyecto

1. Clonar el repositorio  
2. Instalar dependencias:
   ```bash
   pnpm install
   ```
3. Configurar variables de entorno en `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/erco"
   ```
4. Generar cliente de Prisma:
   ```bash
   pnpm prisma generate
   ```
5. Aplicar migraciones:
   ```bash
   pnpm prisma migrate dev
   ```
6. Ejecutar el servidor:
   ```bash
   pnpm run start:dev
   ```

Servidor disponible en: [http://localhost:3000](http://localhost:3000)  

---

## 📌 Endpoints principales

### Validación
- `POST /validation` → Valida un registro nuevo y devuelve su clasificación.  

### Alertas
- `GET /alerts` → Lista de alertas registradas.  
- `WS /alerts` → Suscripción a alertas en tiempo real vía WebSocket.  

---  
