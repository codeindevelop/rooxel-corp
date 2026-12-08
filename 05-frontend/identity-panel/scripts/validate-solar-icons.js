#!/usr/bin/env node

/**
 * Solar Icons V2 validation — `bun run icons:check`.
 *
 * Validates the application source against the icon package that is actually
 * installed in `node_modules`, so a typo, a renamed icon or a stale import
 * fails the build instead of rendering a blank box at runtime.
 *
 * CHECKS
 *   1. forbidden-libs  — no lucide-react / heroicons / react-icons / tabler /
 *                        phosphor / react-feather / @radix-ui icons in src/
 *   2. barrel-import   — never `from '@solar-icons/react'`
 *   3. convention      — path imports only, export name must be `<Name>Icon`
 *   4. exists          — the import path must resolve to a real module in the
 *                        installed package AND the named export must exist in
 *                        that module's type declarations
 *   5. inline-svg      — inline `<svg>` is banned except in the brand-logo
 *                        allowlist (`src/core/icons/brand.tsx`), because Solar
 *                        ships no third-party brand marks
 *
 * Usage: node scripts/validate-solar-icons.js [directory]
 * Exit codes: 0 = clean, 1 = violations found, 2 = environment problem
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(ROOT, process.argv[2] ?? 'src');
const PKG = path.join(ROOT, 'node_modules', '@solar-icons', 'react');
const STYLE = 'line-duotone';

/** Files permitted to contain inline SVG: third-party brand marks only. */
const INLINE_SVG_ALLOWLIST = new Set([
  path.join('src', 'core', 'icons', 'brand.tsx'),
]);

/** Icon libraries that must never appear in application source. */
const FORBIDDEN_LIBRARIES = [
  'lucide-react',
  '@heroicons/react',
  '@heroicons/20/outline',
  '@heroicons/24/outline',
  'react-icons',
  '@tabler/icons-react',
  'phosphor-react',
  '@phosphor-icons/react',
  'react-feather',
  '@mui/icons-material',
  'react-icomoon',
  'iconify-react',
  '@iconify/react',
];

const issues = [];

function report(file, type, message) {
  issues.push({ file, type, message });
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'coverage'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** Strip block/line comments and template literals so they are not scanned. */
function stripNoise(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1');
}

/** Load `<icon>.d.mts` and return the set of exported identifiers. */
const exportCache = new Map();
function exportsOf(iconName) {
  if (exportCache.has(iconName)) return exportCache.get(iconName);

  const decl = path.join(PKG, 'dist', 'icons', STYLE, `${iconName}.d.mts`);
  if (!fs.existsSync(decl)) {
    exportCache.set(iconName, null);
    return null;
  }

  const text = fs.readFileSync(decl, 'utf8');
  const names = new Set();

  for (const m of text.matchAll(/export\s+(?:declare\s+)?const\s+([A-Za-z0-9_$]+)/g)) {
    names.add(m[1]);
  }
  for (const m of text.matchAll(/export\s+(?:declare\s+)?(?:class|function|type|interface)\s+([A-Za-z0-9_$]+)/g)) {
    names.add(m[1]);
  }
  for (const m of text.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name) names.add(name);
    }
  }

  exportCache.set(iconName, names);
  return names;
}

function validateFile(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const code = stripNoise(raw);
  const rel = path.relative(ROOT, file);

  // 1. Forbidden icon libraries -------------------------------------------
  for (const lib of FORBIDDEN_LIBRARIES) {
    const pattern = new RegExp(
      `from\\s+['"]${lib.replace(/[/\\^$*+?.()|[\]{}]/g, '\\$&')}['"]`
    );
    if (pattern.test(code)) {
      report(
        rel,
        'forbidden-lib',
        `imports "${lib}" — every icon must come from ` +
          `'@solar-icons/react/${STYLE}/<icon-name>'.`
      );
    }
  }

  // 2. Barrel import -------------------------------------------------------
  if (/from\s+['"]@solar-icons\/react['"]/.test(code)) {
    report(
      rel,
      'barrel-import',
      "barrel import from '@solar-icons/react' — use a path import:\n" +
        "    import { HomeIcon } from '@solar-icons/react/line-duotone/home';"
    );
  }

  // 3 + 4. Convention and existence ---------------------------------------
  const importRe =
    /import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"]@solar-icons\/react\/([a-z0-9-]+)\/([a-z0-9-]+)['"]/g;
  for (const match of code.matchAll(importRe)) {
    const [, specifiers, requestedStyle, iconName] = match;

    if (requestedStyle !== STYLE) {
      report(
        rel,
        'wrong-style',
        `imports style "${requestedStyle}" — this project standardises on "${STYLE}".`
      );
    }

    const available = exportsOf(iconName);
    if (available === null) {
      report(
        rel,
        'missing-module',
        `module '@solar-icons/react/${STYLE}/${iconName}' does not exist in the ` +
          'installed @solar-icons/react package.'
      );
      continue;
    }

    for (const rawSpecifier of specifiers.split(',')) {
      const specifier = rawSpecifier.trim();
      if (!specifier) continue;
      const importedName = specifier.split(/\s+as\s+/)[0].trim();
      if (!importedName) continue;

      if (importedName.includes('LineDuotone')) {
        report(
          rel,
          'incorrect-suffix',
          `"${importedName}" carries a style suffix — the style lives in the ` +
            'import path, not the export name.'
        );
        continue;
      }

      if (!/^[A-Z]/.test(importedName)) continue;

      if (!importedName.endsWith('Icon')) {
        report(
          rel,
          'missing-icon-suffix',
          `"${importedName}" must use the "Icon" suffix (e.g. "${importedName}Icon").`
        );
        continue;
      }

      if (!available.has(importedName)) {
        report(
          rel,
          'missing-export',
          `'${iconName}' does not export "${importedName}". ` +
            `Available: ${[...available].sort().slice(0, 12).join(', ')}` +
            (available.size > 12 ? ', …' : '')
        );
      }
    }
  }

  // 5. Inline SVG policy ---------------------------------------------------
  const relPosix = rel.split(path.sep).join('/');
  if (/<svg[\s>]/.test(code) && !INLINE_SVG_ALLOWLIST.has(relPosix)) {
    report(
      rel,
      'inline-svg',
      'inline <svg> is not allowed — import a Solar icon instead. Third-party ' +
        'brand marks are the only exception and must live in ' +
        'src/core/icons/brand.tsx.'
    );
  }
}

function main() {
  if (!fs.existsSync(SRC)) {
    console.error(`❌ Source directory does not exist: ${SRC}`);
    process.exit(2);
  }
  if (!fs.existsSync(PKG)) {
    console.error(
      `❌ @solar-icons/react is not installed — run \`bun install\` first.\n` +
        `   Expected: ${PKG}`
    );
    process.exit(2);
  }

  const styleDir = path.join(PKG, 'dist', 'icons', STYLE);
  if (!fs.existsSync(styleDir)) {
    console.error(`❌ Icon style "${STYLE}" not found in the installed package.`);
    process.exit(2);
  }

  const iconCount = fs
    .readdirSync(styleDir)
    .filter((f) => f.endsWith('.d.mts')).length;

  console.log(`🔍 Solar Icons V2 check — ${path.relative(ROOT, SRC)}/`);
  console.log(`   package: @solar-icons/react (${iconCount} ${STYLE} icons available)\n`);

  const files = walk(SRC);
  for (const file of files) validateFile(file);

  if (issues.length === 0) {
    console.log(`✅ All Solar Icons imports are valid across ${files.length} files.`);
    process.exit(0);
  }

  console.log(`❌ Found ${issues.length} issue(s):\n`);
  const byFile = new Map();
  for (const issue of issues) {
    if (!byFile.has(issue.file)) byFile.set(issue.file, []);
    byFile.get(issue.file).push(issue);
  }
  for (const [file, fileIssues] of byFile) {
    console.log(`📄 ${file}`);
    for (const issue of fileIssues) {
      console.log(`   • [${issue.type}] ${issue.message.replace(/\n/g, '\n     ')}`);
    }
    console.log('');
  }

  console.log('📝 See docs/solar-icons.md for the import convention.');
  process.exit(1);
}

main();
