#!/usr/bin/env python3
"""
Fuzzy Last-Deploy Solidity Security Checker
- Analizza un singolo file Solidity (per default il flattened) e rileva pattern a rischio.
- Heuristics: delegatecall, low-level call, tx.origin, selfdestruct, assembly,
  reentrancy risk (external call senza nonReentrant), access control mancante,
  uso Pausable/whenNotPaused, uso ReentrancyGuard, block.timestamp/number,
  randomness debole (keccak256 con timestamp/blockhash), funzioni critiche senza eventi.

Usage:
  python3 fuzzy_check_last_deploy.py [path_to_sol_file] [output_report.txt]
Defaults:
  path_to_sol_file = ./flat_LHILecceNFTUpgradeable.sol

Note: è un'analisi fuzzy/euristica, non sostituisce un audit.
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

DEFAULT_FILE = os.path.abspath(os.path.join(os.path.dirname(__file__), 'flat_LHILecceNFTUpgradeable.sol'))

SEVERITY_ORDER = ['CRITICAL', 'WARNING', 'NOTICE', 'OK']

# Simple helpers
RE_FUNC_START = re.compile(r"function\s+(\w+)\s*\(([^)]*)\)\s*([^;{]*)\{")

DANGEROUS_PATTERNS = [
    (r"\.delegatecall\s*\(", 'delegatecall usage', 'CRITICAL'),
    (r"\btx\.origin\b", 'tx.origin usage', 'CRITICAL'),
    (r"\bselfdestruct\b|\bsuicide\b", 'selfdestruct/suicide usage', 'CRITICAL'),
    (r"\bassembly\b", 'inline assembly usage', 'WARNING'),
    # drop generic .call detection; handled at function level to consider nonReentrant
    (r"\.send\s*\(", 'send() usage', 'WARNING'),
    (r"\.transfer\s*\(", 'transfer() usage', 'WARNING'),
    (r"block\.timestamp|block\.number", 'block time/number usage', 'NOTICE'),
    # non-greedy within keccak256 parentheses to avoid cross-line false positives
    (r"keccak256\s*\([^)]*(blockhash|block\.timestamp)[^)]*\)", 'weak randomness source', 'WARNING'),
]

CRITICAL_NAMES = [
    'mint', 'mintBatch', 'burn', 'pause', 'unpause', 'rescue', 'set', 'transferOwnership', 'initialize'
]

ACCESS_MODIFIERS = ['onlyOwner', 'onlyRole', 'whenNotPaused', 'initializer', 'reinitializer', 'onlyInitializing']
SAFETY_MODIFIERS = ['nonReentrant']

EVENT_HINT = re.compile(r"\bemit\b\s+[A-Za-z_][A-Za-z0-9_]*")


def read_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()


def iter_functions(code):
    """Yield dicts for each function with name, params, modifiers, body, start_line."""
    results = []
    for m in RE_FUNC_START.finditer(code):
        name = m.group(1)
        params = m.group(2)
        modsig = m.group(3)  # visibility/modifiers/returns spec until '{'
        # start just AFTER the opening '{' so we don't skew brace depth
        start = m.end()
        # find matching closing brace for body
        depth = 1
        i = start
        while i < len(code) and depth > 0:
            if code[i] == '{':
                depth += 1
            elif code[i] == '}':
                depth -= 1
            i += 1
        # function body is everything between the braces, excluding the closing '}'
        body = code[start:i-1]
        start_line = code[:m.start()].count('\n') + 1
        results.append({
            'name': name,
            'params': params,
            'modsig': modsig,
            'body': body,
            'start_line': start_line,
        })
    return results


def has_any(text, keywords):
    return any(k in text for k in keywords)


def scan_file(path):
    report = defaultdict(list)
    full = read_file(path)

    # Limit analysis to user's contract region in flattened file to filter out OZ libs
    anchor = 'contract LHILecceNFTUpgradeable'
    idx = full.find(anchor)
    if idx != -1:
        code = full[idx:]
        base_line = full[:idx].count('\n') + 1
    else:
        code = full
        base_line = 0

    # Global checks (on full file)
    spdx = len(re.findall(r"SPDX-License-Identifier", full))
    if spdx > 1:
        report['NOTICE'].append((1, f"Multiple SPDX headers found: {spdx}"))
    elif spdx == 0:
        report['WARNING'].append((1, "Missing SPDX-License-Identifier header"))

    pragmas = re.findall(r"^\s*pragma\s+solidity\s+[^;]+;", full, flags=re.MULTILINE)
    if len(pragmas) > 1:
        report['NOTICE'].append((1, f"Multiple pragma solidity statements: {len(pragmas)}"))

    # Dangerous patterns (only in user code slice)
    for pat, desc, sev in DANGEROUS_PATTERNS:
        for m in re.finditer(pat, code, flags=re.IGNORECASE | re.DOTALL):
            line = base_line + code[:m.start()].count('\n') + 1
            report[sev].append((line, desc))

    # Indicators
    using_pausable = 'Pausable' in code
    using_reentrancy = 'ReentrancyGuard' in code

    # Function-level analysis
    funcs = iter_functions(code)
    for fn in funcs:
        sig = fn['modsig']
        name = fn['name']
        body = fn['body']
        start_line = base_line + fn['start_line']
        visibility = 'external' if 'external' in sig else ('public' if 'public' in sig else '')
        state_mut = (("view" not in sig) and ("pure" not in sig))

        # Access control checks
        if visibility and state_mut:
            if any(n.lower() in name.lower() for n in CRITICAL_NAMES):
                if not has_any(sig, ACCESS_MODIFIERS):
                    report['WARNING'].append((start_line, f"Function {name}: missing access-control modifier (onlyOwner/onlyRole/whenNotPaused)"))
            if re.search(r"[^=!<>]=[^=]", body):
                if not has_any(sig, ACCESS_MODIFIERS):
                    report['WARNING'].append((start_line, f"Function {name}: potential state change without access-control modifier"))

        # Reentrancy heuristic
        if re.search(r"\.call\s*\(", body) and state_mut and visibility:
            if not has_any(sig, SAFETY_MODIFIERS):
                report['WARNING'].append((start_line, f"Function {name}: low-level call without nonReentrant"))

        # Pausable recommendation
        if using_pausable and visibility and state_mut:
            if 'whenNotPaused' not in sig and name not in ('pause', 'unpause'):
                report['NOTICE'].append((start_line, f"Function {name}: consider whenNotPaused guard"))

        # Events on critical actions (suppress when OZ/ERC1155 already emit internally)
        if any(n.lower() in name.lower() for n in ['mint', 'burn', 'rescue', 'set', 'pause', 'unpause']):
            emits_internally = (
                ('pause' in name and '_pause' in body) or
                ('unpause' in name and '_unpause' in body) or
                (('mint' in name or 'burn' in name) and (
                    '_mint' in body or '_mintBatch' in body or '_burn' in body
                ))
            )
            if not emits_internally and not EVENT_HINT.search(body):
                report['NOTICE'].append((start_line, f"Function {name}: no event emitted"))

    return report


def format_report(report, colored_output=True):
    lines = []
    for sev in SEVERITY_ORDER:
        findings = sorted(report.get(sev, []), key=lambda x: x[0])
        if not findings:
            continue
        header = f"== {sev} ({len(findings)}) =="
        lines.append(colored(header, 'red' if sev == 'CRITICAL' else 'yellow' if sev == 'WARNING' else 'cyan') if colored_output else header)
        for ln, msg in findings:
            lines.append(f"  L{ln:>5}: {msg}")
        lines.append("")
    if not lines:
        lines.append("No issues found.")
    return "\n".join(lines)


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_FILE
    out_path = sys.argv[2] if len(sys.argv) > 2 else None
    if not os.path.isfile(path):
        print(f"Input file not found: {path}")
        sys.exit(1)

    report = scan_file(path)
    text = format_report(report, colored_output=True)
    print(text)

    if out_path:
        try:
            with open(out_path, 'w', encoding='utf-8') as f:
                f.write(format_report(report, colored_output=False))
            print(colored(f"\nReport written to: {out_path}", 'green'))
        except Exception as e:
            print(f"Failed to write report to {out_path}: {e}")


if __name__ == '__main__':
    main()
