'use client';

import { useState, useMemo, useTransition } from 'react';
import { Lead, VerificationStatus } from '@/lib/types';
import { LeadTable } from '@/components/app/lead-table';
import { LeadTableToolbar } from '@/components/app/lead-table-toolbar';
import { AddLeadDialog } from '@/components/app/add-lead-dialog';
import { FindLeadsDialog } from '@/components/app/find-leads-dialog';
import { prioritizeLeadsAction, verifyLeadAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { exportToCsv } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

const initialLeads: Lead[] = [
    {
        id: '1',
        companyName: 'Microfinance India Group',
        callingNo: '+91-11-49533555',
        emailId: 'contact@examplefinance.in',
        address: '123 Business Avenue, New Delhi, Delhi 110001',
        location: 'India',
        verificationStatus: 'Unverified',
        verificationReason: '',
        priorityScore: 0,
        priorityReason: '',
      },
      {
        id: '2',
        companyName: 'Sahara India Pariwar',
        callingNo: '+91-522-2304201',
        emailId: 'info@sahara.in',
        address: 'Sahara India Bhawan, 1, Kapoorthala Complex, Lucknow, Uttar Pradesh 226024',
        location: 'Uttar Pradesh',
        verificationStatus: 'Unverified',
        verificationReason: '',
        priorityScore: 0,
        priorityReason: '',
      },
      {
        id: '3',
        companyName: 'Rajasthan Financial Corporation',
        callingNo: '+91-141-2740721',
        emailId: 'rfc@rajasthan.gov.in',
        address: 'Udyog Bhawan, Tilak Marg, C-Scheme, Jaipur, Rajasthan 302005',
        location: 'Rajasthan',
        verificationStatus: 'Unverified',
        verificationReason: '',
        priorityScore: 0,
        priorityReason: '',
      },
];

export default function DashboardClient() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState<string[]>([]);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const handleAddLead = async (newLeadData: Omit<Lead, 'id' | 'verificationStatus' | 'verificationReason' | 'priorityScore' | 'priorityReason'>) => {
    const newLead: Lead = {
      ...newLeadData,
      id: uuidv4(),
      verificationStatus: 'Verifying...',
      verificationReason: '',
      priorityScore: 0,
      priorityReason: '',
    };
    setLeads(prev => [newLead, ...prev]);

    const result = await verifyLeadAction(newLead);
    setLeads(prev =>
      prev.map(l =>
        l.id === newLead.id
          ? { ...l, verificationStatus: result.data.status, verificationReason: result.data.reason }
          : l
      )
    );
    toast({ title: 'Lead Added', description: `Verification status: ${result.data.status}` });
  };
  
  const handleAddFoundLeads = (foundLeads: any[], region: string) => {
    const newLeads: Lead[] = foundLeads.map(fl => ({
      ...fl,
      id: uuidv4(),
      location: region,
      verificationStatus: 'Unverified',
      verificationReason: '',
      priorityScore: 0,
      priorityReason: '',
    }));
    setLeads(prev => [...newLeads, ...prev]);
    toast({ title: `${newLeads.length} leads added`, description: "You can now verify and prioritize them."});
  };

  const handleDeleteLead = (id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
    toast({ title: 'Lead Deleted', variant: 'destructive' });
  };

  const handlePrioritizeLeads = () => {
    startTransition(async () => {
      const result = await prioritizeLeadsAction(leads);
      if (result.success && result.data) {
        setLeads(result.data);
        toast({
          title: 'Prioritization Complete',
          description: 'Leads have been scored and sorted.',
        });
      } else {
        toast({
          title: 'Prioritization Failed',
          description: result.error,
          variant: 'destructive',
        });
      }
    });
  };

  const handleExport = () => {
    const dataToExport = filteredLeads.map(({ id, ...rest }) => rest);
    exportToCsv('leads.csv', dataToExport);
    toast({ title: 'Export Successful', description: 'Leads have been exported to CSV.' });
  };

  const filteredLeads = useMemo(() => {
    return leads
      .filter(lead => {
        const searchLower = search.toLowerCase();
        return (
          lead.companyName.toLowerCase().includes(searchLower) ||
          lead.emailId.toLowerCase().includes(searchLower) ||
          lead.address.toLowerCase().includes(searchLower)
        );
      })
      .filter(lead => {
        return locationFilter.length === 0 || locationFilter.includes(lead.location);
      })
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [leads, search, locationFilter]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-4 md:p-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
        <div className="ml-auto flex items-center gap-2">
          <AddLeadDialog onAddLead={handleAddLead} />
          <FindLeadsDialog onAddLeads={handleAddFoundLeads} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 overflow-auto rounded-lg border bg-card shadow-sm">
        <LeadTableToolbar
          search={search}
          setSearch={setSearch}
          locationFilter={locationFilter}
          setLocationFilter={setLocationFilter}
          onPrioritize={handlePrioritizeLeads}
          onExport={handleExport}
          isPrioritizing={isPending}
        />
        <LeadTable leads={filteredLeads} onDeleteLead={handleDeleteLead} />
      </div>
    </div>
  );
}
