"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Upload, Download, FileSpreadsheet } from "lucide-react";
import Papa from "papaparse";

export function ImportExportWizard() {
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      trimHeaders: true,
      transform: (value) => value.trim(),
      complete: async (results) => {
        try {
          const { smartImportAction } = await import("@/app/actions/import");
          const res = await smartImportAction(results.data);
          
          if (res.success) {
            if (res.contactCount === 0 && res.companyCount === 0) {
              const debug = res.debug;
              alert(`Import Finished with 0 records.\n\nDebug Info:\n- Records found: ${debug?.recordCount}\n- First record keys: ${JSON.stringify(debug?.firstKeys)}\n- Sample Errors: ${JSON.stringify(debug?.errors)}\n\nPossible issue: The CSV format might be problematic, or data is missing required fields.`);
            } else {
              alert(`Smart Import Successful!\n\nProcessed:\n- ${res.contactCount} Contacts\n- ${res.companyCount} Companies\n\nRelationships have been automatically linked.`);
            }
          } else {
            alert(`Import Failed: ${res.error}\n\nProcessed so far:\n- ${res.contactCount || 0} Contacts\n- ${res.companyCount || 0} Companies`);
          }
        } catch (err: any) {
          alert(`Import Error: ${err.message}`);
        } finally {
          setIsImporting(false);
          // Reset input
          e.target.value = "";
        }
      },
      error: (error) => {
        setIsImporting(false);
        alert(`Parsing Failed: ${error.message}`);
      }
    });
  };

  const handleExport = async (entity: string) => {
    setIsExporting(true);
    try {
      // Simulate API fetch
      await new Promise(r => setTimeout(r, 1500));
      
      const mockData = [
        { id: "1", name: "Acme Corp", industry: "Tech" },
        { id: "2", name: "Global Systems", industry: "Manufacturing" }
      ];
      
      const csv = Papa.unparse(mockData);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${entity}-export-${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      alert(`Export Complete. Downloaded ${entity} records.`);
    } catch (error: any) {
      alert(`Export Failed: ${error.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" /> Import Data
          </CardTitle>
          <p className="text-sm text-muted-foreground">Upload CSV files to bulk create records.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-center space-y-3 relative group hover:bg-muted/50 transition-colors">
            <input 
              type="file" 
              accept=".csv" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleImport}
              disabled={isImporting}
            />
            {isImporting ? (
              <Loader2 className="h-8 w-8 text-muted-foreground animate-spin" />
            ) : (
              <FileSpreadsheet className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
            )}
            <div>
              <p className="font-medium text-sm">Click to select or drag and drop</p>
              <p className="text-xs text-muted-foreground">CSV files only (max 5MB)</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" /> Export Data
          </CardTitle>
          <p className="text-sm text-muted-foreground">Download your records as CSV files.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3">
            <Button variant="outline" className="justify-start w-full" onClick={() => handleExport('contacts')} disabled={isExporting}>
              <Download className="mr-2 h-4 w-4" /> Export Contacts
            </Button>
            <Button variant="outline" className="justify-start w-full" onClick={() => handleExport('companies')} disabled={isExporting}>
              <Download className="mr-2 h-4 w-4" /> Export Companies
            </Button>
            <Button variant="outline" className="justify-start w-full" onClick={() => handleExport('deals')} disabled={isExporting}>
              <Download className="mr-2 h-4 w-4" /> Export Deals
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
