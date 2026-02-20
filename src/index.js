import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured } from './config.js';
import { makeRequest } from './api.js';

const program = new Command();

// ============================================================
// Helpers
// ============================================================

function printSuccess(message) {
  console.log(chalk.green('✓') + ' ' + message);
}

function printError(message) {
  console.error(chalk.red('✗') + ' ' + message);
}

function printTable(data, columns) {
  if (!data || data.length === 0) {
    console.log(chalk.yellow('No results found.'));
    return;
  }

  const widths = {};
  columns.forEach(col => {
    widths[col.key] = col.label.length;
    data.forEach(row => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      if (val.length > widths[col.key]) widths[col.key] = val.length;
    });
    widths[col.key] = Math.min(widths[col.key], 60);
  });

  const header = columns.map(col => col.label.padEnd(widths[col.key])).join('  ');
  console.log(chalk.bold(chalk.cyan(header)));
  console.log(chalk.dim('─'.repeat(header.length)));

  data.forEach(row => {
    const line = columns.map(col => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      return val.substring(0, widths[col.key]).padEnd(widths[col.key]);
    }).join('  ');
    console.log(line);
  });

  console.log(chalk.dim(`\n${data.length} result(s)`));
}

function printJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try {
    const result = await fn();
    spinner.stop();
    return result;
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

function requireAuth() {
  if (!isConfigured()) {
    printError('Mastodon instance not configured.');
    console.log('\nRun the following to configure:');
    console.log(chalk.cyan('  mastodon config set --token YOUR_ACCESS_TOKEN --instance https://mastodon.social'));
    console.log('\nGet an access token from your instance settings > Development > New Application');
    process.exit(1);
  }
}

function truncateText(text, maxLength = 60) {
  if (!text) return '';
  const clean = text.replace(/<[^>]*>/g, '').replace(/\n/g, ' ');
  return clean.length > maxLength ? clean.substring(0, maxLength) + '...' : clean;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString();
}

// ============================================================
// Program metadata
// ============================================================

program
  .name('mastodon')
  .description(chalk.bold('Mastodon CLI') + ' - Interact with Mastodon from your terminal')
  .version('1.0.0');

// ============================================================
// CONFIG
// ============================================================

const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--token <token>', 'Mastodon access token')
  .option('--instance <url>', 'Mastodon instance URL (e.g., https://mastodon.social)')
  .action((options) => {
    if (options.token) {
      setConfig('apiKey', options.token);
      printSuccess('Access token set');
    }
    if (options.instance) {
      // Ensure instance URL doesn't have trailing slash
      const instanceUrl = options.instance.replace(/\/$/, '');
      setConfig('baseUrl', instanceUrl);
      printSuccess(`Instance set to ${instanceUrl}`);
    }
    if (!options.token && !options.instance) {
      printError('No options provided. Use --token and/or --instance');
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const token = getConfig('apiKey');
    const instance = getConfig('baseUrl');
    console.log(chalk.bold('\nMastodon CLI Configuration\n'));
    console.log('Instance: ', instance ? chalk.green(instance) : chalk.red('not set'));
    console.log('Token:    ', token ? chalk.green(token.substring(0, 8) + '...' + token.slice(-4)) : chalk.red('not set'));
    console.log('');
  });

// ============================================================
// TIMELINE
// ============================================================

const timelineCmd = program.command('timeline').description('View timelines');

timelineCmd
  .command('home')
  .description('Get home timeline')
  .option('--limit <n>', 'Number of statuses to fetch (default: 20)', '20')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();

    try {
      const data = await withSpinner('Fetching home timeline...', () =>
        makeRequest('GET', '/api/v1/timelines/home', null, { limit: options.limit })
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nHome Timeline\n'));

      data.forEach((status, i) => {
        console.log(chalk.cyan(`[${status.id}]`) + ' ' + chalk.bold(`@${status.account.username}`));
        console.log(truncateText(status.content, 100));
        console.log(chalk.dim(`❤ ${status.favourites_count}  🔁 ${status.reblogs_count}  💬 ${status.replies_count}  ${formatDate(status.created_at)}`));
        if (i < data.length - 1) console.log('');
      });

      console.log(chalk.dim(`\n${data.length} status(es)`));
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

timelineCmd
  .command('public')
  .description('Get public timeline')
  .option('--local', 'Show only local statuses')
  .option('--limit <n>', 'Number of statuses to fetch (default: 20)', '20')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();

    try {
      const params = { limit: options.limit };
      if (options.local) params.local = true;

      const data = await withSpinner('Fetching public timeline...', () =>
        makeRequest('GET', '/api/v1/timelines/public', null, params)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold(`\nPublic Timeline${options.local ? ' (Local)' : ''}\n`));

      data.forEach((status, i) => {
        console.log(chalk.cyan(`[${status.id}]`) + ' ' + chalk.bold(`@${status.account.username}`));
        console.log(truncateText(status.content, 100));
        console.log(chalk.dim(`❤ ${status.favourites_count}  🔁 ${status.reblogs_count}  💬 ${status.replies_count}  ${formatDate(status.created_at)}`));
        if (i < data.length - 1) console.log('');
      });

      console.log(chalk.dim(`\n${data.length} status(es)`));
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// STATUSES
// ============================================================

const statusesCmd = program.command('statuses').description('Manage statuses');

statusesCmd
  .command('post <text>')
  .description('Create a new status (toot)')
  .option('--visibility <level>', 'Visibility: public, unlisted, private, direct (default: public)', 'public')
  .option('--json', 'Output as JSON')
  .action(async (text, options) => {
    requireAuth();

    try {
      const data = await withSpinner('Posting status...', () =>
        makeRequest('POST', '/api/v1/statuses', {
          status: text,
          visibility: options.visibility
        })
      );

      if (options.json) {
        printJson(data);
        return;
      }

      printSuccess('Status posted!');
      console.log(chalk.bold('\nYour Status\n'));
      console.log(chalk.cyan(`[${data.id}]`) + ' ' + chalk.bold(`@${data.account.username}`));
      console.log(data.content.replace(/<[^>]*>/g, ''));
      console.log(chalk.dim(`\nVisibility: ${data.visibility}`));
      console.log(chalk.dim(`URL: ${data.url}`));
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

statusesCmd
  .command('get <id>')
  .description('Get status details')
  .option('--json', 'Output as JSON')
  .action(async (id, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Fetching status ${id}...`, () =>
        makeRequest('GET', `/api/v1/statuses/${id}`)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nStatus Details\n'));
      console.log(chalk.cyan(`ID: ${data.id}`));
      console.log(chalk.bold(`Author: @${data.account.username}`) + ` (${data.account.display_name})`);
      console.log('');
      console.log(data.content.replace(/<[^>]*>/g, ''));
      console.log('');
      console.log(chalk.dim(`❤ ${data.favourites_count}  🔁 ${data.reblogs_count}  💬 ${data.replies_count}`));
      console.log(chalk.dim(`Visibility: ${data.visibility}`));
      console.log(chalk.dim(`Created: ${formatDate(data.created_at)}`));
      if (data.url) console.log(chalk.dim(`URL: ${data.url}`));
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

statusesCmd
  .command('boost <id>')
  .description('Boost (reblog) a status')
  .option('--json', 'Output as JSON')
  .action(async (id, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Boosting status ${id}...`, () =>
        makeRequest('POST', `/api/v1/statuses/${id}/reblog`)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      printSuccess('Status boosted!');
      console.log(chalk.bold('\nBoosted Status\n'));
      const original = data.reblog || data;
      console.log(chalk.cyan(`[${original.id}]`) + ' ' + chalk.bold(`@${original.account.username}`));
      console.log(truncateText(original.content, 100));
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

statusesCmd
  .command('favorite <id>')
  .description('Favorite (like) a status')
  .option('--json', 'Output as JSON')
  .action(async (id, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Favoriting status ${id}...`, () =>
        makeRequest('POST', `/api/v1/statuses/${id}/favourite`)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      printSuccess('Status favorited!');
      console.log(chalk.bold('\nFavorited Status\n'));
      console.log(chalk.cyan(`[${data.id}]`) + ' ' + chalk.bold(`@${data.account.username}`));
      console.log(truncateText(data.content, 100));
      console.log(chalk.dim(`\n❤ ${data.favourites_count} favorites`));
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// ACCOUNTS
// ============================================================

const accountsCmd = program.command('accounts').description('Manage accounts');

accountsCmd
  .command('get <id>')
  .description('Get account details')
  .option('--json', 'Output as JSON')
  .action(async (id, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Fetching account ${id}...`, () =>
        makeRequest('GET', `/api/v1/accounts/${id}`)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nAccount Details\n'));
      console.log(chalk.cyan(`ID: ${data.id}`));
      console.log(chalk.bold(`@${data.username}`) + ` (${data.display_name})`);
      if (data.note) {
        console.log('');
        console.log(truncateText(data.note, 200));
      }
      console.log('');
      console.log(chalk.dim(`Followers: ${data.followers_count}  Following: ${data.following_count}  Statuses: ${data.statuses_count}`));
      console.log(chalk.dim(`Created: ${formatDate(data.created_at)}`));
      if (data.url) console.log(chalk.dim(`URL: ${data.url}`));
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

accountsCmd
  .command('follow <id>')
  .description('Follow an account')
  .option('--json', 'Output as JSON')
  .action(async (id, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Following account ${id}...`, () =>
        makeRequest('POST', `/api/v1/accounts/${id}/follow`)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      printSuccess(`Now following @${data.username}!`);
      console.log(chalk.bold('\nAccount\n'));
      console.log(chalk.bold(`@${data.username}`) + ` (${data.display_name})`);
      console.log(chalk.dim(`Followers: ${data.followers_count}  Following: ${data.following_count}`));
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// Parse
// ============================================================

program.parse(process.argv);

if (process.argv.length <= 2) {
  program.help();
}
