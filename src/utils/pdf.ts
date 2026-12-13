import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { jsPDF } from 'jspdf';
import {
  MARKET_WEEK_KEYS,
  MARKET_WEEK_LABELS,
  MONTH_NAMES,
  MONTHLY_EXPENSE_ITEMS,
  PEOPLE_EXPENSE_ITEMS,
  type MonthData,
} from '../types/expense';
import { calculateMonthTotals, formatPercent, formatRs, formatSpentTime } from './format';

interface BillLineItem {
  label: string;
  category: string;
  amount: number;
  pctOfSalary: number;
  spentAt: string;
}

export interface PdfGenerationResult {
  fileName: string;
  shared: boolean;
  savedLocation: string;
}

export async function generateAndShareMonthBill(
  year: number,
  monthIndex: number,
  monthData: MonthData
): Promise<PdfGenerationResult> {
  const monthName = MONTH_NAMES[monthIndex];
  const fileName = `Expense-Bill-${monthName}-${year}.pdf`;
  const totals = calculateMonthTotals(monthData);

  const itemsAboveZero: BillLineItem[] = [];

  for (const def of MONTHLY_EXPENSE_ITEMS) {
    const amount = monthData.expenses[def.key] || 0;
    if (amount > 0) {
      itemsAboveZero.push({
        label: def.label,
        category: 'Monthly',
        amount,
        pctOfSalary: totals.salary > 0 ? (amount / totals.salary) * 100 : 0,
        spentAt: formatSpentTime(monthData.itemTimestamps?.[`exp:${def.key}`]) || '-',
      });
    }
  }

  for (const wk of MARKET_WEEK_KEYS) {
    const amount = monthData.market?.[wk] || 0;
    if (amount > 0) {
      itemsAboveZero.push({
        label: `Market (${MARKET_WEEK_LABELS[wk]})`,
        category: 'Monthly',
        amount,
        pctOfSalary: totals.salary > 0 ? (amount / totals.salary) * 100 : 0,
        spentAt: formatSpentTime(monthData.itemTimestamps?.[`mkt:${wk}`]) || '-',
      });
    }
  }

  for (const def of PEOPLE_EXPENSE_ITEMS) {
    const amount = monthData.people[def.key] || 0;
    if (amount > 0) {
      itemsAboveZero.push({
        label: def.label,
        category: 'Other (People)',
        amount,
        pctOfSalary: totals.salary > 0 ? (amount / totals.salary) * 100 : 0,
        spentAt: formatSpentTime(monthData.itemTimestamps?.[`person:${def.key}`]) || '-',
      });
    }
  }

  for (const extra of monthData.extras) {
    const amount = extra.amount || 0;
    if (amount > 0) {
      itemsAboveZero.push({
        label: extra.name.trim() || 'Extra item',
        category: 'Extra',
        amount,
        pctOfSalary: totals.salary > 0 ? (amount / totals.salary) * 100 : 0,
        spentAt: formatSpentTime(monthData.itemTimestamps?.[`extra:${extra.id}`]) || '-',
      });
    }
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // Header banner (Royal Velvet Maroon with 24K Gold accent stripe)
  doc.setFillColor(109, 21, 41); // #6d1529
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setFillColor(201, 147, 34); // #c99322
  doc.rect(0, 38.5, pageWidth, 1.5, 'F');

  doc.setTextColor(243, 222, 168); // #f3dea8 warm gold
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Ramasamy Salary Expense', margin, 13);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text('Monthly Expense Bill', margin, 23);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.text(`${monthName} ${year}`, margin, 32);

  const generatedAt = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());

  doc.setFontSize(9.5);
  doc.text(`Date: ${generatedAt}`, pageWidth - margin, 32, { align: 'right' });

  let y = 52;

  // Table header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y - 6, contentWidth, 9, 'F');
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Expense Item', margin + 2, y);
  doc.text('Date & Time', margin + 72, y);
  doc.text('Amount', pageWidth - margin - 26, y, { align: 'right' });
  doc.text('% of Salary', pageWidth - margin - 2, y, { align: 'right' });

  y += 8;

  // Expense rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  if (itemsAboveZero.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text('No expenses recorded above Rs. 0 for this month.', margin + 2, y + 2);
    y += 12;
  } else {
    itemsAboveZero.forEach((item, idx) => {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 5.5, contentWidth, 8, 'F');
      }

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      const displayLabel =
        item.label.length > 32 ? `${item.label.slice(0, 29)}...` : item.label;
      doc.text(displayLabel, margin + 2, y);

      doc.setTextColor(100, 116, 139);
      doc.setFontSize(8.8);
      doc.text(item.spentAt, margin + 72, y);

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      doc.text(formatRs(item.amount), pageWidth - margin - 26, y, { align: 'right' });

      const pctText = totals.salary > 0 ? formatPercent(item.pctOfSalary) : '-';
      doc.setTextColor(71, 85, 105);
      doc.text(pctText, pageWidth - margin - 2, y, { align: 'right' });

      y += 8;
    });
  }

  y += 4;
  if (y > 235) {
    doc.addPage();
    y = 20;
  }

  // Summary box
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y - 4, contentWidth, 46, 3, 3, 'FD');

  const labelX = margin + 5;
  const valueX = pageWidth - margin - 5;

  // Salary
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text('Salary', labelX, y + 4);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(formatRs(totals.salary), valueX, y + 4, { align: 'right' });

  // Total spent
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text('Total Spent', labelX, y + 13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(formatRs(totals.totalSpent), valueX, y + 13, { align: 'right' });

  // Balance left (green if >= 0, red if over budget)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(51, 65, 85);
  doc.text('Balance Left', labelX, y + 23);

  if (totals.isOverBudget) {
    doc.setTextColor(220, 38, 38); // red
  } else {
    doc.setTextColor(22, 163, 74); // green
  }
  doc.text(formatRs(totals.balance), valueX, y + 23, { align: 'right' });

  // Spent % / Saved %
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Spent % / Saved %', labelX, y + 34);
  doc.setFont('helvetica', 'bold');
  const pctSummary =
    totals.salary > 0
      ? `${formatPercent(totals.spentPct)} spent  |  ${formatPercent(totals.savedPct)} saved`
      : 'Salary is Rs. 0';
  doc.text(pctSummary, valueX, y + 34, { align: 'right' });

  if (!Capacitor.isNativePlatform()) {
    doc.save(fileName);
    return {
      fileName,
      shared: false,
      savedLocation: 'Browser Downloads',
    };
  }

  // Native Android: write to Documents and open Share sheet
  const dataUri = doc.output('datauristring');
  const base64Data = dataUri.split(',')[1];

  const writeResult = await Filesystem.writeFile({
    path: fileName,
    data: base64Data,
    directory: Directory.Documents,
    recursive: true,
  });

  await Share.share({
    title: `${monthName} ${year} Expense Bill`,
    text: `Monthly Expense Bill for ${monthName} ${year}`,
    url: writeResult.uri,
    dialogTitle: 'Share Monthly Expense Bill',
  });

  return {
    fileName,
    shared: true,
    savedLocation: 'Documents',
  };
}
