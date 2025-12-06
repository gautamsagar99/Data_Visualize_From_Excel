import * as XLSX from 'xlsx';
import { DataSet, DataRow, ColumnInfo } from '../types';

export const parseFile = async (file: File): Promise<DataSet> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: null }) as DataRow[];

        if (!jsonData || jsonData.length === 0) {
          reject(new Error("File appears to be empty or invalid."));
          return;
        }

        const columns = Object.keys(jsonData[0]);
        
        // Analyze column types
        const columnInfo: ColumnInfo[] = columns.map(col => {
           // Simple type detection based on first non-null value
           const firstVal = jsonData.find(row => row[col] !== null && row[col] !== undefined)?.[col];
           let type: ColumnInfo['type'] = 'string';
           
           if (typeof firstVal === 'number') type = 'number';
           else if (typeof firstVal === 'boolean') type = 'boolean';
           else if (firstVal && !isNaN(Date.parse(String(firstVal)))) type = 'date';

           // Count unique values for potential categorical data
           const uniqueValues = new Set(jsonData.map(r => r[col])).size;

           return { name: col, type, uniqueValues };
        });

        resolve({
          fileName: file.name,
          columns,
          data: jsonData,
          columnInfo
        });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);

    // Read based on extension (rough check) but binary works for most
    reader.readAsBinaryString(file);
  });
};

export const sampleDataForAI = (dataset: DataSet, limit: number): any => {
    // We send metadata + a sample of rows
    return {
        fileName: dataset.fileName,
        totalRows: dataset.data.length,
        columns: dataset.columnInfo,
        sampleRows: dataset.data.slice(0, limit)
    };
};

export const exportToExcel = (dataset: DataSet) => {
    const ws = XLSX.utils.json_to_sheet(dataset.data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cleaned Data");
    
    // Generate filename with timestamp
    const date = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `Cleaned_${dataset.fileName}_${date}.xlsx`);
};