const assert = require('node:assert/strict');
const test = require('node:test');
const { parseCellValue, formatCellValue } = require('../services/excell/excell-hierarchical.service');

const timeColumn = { type: 'time' };

test('imports Excel time fractions as SQL time strings', () => {
    assert.equal(parseCellValue(0.5, timeColumn), '12:00:00');
    assert.equal(parseCellValue(0.375, timeColumn), '09:00:00');
});

test('normalizes text and Date time values for SQL', () => {
    assert.equal(parseCellValue('2:05 PM', timeColumn), '14:05:00');
    assert.equal(parseCellValue('09:15:30.2500', timeColumn), '09:15:30.25');
    assert.equal(parseCellValue(new Date('2024-01-01T09:15:30.125Z'), timeColumn), '09:15:30.125');
});

test('exports database Date time values as timezone-independent time strings', () => {
    assert.equal(formatCellValue(new Date('1970-01-01T00:00:00.000Z'), timeColumn), '00:00:00');
    assert.equal(formatCellValue(new Date('1970-01-01T09:15:30.125Z'), timeColumn), '09:15:30.125');
    assert.equal(formatCellValue('00:00:00', timeColumn), '00:00:00');
});

test('rejects invalid time values instead of sending them to SQL', () => {
    assert.throws(() => parseCellValue(1, timeColumn), /Invalid Excel time value/);
    assert.throws(() => parseCellValue('25:00:00', timeColumn), /Invalid time value/);
    assert.throws(() => parseCellValue(new Date('invalid'), timeColumn), /Invalid time value/);
});
