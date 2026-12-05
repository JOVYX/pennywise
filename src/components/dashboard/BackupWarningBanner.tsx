import React, { useState } from 'react';
import { ShieldAlert, Download, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportDatabaseToJson } from '../../db';
import { downloadOrShareFile } from '../../utils/fileExport';
import { formatBackupAge } from '../../utils/formatters';

export const BackupWarningBanner: React.FC = () => {
  const { settings, updateSettings } = useApp();
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const lastBackup = settings.lastBackupDate;
  const isOverdue = !lastBackup || (Date.now() - new Date(lastBackup).getTime()) >= 7 * 24 * 60 * 60 * 1000;

  if (!isOverdue || isDismissed) {
    return null;
  }

  const handleExportBackup = async () => {
    setIsExporting(true);
    try {
      const json = await exportDatabaseToJson();
      const filename = `pennywise-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const blob = new Blob([json], { type: 'application/json' });
      await downloadOrShareFile({
        blob,
        filename,
        mimeType: 'application/json'
      });
      await updateSettings({ lastBackupDate: new Date().toISOString() });
    } catch {
      // Gracefully handle cancellation
    } finally {
      setIsExporting(false);
    }
  };

  const backupText = lastBackup ? `Last backup was ${formatBackupAge(lastBackup)}.` : 'No backup has been created yet.';

  return (
    <div className="px-3.5 py-3 rounded-xl bg-amber-500/[0.08] border border-amber-500/20 text-amber-200">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-xs font-medium text-amber-300">
              Back up your data
            </div>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              {backupText} Save a copy to Files or iCloud so browser storage isn&apos;t cleared.
            </p>
            <div className="pt-1 flex items-center gap-3">
              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportBackup}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExporting ? 'Exporting...' : 'Export JSON Backup'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsDismissed(true)}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="Dismiss backup warning"
          onClick={() => setIsDismissed(true)}
          className="text-amber-400/60 hover:text-amber-300 p-0.5 rounded transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
