'use client';

import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  MoreHorizontal,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { Lead, VerificationStatus } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

interface LeadTableProps {
  leads: Lead[];
  onDeleteLead: (id: string) => void;
}

const statusConfig: Record<
  VerificationStatus,
  {
    icon: React.ElementType;
    color: 'default' | 'secondary' | 'destructive' | 'outline';
    label: string;
    className: string;
  }
> = {
  Verified: {
    icon: CheckCircle2,
    color: 'default',
    label: 'Verified',
    className: 'text-green-600',
  },
  Invalid: {
    icon: XCircle,
    color: 'destructive',
    label: 'Invalid',
    className: 'text-red-600',
  },
  Unverified: {
    icon: HelpCircle,
    color: 'secondary',
    label: 'Unverified',
    className: 'text-muted-foreground',
  },
  'Verifying...': {
    icon: Loader2,
    color: 'secondary',
    label: 'Verifying...',
    className: 'animate-spin',
  },
};

export function LeadTable({ leads, onDeleteLead }: LeadTableProps) {
  if (leads.length === 0) {
    return (
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
            No leads found.
        </div>
    );
  }
  
  return (
    <ScrollArea className="h-full">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[250px]">Company Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="text-center">Verification</TableHead>
            <TableHead className="w-[120px] text-right">Priority Score</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TooltipProvider>
            {leads.map(lead => {
              const StatusIcon = statusConfig[lead.verificationStatus].icon;
              return (
                <TableRow key={lead.id}>
                  <TableCell className="font-medium">{lead.companyName}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span>{lead.callingNo}</span>
                      <span className="text-sm text-muted-foreground">
                        {lead.emailId}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{lead.address}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{lead.location}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className={`flex items-center justify-center gap-2 ${statusConfig[lead.verificationStatus].className}`}>
                          <StatusIcon className="size-4" />
                          <span>{statusConfig[lead.verificationStatus].label}</span>
                        </div>
                      </TooltipTrigger>
                      {lead.verificationReason && <TooltipContent>{lead.verificationReason}</TooltipContent>}
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-right">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="font-mono text-lg font-semibold">{lead.priorityScore}</div>
                      </TooltipTrigger>
                      {lead.priorityReason && <TooltipContent>{lead.priorityReason}</TooltipContent>}
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => onDeleteLead(lead.id)}
                        >
                          <Trash2 className="mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TooltipProvider>
        </TableBody>
      </Table>
    </ScrollArea>
  );
}
