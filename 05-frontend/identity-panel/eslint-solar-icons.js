/**
 * ESLint Plugin: solar-icons-naming
 *
 * This custom ESLint rule validates Solar Icons V2 import conventions:
 * 1. Prevents barrel imports from @solar-icons/react
 * 2. Validates that export names use Icon suffix for line-duotone style
 *
 * Usage:
 * Import this in your eslint.config.js or use with eslint-plugin-import.
 *
 * For direct use in eslint.config.js:
 * import solarIconsNaming from './eslint-solar-icons.js';
 *
 * export default defineConfig([
 *   solarIconsNaming,
 *   // ... other configs
 * ]);
 */

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Prevent barrel imports from @solar-icons/react and validate Icon suffix naming convention',
      category: 'Best Practices',
      recommended: true,
    },
    messages: {
      barrelImport:
        "Unexpected barrel import from '@solar-icons/react'. Use path-based imports instead:\n" +
        "  ✅ CORRECT: import { HomeIcon } from '@solar-icons/react/line-duotone/home';\n" +
        "  ❌ INCORRECT: import { Home } from '@solar-icons/react';\n\n" +
        "For a list of available icons, see: docs/solar-icons.md",
      incorrectSuffix:
        "Icon export name should use 'Icon' suffix, style is in the import path.\n" +
        "  ✅ CORRECT: import { HomeIcon } from '@solar-icons/react/line-duotone/home';\n" +
        "  ❌ INCORRECT: import { HomeLineDuotone } from '@solar-icons/react/line-duotone/home';\n\n" +
        "For a list of available icons, see: docs/solar-icons.md",
      missingIconSuffix:
        "Icon export name should have 'Icon' suffix.\n" +
        "  ✅ CORRECT: import { HomeIcon } from '@solar-icons/react/line-duotone/home';\n" +
        "  ❌ INCORRECT: import { Home } from '@solar-icons/react/line-duotone/home';\n\n" +
        "For a list of available icons, see: docs/solar-icons.md",
    },
    schema: [],
  },

  create(context) {
    return {
      ImportDeclaration(node) {
        const source = node.source.value;

        // Check if this is a barrel import from @solar-icons/react
        if (source === '@solar-icons/react') {
          context.report({
            node,
            messageId: 'barrelImport',
          });
        }

        // Check for line-duotone imports and validate naming
        if (typeof source === 'string' && source.startsWith('@solar-icons/react/line-duotone/')) {
          if (node.specifiers && node.specifiers.length > 0) {
            for (const specifier of node.specifiers) {
              if (specifier.type === 'ImportSpecifier' && specifier.imported) {
                const importedName = specifier.imported.name;

                // Check for incorrect LineDuotone suffix
                if (importedName.includes('LineDuotone')) {
                  context.report({
                    node: specifier,
                    messageId: 'incorrectSuffix',
                  });
                }
                // Check that uppercase names have Icon suffix (they're PascalCase icon names)
                else if (
                  /^[A-Z][a-zA-Z0-9]*$/.test(importedName) &&
                  !importedName.endsWith('Icon')
                ) {
                  context.report({
                    node: specifier,
                    messageId: 'missingIconSuffix',
                  });
                }
              }
            }
          }
        }
      },
    };
  },
};