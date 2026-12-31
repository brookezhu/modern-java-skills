#!/usr/bin/env node
import { cp, mkdir, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';

const skillName = 'java-guidance';
const skillSource = fileURLToPath(new URL('./skills/java-guidance/', import.meta.url));
const agents = ['dsh', 'claude', 'antigravity', 'codex', 'pi'];

function help() {
  process.stdout.write(`Usage: java-guidance install [options]\n\nOptions:\n  --agent <name>   dsh, claude, antigravity, codex, or pi\n  --scope <scope>  project (default) or user\n  --path <dir>     Install into this exact destination directory\n  --force          Update files in an existing installation\n  --help           Show this help\n`);
}

function parseArgs(args) {
  const options = { command: args[0] ?? 'install', scope: 'project', force: false };
  for (let i = 1; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--force') options.force = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (['--agent', '--scope', '--path'].includes(arg)) {
      const value = args[++i];
      if (!value || value.startsWith('--')) throw new Error(`Expected a value after ${arg}`);
      options[arg.slice(2)] = value;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return options;
}

function destinationFor(agent, scope, cwd) {
  const roots = {
    dsh: { project: '.dsh/skills', user: '.dsh/skills' },
    claude: { project: '.claude/skills', user: '.claude/skills' },
    antigravity: { project: '.agents/skills', user: '.agents/skills' },
    codex: { project: '.agents/skills', user: path.join(process.env.CODEX_HOME || '.codex', 'skills') },
    pi: { project: '.pi/skills', user: '.pi/agent/skills' }
  };
  const root = roots[agent]?.[scope];
  if (!root) throw new Error(`Unsupported agent or scope: ${agent} / ${scope}`);
  return path.resolve(scope === 'user' ? os.homedir() : cwd, root, skillName);
}

async function choose(label, choices) {
  if (!process.stdin.isTTY) throw new Error(`Pass ${label} explicitly in non-interactive mode`);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    process.stdout.write(`${label}:\n${choices.map((value, index) => `  ${index + 1}. ${value}`).join('\n')}\n`);
    while (true) {
      const answer = (await rl.question('Choose a number: ')).trim();
      const choice = choices[Number(answer) - 1];
      if (choice) return choice;
      process.stdout.write('Enter one of the listed numbers.\n');
    }
  } finally {
    rl.close();
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help || options.command === '--help' || options.command === '-h') return help();
  if (options.command !== 'install') throw new Error(`Unknown command: ${options.command}`);

  const agent = options.agent || await choose('Target agent', agents);
  if (!agents.includes(agent)) throw new Error(`Unsupported agent "${agent}". Choose: ${agents.join(', ')}`);
  if (!['project', 'user'].includes(options.scope)) throw new Error('--scope must be project or user');
  const destination = path.resolve(options.path || destinationFor(agent, options.scope, process.cwd()));

  let exists = false;
  try {
    await stat(destination);
    exists = true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (exists && !options.force) {
    throw new Error(`Target already exists: ${destination}\nUse --force to update files from this package. Existing extra files will be kept.`);
  }

  await mkdir(path.dirname(destination), { recursive: true });
  await cp(skillSource, destination, { recursive: true, force: true });
  process.stdout.write(`${exists ? 'Updated' : 'Installed'} ${skillName} for ${agent} at ${destination}\n`);
}

main().catch(error => {
  process.stderr.write(`java-guidance: ${error.message}\n`);
  process.exitCode = 1;
});
