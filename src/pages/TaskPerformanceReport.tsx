import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { subDays, format } from 'date-fns';
import { AppLayout } from '@/components/layout/AppLayout';
import { ReportFilters, TimePeriod, DateRange } from '@/components/reports/ReportFilters';
import { ReportTable, TaskReportData } from '@/components/reports/ReportTable';
import { ExportPdfButton } from '@/components/reports/ExportPdfButton';

// Mock data generator for demonstration
const generateMockData = (from: Date, to: Date): TaskReportData[] => {
  const employees = [
    'Ahmed Hassan', 'Sara Al-Rashid', 'Mohammed Khalil', 
    'Fatima Noor', 'Omar Youssef', 'Layla Ibrahim'
  ];
  const projects = [
    'Riyadh Tower Complex', 'Jeddah Marina', 'NEOM Commercial Hub',
    'Dammam Industrial Park', 'Mecca Grand Hotel'
  ];
  const taskTypes = [
    'Foundation Inspection', 'Electrical Wiring Review', 'Plumbing Layout Check',
    'HVAC System Design', 'Structural Analysis', 'Safety Compliance Audit',
    'Material Procurement', 'Quality Control Check', 'Site Survey'
  ];
  const statuses: TaskReportData['status'][] = ['pending', 'in_progress', 'done', 'overdue'];

  const tasks: TaskReportData[] = [];
  const numTasks = Math.floor(Math.random() * 15) + 10;

  for (let i = 0; i < numTasks; i++) {
    const assignedDate = new Date(
      from.getTime() + Math.random() * (to.getTime() - from.getTime())
    );
    const deadline = new Date(assignedDate.getTime() + Math.random() * 14 * 24 * 60 * 60 * 1000);
    
    tasks.push({
      id: `task-${i + 1}`,
      employeeName: employees[Math.floor(Math.random() * employees.length)],
      taskTitle: taskTypes[Math.floor(Math.random() * taskTypes.length)],
      project: projects[Math.floor(Math.random() * projects.length)],
      assignedDate,
      deadline,
      status: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }

  return tasks.sort((a, b) => b.assignedDate.getTime() - a.assignedDate.getTime());
};

export default function TaskPerformanceReport() {
  const [reportData, setReportData] = useState<TaskReportData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [dateRangeLabel, setDateRangeLabel] = useState('');

  const handleGenerateReport = async (period: TimePeriod, dateRange: DateRange) => {
    setIsLoading(true);
    
    let from: Date;
    let to: Date = new Date();

    switch (period) {
      case '7days':
        from = subDays(new Date(), 7);
        setDateRangeLabel(`Last 7 Days (${format(from, 'MMM dd')} - ${format(to, 'MMM dd, yyyy')})`);
        break;
      case '14days':
        from = subDays(new Date(), 14);
        setDateRangeLabel(`Last 14 Days (${format(from, 'MMM dd')} - ${format(to, 'MMM dd, yyyy')})`);
        break;
      case '30days':
        from = subDays(new Date(), 30);
        setDateRangeLabel(`Last 30 Days (${format(from, 'MMM dd')} - ${format(to, 'MMM dd, yyyy')})`);
        break;
      case 'custom':
        from = dateRange.from!;
        to = dateRange.to!;
        setDateRangeLabel(`${format(from, 'MMM dd, yyyy')} - ${format(to, 'MMM dd, yyyy')}`);
        break;
      default:
        from = subDays(new Date(), 7);
        setDateRangeLabel('Last 7 Days');
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const data = generateMockData(from, to);
    setReportData(data);
    setHasGenerated(true);
    setIsLoading(false);
  };

  return (
    <AppLayout title="Performance Reports" subtitle="Analyze employee task performance and productivity">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
          
          {hasGenerated && reportData.length > 0 && (
            <ExportPdfButton 
              data={reportData} 
              dateRangeLabel={dateRangeLabel}
              disabled={isLoading}
            />
          )}
        </div>

        {/* Filters */}
        <ReportFilters onGenerateReport={handleGenerateReport} isLoading={isLoading} />

        {/* Results */}
        {hasGenerated && (
          <ReportTable data={reportData} isLoading={isLoading} />
        )}

        {/* Initial State */}
        {!hasGenerated && !isLoading && (
          <div className="text-center py-12 bg-card rounded-lg border">
            <BarChart3 className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground">Ready to Generate Report</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Select a time period and click "Generate Report" to view employee task performance data.
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
