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
    <div className="py-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <div className="min-w-0">
          <span className="text-xs font-semibold text-[#111827] dark:text-white block truncate">
            Back up your data
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400 block truncate">
            {backupText}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={isExporting}
          onClick={handleExportBackup}
          className="px-3 py-1.5 rounded-full bg-[#F3F4F6] dark:bg-[#161B22] hover:bg-gray-200 dark:hover:bg-[#21262D] text-[#111827] dark:text-gray-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isExporting ? 'Saving...' : 'Export JSON Backup'}</span>
        </button>

        <button
          type="button"
          aria-label="Dismiss backup warning"
          onClick={() => setIsDismissed(true)}
          className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
