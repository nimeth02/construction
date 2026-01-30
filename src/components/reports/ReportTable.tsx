import { useState, useMemo } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface TaskReportData {
  id: string;
  employeeName: string;
  taskTitle: string;
  project: string;
  assignedDate: Date;
  deadline: Date;
  status: 'pending' | 'in_progress' | 'done' | 'overdue';
}

interface ReportTableProps {
  data: TaskReportData[];
  isLoading: boolean;
}

const statusConfig = {
  pending: { 
    label: 'Pending', 
    className: 'bg-status-pending/20 text-status-pending border-status-pending/30',
    dotColor: 'bg-status-pending'
  },
  in_progress: { 
    label: 'In Progress', 
    className: 'bg-status-in-progress/20 text-status-in-progress border-status-in-progress/30',
    dotColor: 'bg-status-in-progress'
  },
  done: { 
    label: 'Completed', 
    className: 'bg-status-done/20 text-status-done border-status-done/30',
    dotColor: 'bg-status-done'
  },
  overdue: { 
    label: 'Overdue', 
    className: 'bg-destructive/20 text-destructive border-destructive/30',
    dotColor: 'bg-destructive'
  },
};

interface GroupedTask {
  employeeName: string;
  tasks: TaskReportData[];
}

export function ReportTable({ data, isLoading }: ReportTableProps) {
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Group tasks by employee name
  const groupedData = useMemo(() => {
    const sortedData = [...data].sort((a, b) => {
      const comparison = new Date(a.assignedDate).getTime() - new Date(b.assignedDate).getTime();
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    const groups: GroupedTask[] = [];
    const employeeMap = new Map<string, TaskReportData[]>();

    sortedData.forEach(task => {
      if (!employeeMap.has(task.employeeName)) {
        employeeMap.set(task.employeeName, []);
      }
      employeeMap.get(task.employeeName)!.push(task);
    });

    employeeMap.forEach((tasks, employeeName) => {
      groups.push({ employeeName, tasks });
    });

    return groups;
  }, [data, sortOrder]);

  const toggleSort = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3 text-muted-foreground">Loading report data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <p className="text-lg font-medium">No tasks found</p>
            <p className="text-sm mt-1">Try adjusting your filter criteria or select a different time period.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Task Performance Results</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-auto max-h-[500px]">
          <Table>
            <TableHeader className="sticky top-0 bg-background z-10">
              <TableRow>
                <TableHead className="font-semibold w-[180px]">Employee Name</TableHead>
                <TableHead className="font-semibold">Task Title</TableHead>
                <TableHead className="font-semibold">Project</TableHead>
                <TableHead className="font-semibold">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={toggleSort}
                    className="h-auto p-0 font-semibold hover:bg-transparent"
                  >
                    Assigned Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="font-semibold">Deadline</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groupedData.map((group, groupIndex) => (
                group.tasks.map((task, taskIndex) => {
                  const config = statusConfig[task.status];
                  const isFirstInGroup = taskIndex === 0;
                  const isLastInGroup = taskIndex === group.tasks.length - 1;
                  const isLastGroup = groupIndex === groupedData.length - 1;
                  
                  return (
                    <TableRow 
                      key={task.id}
                      className={cn(
                        isLastInGroup && !isLastGroup && 'border-b-2 border-border/80'
                      )}
                    >
                      <TableCell 
                        className={cn(
                          "font-medium align-top",
                          !isFirstInGroup && "border-t-0"
                        )}
                      >
                        {isFirstInGroup ? (
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                              {group.employeeName.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span>{group.employeeName}</span>
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>{task.taskTitle}</TableCell>
                      <TableCell>{task.project}</TableCell>
                      <TableCell>{format(new Date(task.assignedDate), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>{format(new Date(task.deadline), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn('font-medium gap-1.5', config.className)}>
                          <span className={cn('h-2 w-2 rounded-full', config.dotColor)} />
                          {config.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="text-sm text-muted-foreground mt-3">
          Showing {data.length} task{data.length !== 1 ? 's' : ''} from {groupedData.length} employee{groupedData.length !== 1 ? 's' : ''}
        </p>
      </CardContent>
    </Card>
  );
}
