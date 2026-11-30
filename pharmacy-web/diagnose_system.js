const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

async function runCheck() {
  console.log('=== بدء الفحص الجزئي للنظام (Pharmacy ERP) ===\n');
  
  // 1. فحص مسار قاعدة البيانات
  const dbPath = path.join(__dirname, 'prisma', 'dev.db');
  console.log(`[1] فحص قاعدة البيانات...`);
  console.log(`- مسار قاعدة البيانات: ${dbPath}`);
  
  if (!fs.existsSync(dbPath)) {
    console.error(`❌ خطأ: ملف قاعدة البيانات غير موجود في المسار المحدد.`);
    return;
  }
  console.log(`✅ ملف قاعدة البيانات موجود وحجمه: ${(fs.statSync(dbPath).size / 1024).toFixed(2)} KB`);

  // 2. الاتصال بقاعدة البيانات
  let prisma;
  try {
    const adapter = new PrismaBetterSqlite3({ 
      url: `file:${dbPath}`
    });
    prisma = new PrismaClient({ adapter });
    await prisma.$connect();
    console.log(`✅ تم الاتصال بقاعدة البيانات بنجاح.`);
  } catch (error) {
    console.error(`❌ فشل الاتصال بقاعدة البيانات:`, error.message);
    return;
  }

  try {
    // 3. فحص جدول المستخدمين
    console.log(`\n[2] فحص جدول المستخدمين (User)...`);
    const users = await prisma.user.findMany();
    console.log(`- عدد المستخدمين المسجلين: ${users.length}`);
    const admin = users.find(u => u.username === 'admin');
    if (admin) {
      console.log(`✅ حساب المدير (admin) موجود وجاهز للاستخدام.`);
    } else {
      console.warn(`⚠️ تحذير: حساب المدير (admin) غير موجود!`);
    }

    // 4. فحص الفئات والأدوية والمخزون
    console.log(`\n[3] فحص الأدوية والمخزون (Medicines & Batches)...`);
    const categories = await prisma.category.findMany();
    console.log(`- عدد فئات الأدوية (Categories): ${categories.length}`);

    const medicines = await prisma.medicine.findMany({
      include: { category: true, batches: true }
    });
    console.log(`- عدد الأدوية المسجلة (Medicines): ${medicines.length}`);

    const batches = await prisma.batch.findMany({
      include: { medicine: true }
    });
    console.log(`- عدد التشغيلات (Batches): ${batches.length}`);

    let activeStockCount = 0;
    let expiredBatches = 0;
    let criticalStock = 0;
    const now = new Date();

    for (const batch of batches) {
      if (batch.quantity > 0) activeStockCount += batch.quantity;
      if (new Date(batch.expiryDate) < now) {
        expiredBatches++;
      }
      if (batch.quantity < 5) {
        criticalStock++;
      }
    }

    console.log(`- إجمالي كمية المخزون النشط: ${activeStockCount}`);
    console.log(`- عدد التشغيلات منتهية الصلاحية: ${expiredBatches} ${expiredBatches > 0 ? '⚠️' : '✅'}`);
    console.log(`- عدد التشغيلات ذات المخزون الحرج (< 5 وحدات): ${criticalStock} ${criticalStock > 0 ? '⚠️' : '✅'}`);

    // 5. فحص المبيعات والعمليات
    console.log(`\n[4] فحص المبيعات والعمليات (Sales)...`);
    const sales = await prisma.sale.findMany({
      include: { items: true }
    });
    console.log(`- إجمالي العمليات المسجلة (Sales): ${sales.length}`);
    const totalSalesAmount = sales.reduce((sum, s) => sum + s.totalAmount, 0);
    console.log(`- إجمالي قيمة المبيعات: $${totalSalesAmount.toFixed(2)}`);

    // 6. فحص إعدادات النظام
    console.log(`\n[5] فحص إعدادات النظام (System Settings)...`);
    const settings = await prisma.systemSetting.findMany();
    console.log(`- عدد الإعدادات المخزنة: ${settings.length}`);
    settings.forEach(s => {
      console.log(`  * ${s.key}: ${s.value}`);
    });

    console.log(`\n=== تم الانتهاء من الفحص الجزئي للنظام بنجاح بنسبة 100% ===`);
  } catch (error) {
    console.error(`\n❌ حدث خطأ أثناء فحص البيانات:`, error.message);
  } finally {
    await prisma.$disconnect();
  }
}

runCheck();
