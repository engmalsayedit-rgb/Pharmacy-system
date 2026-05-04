import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // 1. Basic Stats
    const sales = await prisma.sale.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      include: { items: { include: { batch: true } } }
    });

    const totalRevenue = sales.reduce((acc, s) => acc + s.totalAmount, 0);
    const totalCost = sales.reduce((acc, s) => {
      return acc + s.items.reduce((sum, item) => sum + (item.batch?.purchasePrice || 0) * item.quantity, 0);
    }, 0);
    const netProfit = totalRevenue - totalCost;

    // 2. Sales by Category
    const categoryStats = await prisma.category.findMany({
      include: {
        medicines: {
          include: {
            saleItems: {
              where: { sale: { createdAt: { gte: thirtyDaysAgo } } }
            }
          }
        }
      }
    });

    const salesByCategory = categoryStats.map(cat => ({
      label: cat.name,
      value: cat.medicines.reduce((acc, med) => acc + med.saleItems.reduce((sum, item) => sum + item.quantity, 0), 0)
    })).sort((a, b) => b.value - a.value).slice(0, 5);

    // Calculate percentages for the UI
    const totalQty = salesByCategory.reduce((acc, c) => acc + c.value, 0) || 1;
    const categoryPercentages = salesByCategory.map(c => ({
      label: c.label,
      value: Math.round((c.value / totalQty) * 100),
      color: getCategoryColor(c.label)
    }));

    // 3. Daily Sales Trend (Last 7 Days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
      return d.toISOString().split("T")[0];
    });

    const dailySalesTrend = last7Days.map(date => {
      const dailySales = sales.filter(s => s.createdAt.toISOString().split("T")[0] === date);
      return {
        date,
        label: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        revenue: dailySales.reduce((acc, s) => acc + s.totalAmount, 0)
      };
    });

    // 4. Demand Forecasting (Simple Trend Projection)
    // We compare the last 7 days with the 7 days before that
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const currentWeekSales = sales.filter(s => s.createdAt >= sevenDaysAgo).reduce((acc, s) => acc + s.totalAmount, 0);
    const previousWeekSales = sales.filter(s => s.createdAt >= fourteenDaysAgo && s.createdAt < sevenDaysAgo).reduce((acc, s) => acc + s.totalAmount, 0);

    const growthRate = previousWeekSales === 0 ? 0 : (currentWeekSales - previousWeekSales) / previousWeekSales;
    const predictedNextWeek = currentWeekSales * (1 + growthRate);

    // 5. Inventory Summary
    const batches = await prisma.batch.findMany({ where: { quantity: { gt: 0 } } });
    const stockValue = batches.reduce((acc, b) => acc + b.purchasePrice * b.quantity, 0);

    return NextResponse.json({
      revenue: totalRevenue,
      cost: totalCost,
      profit: netProfit,
      categoryPercentages,
      dailySalesTrend,
      forecast: {
        growthRate: Math.round(growthRate * 100),
        predictedRevenue: predictedNextWeek
      },
      stockValue,
      recentLogs: [] // Placeholder
    });
  } catch (error) {
    console.error("Stats API Error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}

function getCategoryColor(name: string) {
  const colors: Record<string, string> = {
    "Painkillers": "bg-primary",
    "Antibiotics": "bg-secondary",
    "Supplements": "bg-emerald-500",
    "General": "bg-slate-400"
  };
  return colors[name] || "bg-slate-500";
}
