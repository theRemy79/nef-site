"""Deploy the Fishing preview in the existing NE Media Group Cloudflare account."""
import importlib.util
import json
import os
from pathlib import Path
import sqlite3
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = ROOT / '.cloudflare'
PAGE = 'newengland-fishing'
WORKER = 'nef-cms-dev'
BUCKET = 'nef-cms-dev-media'
SITE = 'https://fishing.northeastmediagroup.com'
spec = importlib.util.spec_from_file_location('network_cloudflare', ROOT.parent / 'newengland-boating/scripts/cloudflare.py')
network = importlib.util.module_from_spec(spec)
spec.loader.exec_module(network)
network.ROOT, network.PRIVATE = ROOT, PRIVATE
network.PAGE, network.WORKER, network.BUCKET = PAGE, WORKER, BUCKET


class Deploy(network.Deploy):
    def configure(self):
        self.provision()
        config = json.loads(self.config.read_text())
        config['vars']['SITE_URL'] = SITE
        config['vars']['DEMO_ADS'] = 'enabled'
        self.save(self.config, config)

    @staticmethod
    def database_path(binding):
        path = ROOT / '.wrangler/state/v3' / binding
        candidates = [candidate for candidate in path.rglob('*.sqlite') if candidate.name != 'metadata.sqlite']
        if len(candidates) != 1:
            raise RuntimeError(f'Expected a single local Fishing {binding} database')
        return candidates[0]

    def seed(self, state):
        if state.get('seeded'):
            return
        query = f"/d1/database/{state['database']}/query"
        exists = self.api(query, {'sql': "SELECT name FROM sqlite_schema WHERE name='articles'"})[0]['results']
        if exists:
            count = self.api(query, {'sql': 'SELECT COUNT(*) AS total FROM articles'})[0]['results'][0]['total']
            if count:
                raise RuntimeError('Fishing D1 already has article data. Inspect it before retrying the seed.')
        r2 = self.database_path('r2')
        with sqlite3.connect(f'file:{r2}?mode=ro', uri=True) as source:
            for key, blob in source.execute('SELECT key, blob_id FROM _mf_objects WHERE blob_id IS NOT NULL'):
                if not key.endswith('.webp') or '/' in key:
                    raise RuntimeError('Unexpected Fishing preview artwork key')
                artwork = ROOT / '.wrangler/state/v3/r2' / BUCKET / 'blobs' / blob
                self.wrangler('r2', 'object', 'put', f'{BUCKET}/{key}', '--file', str(artwork),
                              '--content-type', 'image/webp', '--remote', '--config', str(self.config))

        tables = {'destinations', 'articles', 'episodes', 'media', 'advertisers', 'placements', 'campaigns',
                  'campaigns_allocations', 'site_settings', 'ad_config', 'ad_bookings', 'ad_flights', 'ad_units'}
        database = self.database_path('d1')
        dump = PRIVATE / 'seed.sql'
        with sqlite3.connect(f'file:{database}?mode=ro', uri=True) as source:
            if source.execute('SELECT COUNT(*) FROM articles').fetchone()[0] < 47:
                raise RuntimeError('Seed the local Fishing archive first')
            schema = source.execute("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL AND type IN ('table','index') ORDER BY type DESC, rowid")
            statements = []
            for kind, name, table, sql in schema:
                if name.startswith(('sqlite_', '_cf_')) or table == 'd1_migrations':
                    continue
                prefix = next(prefix for prefix in ('CREATE TABLE ', 'CREATE UNIQUE INDEX ', 'CREATE INDEX ') if sql.startswith(prefix))
                statements.append(sql.replace(prefix, prefix + 'IF NOT EXISTS ', 1).rstrip(';') + ';')
            for table in tables:
                columns = [row[1] for row in source.execute(f'PRAGMA table_info({table})')]
                for row in source.execute(f'SELECT * FROM "{table}"'):
                    values = dict(zip(columns, row))
                    click = {'campaigns': 'click_u_r_l', 'ad_flights': 'click_url'}.get(table)
                    if click and values.get(click):
                        for host in ('http://localhost:8833/', 'https://newengland-fishing.pages.dev/'):
                            if values[click].startswith(host):
                                values[click] = SITE + '/' + values[click][len(host):]
                    literals = [source.execute('SELECT quote(?)', (value,)).fetchone()[0] for value in values.values()]
                    statements.append(f'INSERT OR REPLACE INTO "{table}" VALUES ({", ".join(literals)});')
            fd = os.open(dump, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, 'w') as output:
                output.write('PRAGMA defer_foreign_keys=TRUE;\n' + '\n'.join(statements) + '\n')
        self.wrangler('d1', 'execute', WORKER, '--remote', '--file', str(dump), '--yes', '--config', str(self.config))
        state['seeded'] = True
        self.save(self.receipt, state)
        dump.unlink()

    def deploy(self):
        if not (ROOT / '.open-next/worker.js').is_file():
            raise RuntimeError('Build the Fishing Worker first')
        self.configure()
        state = json.loads(self.receipt.read_text())
        self.seed(state)
        self.migrate_article_editorial(state, ROOT / "migrations/0005_article_editorial.sql")
        self.wrangler('deploy', '--config', str(self.config))
        secret = dict(line.split('=', 1) for line in (ROOT / '.env.local').read_text().splitlines() if '=' in line)
        self.wrangler('secret', 'put', 'PAYLOAD_SECRET', '--config', str(self.config), stdin=secret['PAYLOAD_SECRET'] + '\n')
        bridge = PRIVATE / 'bridge'
        dist = bridge / 'dist'
        dist.mkdir(parents=True, exist_ok=True)
        (dist / '_worker.js').write_text('export default {fetch(request,env){return env.CMS.fetch(request)}};\n')
        (dist / '_routes.json').write_text('{"version":1,"include":["/*"],"exclude":[]}\n')
        self.save(bridge / 'wrangler.json', {'name': PAGE, 'pages_build_output_dir': './dist',
            'compatibility_date': '2026-11-17', 'services': [{'binding': 'CMS', 'service': WORKER}]})
        self.wrangler('pages', 'deploy', 'dist', '--project-name', PAGE, '--branch', 'main', cwd=bridge)
        request = urllib.request.Request(
            SITE, headers={'User-Agent': 'NewEnglandFishing-Deployment/1.0'}
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            if b'Block Island bass' not in response.read():
                raise RuntimeError('Fishing homepage did not pass verification')
        print(SITE)


if __name__ == '__main__':
    action, = sys.argv[1:]
    deploy = Deploy()
    if action == 'provision':
        deploy.configure()
    elif action == 'deploy':
        deploy.deploy()
    else:
        raise SystemExit('Expected provision or deploy')
