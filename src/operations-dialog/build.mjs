import {spawnSync} from 'node:child_process';
import {cpSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const part = process.argv[2] ?? 'operations-dialog';
if (part !== 'operations-dialog' && part !== 'operations-feed') throw new Error('Unknown operation bundle');

const source = join(project, 'src', part);
const output = join(project, 'public/prototype/docs', part);
const workspace = mkdtempSync(join(realpathSync(tmpdir()), `maratone-${part}-`));

try {
  cpSync(source, join(workspace, 'src'), {recursive: true});
  symlinkSync(join(project, 'node_modules'), join(workspace, 'node_modules'));
  symlinkSync(join(output, 'icons'), join(workspace, 'src/icons'));
  symlinkSync(join(project, 'public/assets/fonts'), join(workspace, 'src/fonts'));
  cpSync(join(project, 'tsconfig.json'), join(workspace, 'tsconfig.json'));
  writeFileSync(join(workspace, 'tsconfig.app.json'), JSON.stringify({extends: './tsconfig.json', files: ['src/main.ts']}));
  writeFileSync(join(workspace, 'angular.json'), JSON.stringify({
    version: 1,
    cli: {cache: {enabled: false}, analytics: false},
    projects: {
      dialog: {
        projectType: 'application',
        root: '',
        sourceRoot: 'src',
        architect: {build: {
          builder: '@angular/build:application',
          options: {
            browser: 'src/main.ts',
            index: 'src/index.html',
            tsConfig: 'tsconfig.app.json',
            styles: ['src/styles.less'],
            ...(part === 'operations-dialog' && {optimization: {styles: {inlineCritical: false}}}),
            outputPath: 'dist',
            outputHashing: 'none',
          },
        }},
      },
    },
  }));

  const command = spawnSync(process.execPath, [join(project, 'node_modules/@angular/cli/bin/ng.js'), 'build', 'dialog'], {
    cwd: workspace,
    stdio: 'inherit',
  });
  if (command.status !== 0) throw new Error(`${part} build failed`, {cause: command.error});

  const bundle = join(workspace, 'dist/browser');
  for (const file of readdirSync(bundle)) {
    if (part === 'operations-dialog' || file !== 'index.html') {
      cpSync(join(bundle, file), join(output, file), {recursive: true});
    }
  }
} finally {
  rmSync(workspace, {recursive: true, force: true});
}
