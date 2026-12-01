'use strict';

function csvCell(value) {
  let text = String(value ?? '');
  if (typeof value === 'string' && (/^[\s\uFEFF]*[=+\-@]/u.test(text) || /^[\t\r\n]/.test(text))) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

function xmlText(value) {
  return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/gu, '')
    .replace(/[&<>]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character]);
}

function crc32(bytes) {
  let checksum = 0xffffffff;
  for (const byte of bytes) {
    checksum ^= byte;
    for (let bit = 0; bit < 8; bit++) checksum = (checksum >>> 1) ^ (checksum & 1 ? 0xedb88320 : 0);
  }
  return (checksum ^ 0xffffffff) >>> 0;
}

function zipHeader(size, fields) {
  const data = new Uint8Array(size);
  const view = new DataView(data.buffer);
  for (const [offset, width, value] of fields) {
    if (width === 2) view.setUint16(offset, value, true);
    else view.setUint32(offset, value, true);
  }
  return data;
}

function zipEntries(entries) {
  const encoder = new TextEncoder();
  const files = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;

  // Store the XML parts uncompressed so the workbook works offline without a ZIP dependency.
  for (const [path, source] of entries) {
    const name = encoder.encode(path);
    const data = encoder.encode(source);
    const checksum = crc32(data);
    const local = zipHeader(30, [[0, 4, 0x04034b50], [4, 2, 20], [12, 2, 33], [14, 4, checksum], [18, 4, data.length], [22, 4, data.length], [26, 2, name.length]]);
    const central = zipHeader(46, [[0, 4, 0x02014b50], [4, 2, 20], [6, 2, 20], [14, 2, 33], [16, 4, checksum], [20, 4, data.length], [24, 4, data.length], [28, 2, name.length], [42, 4, offset]]);
    files.push(local, name, data);
    directory.push(central, name);
    offset += local.length + name.length + data.length;
    directorySize += central.length + name.length;
  }

  const end = zipHeader(22, [[0, 4, 0x06054b50], [8, 2, entries.length], [10, 2, entries.length], [12, 4, directorySize], [16, 4, offset]]);
  return new Blob([...files, ...directory, end], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

function columnName(index) {
  let name = '';
  for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26)) name = String.fromCharCode(65 + (value - 1) % 26) + name;
  return name;
}

function excelWorkbook(rows) {
  const spreadsheet = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const relationship = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const relationships = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const sheetData = rows.map((row, rowIndex) => {
    const number = rowIndex + 1;
    const cells = row.map((value, index) => {
      const ref = `${columnName(index)}${number}`;
      if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}"><v>${value}</v></c>`;
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlText(value)}</t></is></c>`;
    });
    return `<row r="${number}">${cells.join('')}</row>`;
  }).join('');

  return zipEntries([
    ['[Content_Types].xml', `${declaration}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ['_rels/.rels', `${declaration}<Relationships xmlns="${relationships}"><Relationship Id="rId1" Type="${relationship}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${declaration}<workbook xmlns="${spreadsheet}" xmlns:r="${relationship}"><bookViews><workbookView/></bookViews><sheets><sheet name="moto-i Operations" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${declaration}<Relationships xmlns="${relationships}"><Relationship Id="rId1" Type="${relationship}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', `${declaration}<worksheet xmlns="${spreadsheet}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetData>${sheetData}</sheetData></worksheet>`],
  ]);
}

function saveExport(title, format, rows) {
  let file;
  if (format === 'xlsx') file = excelWorkbook(rows);
  else if (format === 'csv') file = new Blob(['\uFEFF', rows.map((row) => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  else {
    const [headers, ...records] = rows;
    const data = records.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index]])));
    file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  }
  const url = URL.createObjectURL(file);
  const download = document.createElement('a');
  download.href = url;
  download.download = `moto-i-${title.toLowerCase().replaceAll(' ', '-')}.${format}`;
  document.body.append(download);
  download.click();
  download.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
