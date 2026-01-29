import { useState, useMemo } from 'react';
import { format, subDays, subWeeks, isWithinInterval, parseISO } from 'date-fns';
import { FileDown, BarChart3, CalendarDays, Filter } from 'lucide-react';
import jsPDF from 'jspdf';

import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { mockTasks, mockProjects, mockUsers } from '@/data/mockData';
import type { Task, TaskStatus } from '@/types';

type TimePeriod = '1week' | '2weeks' | '1month' | 'custom';

interface GroupedEmployeeTasks {
  employeeId: string;
  employeeName: string;
  tasks: Array<{
    task: Task;
    projectName: string;
  }>;
}

const statusConfig: Record<TaskStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; className: string }> = {
  done: { 
    label: 'Completed', 
    variant: 'default',
    className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
  },
  in_progress: { 
    label: 'In Progress', 
    variant: 'secondary',
    className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
  },
  pending: { 
    label: 'Pending', 
    variant: 'outline',
    className: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'
  },
  rework_requested: { 
    label: 'Rework', 
    variant: 'destructive',
    className: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30'
  },
  on_hold: { 
    label: 'On Hold', 
    variant: 'secondary',
    className: 'bg-muted text-muted-foreground border-muted'
  },
};

const getOverdueStatus = (task: Task): boolean => {
  if (task.status === 'done') return false;
  if (!task.dueDate) return false;
  return parseISO(task.dueDate) < new Date();
};

export default function TaskPerformanceReport() {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('1week');
  const [customDateRange, setCustomDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [isReportGenerated, setIsReportGenerated] = useState(false);

  const getDateRange = (): { start: Date; end: Date } => {
    const now = new Date();
    let start: Date;
    
    switch (timePeriod) {
      case '1week':
        start = subWeeks(now, 1);
        break;
      case '2weeks':
        start = subWeeks(now, 2);
        break;
      case '1month':
        start = subDays(now, 30);
        break;
      case 'custom':
        start = customDateRange.from || subWeeks(now, 1);
        return { start, end: customDateRange.to || now };
      default:
        start = subWeeks(now, 1);
    }
    
    return { start, end: now };
  };

  const groupedData = useMemo((): GroupedEmployeeTasks[] => {
    if (!isReportGenerated) return [];
    
    const { start, end } = getDateRange();
    
    // Filter tasks within date range
    const filteredTasks = mockTasks.filter(task => {
      const createdDate = parseISO(task.createdAt);
      return isWithinInterval(createdDate, { start, end });
    });

    // Group by employee
    const employeeMap = new Map<string, GroupedEmployeeTasks>();
    
    filteredTasks.forEach(task => {
      if (!task.assignedUserId || !task.assignedUser) return;
      
      const project = mockProjects.find(p => p.id === task.projectId);
      const projectName = project?.title || 'Unknown Project';
      
      if (!employeeMap.has(task.assignedUserId)) {
        employeeMap.set(task.assignedUserId, {
          employeeId: task.assignedUserId,
          employeeName: task.assignedUser.name,
          tasks: [],
        });
      }
      
      employeeMap.get(task.assignedUserId)!.tasks.push({
        task,
        projectName,
      });
    });

    // Convert to array and sort by employee name
    return Array.from(employeeMap.values()).sort((a, b) => 
      a.employeeName.localeCompare(b.employeeName)
    );
  }, [isReportGenerated, timePeriod, customDateRange]);

  const handleGenerateReport = () => {
    setIsReportGenerated(true);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const { start, end } = getDateRange();
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(0, 103, 56); // LEVO Green
    doc.text('LevoHub - Employee Task Performance Report', 14, 20);
    
    // Report info
    doc.setFontSize(10);
    doc.setTextColor(65, 65, 67); // Dark Gray
    doc.text(`Time Period: ${format(start, 'MMM dd, yyyy')} - ${format(end, 'MMM dd, yyyy')}`, 14, 30);
    doc.text(`Generated: ${format(new Date(), 'MMM dd, yyyy HH:mm')}`, 14, 36);
    
    // Table headers
    let yPos = 50;
    const colWidths = [40, 45, 35, 28, 28, 25];
    const headers = ['Employee Name', 'Task Title', 'Project', 'Assigned', 'Deadline', 'Status'];
    
    doc.setFillColor(0, 103, 56);
    doc.rect(14, yPos - 6, 182, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    
    let xPos = 14;
    headers.forEach((header, i) => {
      doc.text(header, xPos + 2, yPos);
      xPos += colWidths[i];
    });
    
    yPos += 8;
    doc.setTextColor(65, 65, 67);
    
    // Table content
    groupedData.forEach((employee, empIndex) => {
      employee.tasks.forEach((item, taskIndex) => {
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
        
        // Alternate row colors
        if ((empIndex + taskIndex) % 2 === 0) {
          doc.setFillColor(245, 245, 245);
          doc.rect(14, yPos - 5, 182, 7, 'F');
        }
        
        xPos = 14;
        const rowData = [
          taskIndex === 0 ? employee.employeeName : '',
          item.task.title.substring(0, 22) + (item.task.title.length > 22 ? '...' : ''),
          item.projectName.substring(0, 18) + (item.projectName.length > 18 ? '...' : ''),
          format(parseISO(item.task.createdAt), 'MMM dd'),
          item.task.dueDate ? format(parseISO(item.task.dueDate), 'MMM dd') : 'N/A',
          getOverdueStatus(item.task) ? 'Overdue' : statusConfig[item.task.status].label,
        ];
        
        doc.setFontSize(8);
        rowData.forEach((cell, i) => {
          if (i === 0 && taskIndex === 0) {
            doc.setFont('helvetica', 'bold');
          } else {
            doc.setFont('helvetica', 'normal');
          }
          doc.text(cell, xPos + 2, yPos);
          xPos += colWidths[i];
        });
        
        yPos += 7;
      });
      
      // Add separator line between employees
      if (empIndex < groupedData.length - 1) {
        doc.setDrawColor(200, 200, 200);
        doc.line(14, yPos - 2, 196, yPos - 2);
        yPos += 3;
      }
    });
    
    doc.save(`task-performance-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  const getTimePeriodLabel = () => {
    switch (timePeriod) {
      case '1week': return 'Last 1 Week';
      case '2weeks': return 'Last 2 Weeks';
      case '1month': return 'Last 1 Month';
      case 'custom': return 'Custom Range';
      default: return 'Select Period';
    }
  };

  return (
    <AppLayout title="Task Performance Report" subtitle="Evaluate employee productivity">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Employee Task Performance Report
          </h1>
          <p className="text-muted-foreground">
            Evaluate employee productivity based on task assignments and completion status
          </p>
        </div>

        {/* Filters Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Report Filters
            </CardTitle>
            <CardDescription>
              Select a time period to generate the performance report
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-end gap-4">
              {/* Time Period Select */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Time Period</label>
                <Select value={timePeriod} onValueChange={(value: TimePeriod) => {
                  setTimePeriod(value);
                  setIsReportGenerated(false);
                }}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1week">Last 1 Week</SelectItem>
                    <SelectItem value="2weeks">Last 2 Weeks</SelectItem>
                    <SelectItem value="1month">Last 1 Month</SelectItem>
                    <SelectItem value="custom">Custom Date Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Custom Date Range */}
              {timePeriod === 'custom' && (
                <div className="flex gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">From</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-[160px] justify-start text-left font-normal px-4">
                          <CalendarDays className="mr-2 h-4 w-4" />
                          {customDateRange.from ? format(customDateRange.from, 'MMM dd, yyyy') : 'Pick date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={customDateRange.from}
                          onSelect={(date) => {
                            setCustomDateRange(prev => ({ ...prev, from: date }));
                            setIsReportGenerated(false);
                          }}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">To</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-[160px] justify-start text-left font-normal px-4">
                          <CalendarDays className="mr-2 h-4 w-4" />
                          {customDateRange.to ? format(customDateRange.to, 'MMM dd, yyyy') : 'Pick date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={customDateRange.to}
                          onSelect={(date) => {
                            setCustomDateRange(prev => ({ ...prev, to: date }));
                            setIsReportGenerated(false);
                          }}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              )}

              {/* Generate Button */}
              <Button onClick={handleGenerateReport} className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Generate Report
              </Button>

              {/* Export Button */}
              {isReportGenerated && groupedData.length > 0 && (
                <Button variant="outline" onClick={handleExportPDF} className="gap-2">
                  <FileDown className="h-4 w-4" />
                  Export as PDF
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results Table */}
        {isReportGenerated && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Performance Results</CardTitle>
                  <CardDescription>
                    {getTimePeriodLabel()} • {groupedData.reduce((acc, emp) => acc + emp.tasks.length, 0)} tasks across {groupedData.length} employees
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {groupedData.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <BarChart3 className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium text-foreground">No tasks found</h3>
                  <p className="text-sm text-muted-foreground">
                    No tasks were assigned during the selected time period
                  </p>
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-semibold w-[180px]">Employee Name</TableHead>
                        <TableHead className="font-semibold">Task Title</TableHead>
                        <TableHead className="font-semibold">Project</TableHead>
                        <TableHead className="font-semibold w-[110px]">Assigned Date</TableHead>
                        <TableHead className="font-semibold w-[110px]">Deadline</TableHead>
                        <TableHead className="font-semibold w-[120px]">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {groupedData.map((employee, empIndex) => (
                        employee.tasks.map((item, taskIndex) => {
                          const isOverdue = getOverdueStatus(item.task);
                          const statusInfo = isOverdue 
                            ? { label: 'Overdue', className: 'bg-destructive/15 text-destructive border-destructive/30' }
                            : statusConfig[item.task.status];

                          return (
                            <TableRow 
                              key={item.task.id}
                              className={cn(
                                'transition-colors',
                                taskIndex === employee.tasks.length - 1 && empIndex < groupedData.length - 1 
                                  && 'border-b-2 border-b-border'
                              )}
                            >
                              {/* Employee Name - only show for first task of each employee */}
                              <TableCell className={cn(
                                "font-medium",
                                taskIndex > 0 && "text-transparent select-none"
                              )}>
                                {taskIndex === 0 ? employee.employeeName : employee.employeeName}
                              </TableCell>
                              <TableCell className="max-w-[200px] truncate">
                                {item.task.title}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {item.projectName}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {format(parseISO(item.task.createdAt), 'MMM dd, yyyy')}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {item.task.dueDate 
                                  ? format(parseISO(item.task.dueDate), 'MMM dd, yyyy')
                                  : '—'
                                }
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant="outline"
                                  className={cn("font-medium", statusInfo.className)}
                                >
                                  {statusInfo.label}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
