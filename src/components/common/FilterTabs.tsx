import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface FilterTabsProps {
  value: string;
  onValueChange: (value: string) => void;
  options: FilterOption[];
  className?: string;
}

export function FilterTabs({ 
  value, 
  onValueChange, 
  options, 
  className 
}: FilterTabsProps) {
  return (
    <Tabs value={value} onValueChange={onValueChange} className={className}>
      <TabsList>
        {options.map((option) => (
          <TabsTrigger key={option.value} value={option.value}>
            {option.label}
            {option.count !== undefined && ` (${option.count})`}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
