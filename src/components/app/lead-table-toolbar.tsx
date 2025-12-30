'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Download, Filter, Loader2, Search, Sparkles } from 'lucide-react';
import { PRIORITIZED_REGIONS } from '@/lib/types';
import type { Dispatch, SetStateAction } from 'react';

interface LeadTableToolbarProps {
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
  locationFilter: string[];
  setLocationFilter: Dispatch<SetStateAction<string[]>>;
  onPrioritize: () => void;
  onExport: () => void;
  isPrioritizing: boolean;
}

export function LeadTableToolbar({
  search,
  setSearch,
  locationFilter,
  setLocationFilter,
  onPrioritize,
  onExport,
  isPrioritizing
}: LeadTableToolbarProps) {

  const handleLocationFilterChange = (location: string) => {
    setLocationFilter(prev =>
      prev.includes(location)
        ? prev.filter(l => l !== location)
        : [...prev, location]
    );
  };

  return (
    <div className="flex items-center justify-between gap-2 border-b p-4">
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search leads..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Filter className="mr-2" />
              Location
              {locationFilter.length > 0 && (
                <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {locationFilter.length}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Filter by Location</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {PRIORITIZED_REGIONS.map(region => (
              <DropdownMenuCheckboxItem
                key={region}
                checked={locationFilter.includes(region)}
                onCheckedChange={() => handleLocationFilterChange(region)}
              >
                {region}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button onClick={onPrioritize} disabled={isPrioritizing}>
          {isPrioritizing ? <Loader2 className="mr-2 animate-spin" /> : <Sparkles className="mr-2" />}
          Prioritize
        </Button>
        <Button variant="outline" onClick={onExport}>
          <Download className="mr-2" />
          Export
        </Button>
      </div>
    </div>
  );
}
