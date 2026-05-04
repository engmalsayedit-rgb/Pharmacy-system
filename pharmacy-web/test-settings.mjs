import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function test() {
  try {
    const result = await prisma.systemSetting.upsert({
      where: { key: 'pharmacyName' },
      update: { value: 'صيدلية الشفاء' },
      create: { key: 'pharmacyName', value: 'صيدلية الشفاء' },
    });
    console.log('SUCCESS:', JSON.stringify(result));

    const all = await prisma.systemSetting.findMany();
    console.log('ALL SETTINGS:', JSON.stringify(all));
  } catch (e) {
    console.error('ERROR:', e.message);
    console.error('CODE:', e.code);
  } finally {
    await prisma.$disconnect();
  }
}

test();
