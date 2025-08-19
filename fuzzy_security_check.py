#!/usr/bin/env python3
"""
Fuzzy Security Checker for Hardhat Solidity Projects
- Controlla pattern sospetti, funzioni critiche, ruoli, fallback, uso di delegatecall/call, require/assert, e altro.
- Evidenzia potenziali rischi e best practice mancanti.
- Output colorato e fuzzy (tollerante a piccole variazioni di sintassi).

Usage:
    python3 fuzzy_security_check.py [path_to_project]

"""
import os
import re
import sys
from collections import defaultdict

try:
    from termcolor import colored
except ImportError:
    def colored(text, color):
        return text

# Fuzzy patterns (tolleranti a spazi, commenti, varianti)
PATTERNS = [
    (r'onlyOwner|onlyRole', 'Controllo accesso (onlyOwner/onlyRole)', 'OK', 'green'),
    (r'call\s*\(', 'Uso di call (potenziale rischio reentrancy)', 'ATTENZIONE', 'yellow'),
    (r'delegatecall', 'Uso di delegatecall (rischio elevato)', 'PERICOLO', 'red'),
    (r'assert\s*\(', 'Uso di assert (potenziale DoS)', 'ATTENZIONE', 'yellow'),
    (r'fallback\s*\(', 'Fallback function presente', 'INFO', 'cyan'),
    (r'constructor\s*\(', 'Constructor presente (non upgradeable?)', 'INFO', 'cyan'),
    (r'public\s+.*function', 'Funzione public', 'INFO', 'cyan'),
    (r'external\s+.*function', 'Funzione external', 'INFO', 'cyan'),
    (r'private\s+.*function', 'Funzione private', 'INFO', 'cyan'),
    (r'internal\s+.*function', 'Funzione internal', 'INFO', 'cyan'),
    (r'\btx.origin\b', 'Uso di tx.origin (rischio phishing)', 'PERICOLO', 'red'),
    (r'block\.timestamp', 'Uso di block.timestamp', 'INFO', 'cyan'),
    (r'block\.number', 'Uso di block.number', 'INFO', 'cyan'),
    (r'\bselfdestruct\b', 'Uso di selfdestruct', 'PERICOLO', 'red'),
    (r'\btransfer\s*\(', 'Uso di transfer (potenziale DoS)', 'ATTENZIONE', 'yellow'),
    (r'\bsend\s*\(', 'Uso di send (potenziale DoS)', 'ATTENZIONE', 'yellow'),
    (r'\bowner\b', 'Variabile owner', 'INFO', 'cyan'),
    (r'\bPausable\b', 'Uso di Pausable', 'OK', 'green'),
    (r'\bReentrancyGuard\b', 'Uso di ReentrancyGuard', 'OK', 'green'),
    (r'\bupgradeable\b', 'Pattern upgradeable', 'INFO', 'cyan'),
    (r'\bemit\b', 'Uso di eventi (emit)', 'INFO', 'cyan'),
    (r'\brequire\s*\(', 'Uso di require', 'OK', 'green'),
]


def scan_file(filepath):
    results = defaultdict(list)
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            code = f.read()
    except Exception as e:
        print(f"Errore lettura {filepath}: {e}")
        return results
    for pattern, desc, level, color in PATTERNS:
        for m in re.finditer(pattern, code, re.IGNORECASE):
            line = code[:m.start()].count('\n') + 1
            snippet = code.split('\n')[line-1].strip()
            results[level].append((desc, line, snippet, color))
    return results

def scan_project(root, output_file=None):
    output_lines = []
    output_lines.append(f"\n== Fuzzy Security Scan: {root} ==\n")
    for dirpath, _, files in os.walk(root):
        for file in files:
            if file.endswith('.sol'):
                path = os.path.join(dirpath, file)
                output_lines.append(f"\n--- {path} ---")
                results = scan_file(path)
                for level in ['PERICOLO', 'ATTENZIONE', 'OK', 'INFO']:
                    for desc, line, snippet, color in results[level]:
                        output_lines.append(f"[{level}] {desc} (linea {line}): {snippet}")
    # Print to console
    for line in output_lines:
        if any(x in line for x in ['PERICOLO', 'ATTENZIONE', 'OK', 'INFO']):
            # Colorize
            if '[PERICOLO]' in line:
                print(colored(line, 'red'))
            elif '[ATTENZIONE]' in line:
                print(colored(line, 'yellow'))
            elif '[OK]' in line:
                print(colored(line, 'green'))
            elif '[INFO]' in line:
                print(colored(line, 'cyan'))
            else:
                print(line)
        else:
            print(colored(line, 'magenta'))
    # Write to file if requested
    if output_file:
        with open(output_file, 'w', encoding='utf-8') as f:
            for line in output_lines:
                f.write(line + '\n')

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 fuzzy_security_check.py [path_to_project] [output_file.txt]")
        sys.exit(1)
    output_file = sys.argv[2] if len(sys.argv) > 2 else None
    scan_project(sys.argv[1], output_file)
