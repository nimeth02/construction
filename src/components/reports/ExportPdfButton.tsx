import { Download } from 'lucide-react';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import autoTable, { CellDef } from 'jspdf-autotable';
import { Button } from '@/components/ui/button';
import type { TaskReportData } from './ReportTable';

interface ExportPdfButtonProps {
  data: TaskReportData[];
  dateRangeLabel: string;
  disabled?: boolean;
}

// Status colors for PDF badges
const statusColors: Record<string, { bg: number[]; text: number[]; border: number[] }> = {
  pending: { 
    bg: [254, 249, 195], // Yellow-100
    text: [161, 98, 7],  // Yellow-700
    border: [250, 204, 21] // Yellow-400
  },
  in_progress: { 
    bg: [219, 234, 254], // Blue-100
    text: [29, 78, 216],  // Blue-700
    border: [96, 165, 250] // Blue-400
  },
  done: { 
    bg: [220, 252, 231], // Green-100
    text: [21, 128, 61],  // Green-700
    border: [74, 222, 128] // Green-400
  },
  overdue: { 
    bg: [254, 226, 226], // Red-100
    text: [185, 28, 28],  // Red-700
    border: [248, 113, 113] // Red-400
  },
};

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  done: 'Completed',
  overdue: 'Overdue',
};

interface GroupedTask {
  employeeName: string;
  tasks: TaskReportData[];
}

export function ExportPdfButton({ data, dateRangeLabel, disabled }: ExportPdfButtonProps) {
  const handleExport = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Task Performance Report', 14, 20);
    
    // Date range
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date Range: ${dateRangeLabel}`, 14, 30);
    
    // Generated date
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${format(new Date(), 'MMMM dd, yyyy HH:mm')}`, 14, 37);
    
    // Reset text color
    doc.setTextColor(0);
    
    // Group tasks by employee
    const groupedData: GroupedTask[] = [];
    const employeeMap = new Map<string, TaskReportData[]>();

    data.forEach(task => {
      if (!employeeMap.has(task.employeeName)) {
        employeeMap.set(task.employeeName, []);
      }
      employeeMap.get(task.employeeName)!.push(task);
    });

    employeeMap.forEach((tasks, employeeName) => {
      groupedData.push({ employeeName, tasks });
    });

    // Build table data with grouped employee names
    const tableData: CellDef[][] = [];
    
    groupedData.forEach((group, groupIndex) => {
      group.tasks.forEach((task, taskIndex) => {
        const isFirstInGroup = taskIndex === 0;
        const statusColor = statusColors[task.status];
        
        const row: CellDef[] = [
          // Employee name - only show for first task in group
          {
            content: isFirstInGroup ? task.employeeName : '',
            styles: {
              fontStyle: isFirstInGroup ? 'bold' : 'normal',
              valign: 'top',
            }
          },
          // Task Title
          { content: task.taskTitle },
          // Project
          { content: task.project },
          // Assigned Date
          { content: format(new Date(task.assignedDate), 'MMM dd, yyyy') },
          // Deadline
          { content: format(new Date(task.deadline), 'MMM dd, yyyy') },
          // Status with colored badge styling
          {
            content: statusLabels[task.status] || task.status,
            styles: {
              fillColor: statusColor.bg as [number, number, number],
              textColor: statusColor.text as [number, number, number],
              fontStyle: 'bold',
              halign: 'center',
              cellPadding: { top: 3, right: 6, bottom: 3, left: 6 },
            }
          },
        ];
        
        tableData.push(row);
      });
    });
    
    // Generate table with grouped styling
    autoTable(doc, {
      head: [['Employee Name', 'Task Title', 'Project', 'Assigned Date', 'Deadline', 'Status']],
      body: tableData,
      startY: 45,
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [0, 103, 56], // LEVO green
        textColor: 255,
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 40 },
        2: { cellWidth: 30 },
        3: { cellWidth: 28 },
        4: { cellWidth: 28 },
        5: { cellWidth: 25 },
      },
      didParseCell: (data) => {
        // Add visual separator between employee groups
        if (data.section === 'body') {
          let currentRowIndex = 0;
          let targetGroupEndIndex = -1;
          
          for (let i = 0; i < groupedData.length - 1; i++) {
            currentRowIndex += groupedData[i].tasks.length;
            if (data.row.index === currentRowIndex - 1) {
              targetGroupEndIndex = data.row.index;
              break;
            }
          }
          
          if (data.row.index === targetGroupEndIndex) {
            data.cell.styles.lineWidth = { bottom: 0.5 };
            data.cell.styles.lineColor = [180, 180, 180];
          }
        }
      },
    });
    
    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Page ${i} of ${pageCount} - LevoHub Task Performance Report`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }
    
    // Save the PDF
    const fileName = `task-performance-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
    doc.save(fileName);
  };

  return (
    <Button onClick={handleExport} disabled={disabled} variant="outline">
      <Download className="h-4 w-4 mr-2" />
      Export as PDF
    </Button>
  );
}
