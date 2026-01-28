import { Download } from 'lucide-react';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Button } from '@/components/ui/button';
import type { TaskReportData } from './ReportTable';

interface ExportPdfButtonProps {
  data: TaskReportData[];
  dateRangeLabel: string;
  disabled?: boolean;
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
    
    // Status label mapping
    const statusLabels: Record<string, string> = {
      pending: 'Pending',
      in_progress: 'In Progress',
      done: 'Completed',
      overdue: 'Overdue',
    };
    
    // Table data
    const tableData = data.map(task => [
      task.employeeName,
      task.taskTitle,
      task.project,
      format(new Date(task.assignedDate), 'MMM dd, yyyy'),
      format(new Date(task.deadline), 'MMM dd, yyyy'),
      statusLabels[task.status] || task.status,
    ]);
    
    // Generate table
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
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 40 },
        2: { cellWidth: 30 },
        3: { cellWidth: 28 },
        4: { cellWidth: 28 },
        5: { cellWidth: 25 },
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
