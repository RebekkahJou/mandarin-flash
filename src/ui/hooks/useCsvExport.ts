import type { WordList } from '../../domain/wordList';
import { buildWordListCsv, csvFileNameForList } from '../../services/csvExport';
import { useAppServices } from '../AppServicesContext';
import { choose, showMessage } from '../confirm';
import { canSaveCsvToDevice, saveCsvFile, shareCsvFile } from '../csvFiles';

enum ExportDestination {
  Phone = 'phone',
  Share = 'share',
}

const EXPORT_CHOICES = [
  { label: 'Save to phone', value: ExportDestination.Phone },
  { label: 'Share', value: ExportDestination.Share },
];

const EXPORT_CHOICE_TITLE = 'Export word list';
const EXPORT_CHOICE_MESSAGE =
  'Save the CSV file on this phone (for example in Downloads), or share it with another app.';
const SAVED_TITLE = 'Word list saved';
const SAVED_MESSAGE = 'The CSV file is saved where you chose.';
const SAVE_FAILED_TITLE = 'Couldn’t save the file';
const SAVE_FAILED_MESSAGE = 'The file could not be saved there. Try another place, or share it.';

/** Exports a word list as CSV, saved on the phone or shared, as the user chooses. */
export function useCsvExport() {
  const { languageBundle } = useAppServices();

  const askDestination = async () => {
    if (!canSaveCsvToDevice) return ExportDestination.Share;
    return choose(EXPORT_CHOICE_TITLE, EXPORT_CHOICE_MESSAGE, EXPORT_CHOICES);
  };

  const saveToPhone = async (fileName: string, csvText: string) => {
    try {
      if (await saveCsvFile(fileName, csvText)) showMessage(SAVED_TITLE, SAVED_MESSAGE);
    } catch {
      showMessage(SAVE_FAILED_TITLE, SAVE_FAILED_MESSAGE);
    }
  };

  const exportCsv = async (list: WordList) => {
    const destination = await askDestination();
    if (destination === null) return;
    const fileName = csvFileNameForList(list.name);
    const csvText = buildWordListCsv(list.words, languageBundle);
    if (destination === ExportDestination.Phone) await saveToPhone(fileName, csvText);
    else await shareCsvFile(fileName, csvText);
  };

  return exportCsv;
}
