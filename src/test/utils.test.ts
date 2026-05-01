import { describe, it, expect } from 'vitest';
import { formatElectionMessage } from '../lib/utils';

describe('formatElectionMessage utility', () => {
  it('converts **bold** markdown to <strong> HTML', () => {
    expect(formatElectionMessage('The **EVM** is secure.')).toBe('The <strong>EVM</strong> is secure.');
  });

  it('converts *italic* markdown to <em> HTML', () => {
    expect(formatElectionMessage('Read *Article 324*.')).toBe('Read <em>Article 324</em>.');
  });

  it('converts newline characters to <br/> tags', () => {
    expect(formatElectionMessage('Step 1\nStep 2')).toBe('Step 1<br/>Step 2');
  });

  it('converts markdown links to HTML anchor tags with security attributes', () => {
    const result = formatElectionMessage('[ECI Website](https://eci.gov.in)');
    expect(result).toBe('<a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer">ECI Website</a>');
  });

  it('handles empty string input without errors', () => {
    expect(formatElectionMessage('')).toBe('');
  });

  it('returns plain text unchanged when no markdown is present', () => {
    expect(formatElectionMessage('Just plain text about elections.')).toBe('Just plain text about elections.');
  });

  it('handles multiple bold markers in one string', () => {
    const result = formatElectionMessage('**EVM** and **VVPAT** are used in Indian elections.');
    expect(result).toBe('<strong>EVM</strong> and <strong>VVPAT</strong> are used in Indian elections.');
  });

  it('handles combined bold and newlines', () => {
    const result = formatElectionMessage('**Step 1**\n**Step 2**');
    expect(result).toBe('<strong>Step 1</strong><br/><strong>Step 2</strong>');
  });
});
