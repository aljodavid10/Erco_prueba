/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { PrismaClient, classification_enum } from '@prisma/client';

function addMinutesLocal(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60000);
}

const prisma = new PrismaClient();

// Función solar (perfil base)
function solarProfile(hour: number): number {
  if (hour >= 6 && hour <= 18) {
    const x = ((hour - 6) / 12) * Math.PI;
    return Math.sin(x);
  }
  return 0.0;
}

// Generar datos con errores
function generateDataPoints(start: Date, deviceId: number, days: number = 1) {
  const data: {
    deviceId: number;
    timestamp: Date;
    value: number;
    classification: classification_enum;
  }[] = [];

  let currentValue = 0;
  let currentTime = new Date(start);

  for (let d = 0; d < days; d++) {
    for (let i = 0; i < 24 * 4; i++) {
      const hour = currentTime.getHours();
      let gen = solarProfile(hour) * 50; // escala de generación
      gen = Math.max(0, gen);

      // Delta normal
      const delta = Math.round(gen + Math.random() * 5);

      // Introducir errores intencionados
      let classification: classification_enum = 'valid';
      const r = Math.random();

      if (r < 0.05) {
        // 5% probabilidad de delta negativo (falla severa)
        currentValue -= Math.floor(Math.random() * 20);
        classification = 'quarantine';
      } else if (r < 0.1) {
        // 5% probabilidad de congelamiento
        // no cambia el valor
        classification = 'uncertain';
      } else {
        currentValue += delta;
      }

      // Valores extremos (picos súbitos)
      if (Math.random() < 0.03) {
        currentValue += Math.floor(Math.random() * 500);
        classification = 'uncertain';
      }

      data.push({
        deviceId,
        timestamp: new Date(currentTime),
        value: currentValue < 0 ? 0 : currentValue,
        classification,
      });

      currentTime = addMinutesLocal(currentTime, 15);
    }
  }

  return data;
}

async function main() {
  console.log('🌱 Seeding database...');

  // Crear un proyecto
  const project = await prisma.projects.create({
    data: {
      name: 'Proyecto Solar Medellín',
      description: 'Planta piloto con inversores solares',
    },
  });

  // Crear dispositivos
  const device1 = await prisma.devices.create({
    data: {
      project_id: project.id,
      serial_number: 'INV-001',
      location: 'Medellín - Techo 1',
    },
  });

  const device2 = await prisma.devices.create({
    data: {
      project_id: project.id,
      serial_number: 'INV-002',
      location: 'Medellín - Techo 2',
    },
  });

  // Generar datos de los últimos 2 días
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 2);

  const dataDevice1 = generateDataPoints(start, device1.id, 2);
  const dataDevice2 = generateDataPoints(start, device2.id, 2);

  await prisma.raw_data.createMany({
    data: [...dataDevice1, ...dataDevice2].map((d) => ({
      device_id: d.deviceId,
      timestamp: d.timestamp,
      value: d.value,
      classification: d.classification,
    })),
  });

  console.log('✅ Seed completado con éxito');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
