"""Export a reviewed commit to a fresh, API-only build context capped at migration 027."""

import argparse
import hashlib
from io import BytesIO
import json
import os
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile


REPO = Path(__file__).resolve().parents[2]
PATCH = Path(__file__).with_name('g2-isolate-027.patch')


def git(*args):
    return subprocess.check_output(['git', *args], cwd=REPO)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('revision', help='Full reviewed Git commit ID')
    parser.add_argument('output', type=Path, help='Fresh directory under the repository .local')
    args = parser.parse_args()
    if not re.fullmatch(r'[a-f0-9]{40}', args.revision):
        parser.error('Use a full reviewed commit ID')
    output = args.output.resolve()
    local = (REPO / '.local').resolve()
    if output == local or not output.is_relative_to(local) or output.exists():
        parser.error('Use a fresh directory under .local')

    migration_paths = git('ls-tree', '-r', '--name-only', args.revision, 'apps/api/migrations').decode().splitlines()
    selected = [p for p in migration_paths if re.fullmatch(r'apps/api/migrations/\d{3}_[a-z0-9_]+\.sql', p)
                and int(Path(p).name[:3]) <= 27]
    if [int(Path(p).name[:3]) for p in selected] != list(range(1, 28)) or not selected[-1].endswith(
        '/027_accommodation_wave01_metadata.sql'
    ):
        raise ValueError('Expected the reviewed migration sequence through 027')

    payload = git('archive', '--format=zip', args.revision, 'package.json', 'package-lock.json',
                  'apps/api/package.json', 'apps/api/tsconfig.json', 'apps/api/src',
                  'apps/api/Dockerfile', 'apps/api/Dockerfile.dockerignore', 'packages/contracts', *selected)
    output.mkdir(mode=0o700, parents=False)
    with ZipFile(BytesIO(payload)) as archive:
        for member in archive.infolist():
            if not (output / member.filename).resolve().is_relative_to(output):
                raise ValueError('Archive entry escapes build context')
        archive.extractall(output)

    env = {k: v for k, v in os.environ.items() if k not in ('GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE')}
    env['GIT_CEILING_DIRECTORIES'] = str(output.parent)
    for flags in (['--check'], []):
        subprocess.run(['git', 'apply', *flags, str(PATCH)], cwd=output, env=env, check=True)

    policy = (output / 'apps/api/src/modules/admin/catalog-drafts.ts').read_text(encoding='utf-8')
    if 'HYATT_PUBLICATION_REQUIRES_SEPARATE_RELEASE' not in policy:
        raise ValueError('Missing G2 publication gate')
    for source in (output / 'apps/api/src').rglob('*.ts'):
        if 'published_closed_accommodation' in source.read_text(encoding='utf-8'):
            raise ValueError('Migration 028 dependency in G2 build context')
    files = {p.relative_to(output).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
             for p in sorted(output.rglob('*')) if p.is_file()}
    (output / 'g2-source-manifest.json').write_text(
        json.dumps({'revision': args.revision, 'patchSha256': hashlib.sha256(PATCH.read_bytes()).hexdigest(),
                    'migrationThrough': 27, 'files': files}, indent=2) + '\n', encoding='utf-8')
    print(f'Staged {len(files)} verified API build inputs, migrations 001–027. No image pushed.')


if __name__ == '__main__':
    main()
