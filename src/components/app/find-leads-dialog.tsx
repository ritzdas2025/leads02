'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Loader2, UserPlus } from 'lucide-react';
import { PRIORITIZED_REGIONS } from '@/lib/types';
import { useState, useTransition } from 'react';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form';
import { generateLeadsAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { ScrollArea } from '../ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';

const findLeadsSchema = z.object({
  region: z.string().min(1, 'Region is required'),
  numberOfLeads: z.coerce.number().min(1, "Please enter a number greater than 0.").max(1000, "You can generate a maximum of 1000 leads at a time."),
});

type FindLeadsFormData = z.infer<typeof findLeadsSchema>;

interface FindLeadsDialogProps {
  onAddLeads: (leads: any[], region: string) => void;
}

export function FindLeadsDialog({ onAddLeads }: FindLeadsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [foundLeads, setFoundLeads] = useState<any[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  
  const form = useForm<FindLeadsFormData>({
    resolver: zodResolver(findLeadsSchema),
    defaultValues: { region: 'India', numberOfLeads: 10 },
  });

  const onSubmit = (data: FindLeadsFormData) => {
    setFoundLeads([]);
    startTransition(async () => {
      const result = await generateLeadsAction(data.region, data.numberOfLeads);
      if (result?.success && result.data) {
        setFoundLeads(result.data);
        toast({ title: 'Leads Found!', description: `AI has found ${result.data.length} potential leads.` });
      } else {
        toast({ title: 'Error', description: result?.error || 'Failed to generate leads.', variant: 'destructive' });
      }
    });
  };
  
  const handleAddFoundLeads = () => {
    const region = form.getValues('region');
    onAddLeads(foundLeads, region);
    setFoundLeads([]);
    form.reset();
    setIsOpen(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Bot className="mr-2" />
          Find with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Find New Leads with AI</DialogTitle>
          <DialogDescription>
            Select a region and number of leads (up to 1000) to let our AI find potential leads for you.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
             <FormField
              control={form.control}
              name="region"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Region</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a region" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PRIORITIZED_REGIONS.map(region => (
                          <SelectItem key={region} value={region}>
                            {region}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
                control={form.control}
                name="numberOfLeads"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Number of Leads</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
                />
             </div>
             <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? (
                <Loader2 className="mr-2 animate-spin" />
                ) : (
                'Find Leads'
                )}
            </Button>
          </form>
        </Form>
        {foundLeads.length > 0 && (
          <div className="mt-4 space-y-4">
             <h3 className="font-medium">AI Found {foundLeads.length} Leads:</h3>
             <ScrollArea className="h-64">
                <div className="space-y-3 pr-4">
                    {foundLeads.map((lead, index) => (
                        <Card key={index} className="bg-muted/50">
                            <CardHeader className="p-4">
                                <CardTitle className="text-base">{lead.companyName}</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
                                <p>{lead.callingNo}</p>
                                <p>{lead.emailId}</p>
                                <p>{lead.address}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
             </ScrollArea>
             <DialogFooter>
                <Button onClick={handleAddFoundLeads} className="w-full">
                    <UserPlus className="mr-2" /> Add {foundLeads.length} Leads to Table
                </Button>
            </DialogFooter>
          </div>
        )}

        {isPending && foundLeads.length === 0 && (
            <div className="flex flex-col items-center justify-center p-8 gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">AI is finding leads. This may take a moment...</p>
            </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
