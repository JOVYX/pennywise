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
    <div className="px-3.5 py-2.5 rounded-2xl bg-amber-400/[0.06] border border-amber-400/15 flex items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
        <div className="min-w-0">
          <span className="text-xs font-medium text-amber-200 block truncate">
            Back up your data
          </span>
          <span className="text-[11px] text-slate-400 block truncate">
            {backupText}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={isExporting}
          onClick={handleExportBackup}
          className="px-2.5 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 text-[11px] font-medium flex items-center gap-1 transition-colors"
        >
          <Download className="w-3 h-3" />
          <span>{isExporting ? 'Saving...' : 'Export JSON Backup'}</span>
        </button>

        <button
          type="button"
          aria-label="Dismiss backup warning"
          onClick={() => setIsDismissed(true)}
          className="text-slate-500 hover:text-slate-300 p-1 rounded-lg transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
