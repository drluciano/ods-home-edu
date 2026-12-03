import datetime
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time


CLIENT = '246dafc1-52aa-40c8-93c0-1f0c227f4680'
TENANT = '83798821-b930-4839-b6d1-0fb0014d3948'
TARGETS = {
    'test': ('9066bde1-cf66-4b7d-96bd-40c08932ca90', 'CAZ-ABCLET-T-E-CORE', 'cazlettcontainerregistryvnext.azurecr.us'),
    'prod': ('bdf18899-e309-4386-8f16-f79340b06f02', 'CAZ-ABCLET-P-RGP-CORE', 'prodcazlettcontainerregistry.azurecr.us'),
}


def az(*arguments):
    try:
        result = subprocess.run(['az', *arguments, '--only-show-errors', '--output', 'json'],
                                capture_output=True, text=True, check=True, timeout=60)
        return json.loads(result.stdout) if result.stdout.strip() else {}
    except (OSError, subprocess.SubprocessError, ValueError):
        raise RuntimeError('Azure CLI operation failed; response details suppressed') from None


def target(environment, application):
    name = environment.get('ENV_TAG')
    if application not in ('primus', 'drive') or name not in TARGETS or environment.get('ACR_REGISTRY') != TARGETS[name][2]:
        raise RuntimeError('Unexpected deployment target')
    subscription, group, registry = TARGETS[name]
    app = f'/subscriptions/{subscription}/resourceGroups/{group}/providers/Microsoft.Web/sites/fulcrum-{name[0]}-{application}-frontend-c'
    digest = Path('digest.txt').read_text().strip()
    if not re.fullmatch(r'sha256:[0-9a-f]{64}', digest):
        raise RuntimeError('Scanned image digest required')
    return app, f'DOCKER|{registry}/{application}@{digest}'


def rest(app, suffix, method='get', properties=None):
    arguments = ['rest', '--method', method, '--url',
                 f'https://management.usgovcloudapi.net{app}{suffix}?api-version=2024-11-01']
    if properties is not None:
        arguments += ['--body', json.dumps({'properties': properties})]
    return az(*arguments)


def instances(app):
    body = rest(app, '/instances')
    if body.get('nextLink'):
        raise RuntimeError('Incomplete app instance list')
    active = body.get('value', [])
    if not active or any(item['properties'].get('state') != 'READY' for item in active):
        return set()
    return {item['name'].lower() for item in active}


def healthy(app, started, expected=None):
    if time.time() < started + 300:
        return False
    active = instances(app)
    if not active:
        return False
    if expected is not None and active != expected:
        raise RuntimeError('App instance population changed during deployment')
    since = datetime.datetime.fromtimestamp(started, datetime.timezone.utc).isoformat()
    now = time.time()
    until = datetime.datetime.fromtimestamp(now, datetime.timezone.utc).isoformat()
    metrics = az('monitor', 'metrics', 'list', '--resource', app, '--metrics', 'HealthCheckStatus',
                 '--interval', 'PT5M', '--aggregation', 'Average', '--start-time', since, '--end-time', until,
                 '--filter', "Instance eq '*'")
    workers = set()
    for metric in metrics.get('value', []):
        if metric.get('errorCode', 'Success') != 'Success':
            raise RuntimeError('Azure health metric unavailable')
        for series in metric.get('timeseries', []):
            names = [item['value'].lower() for item in series.get('metadatavalues', [])
                     if item['name']['value'].lower() == 'instance']
            points = [(datetime.datetime.fromisoformat(point['timeStamp'].replace('Z', '+00:00')).timestamp(), point['average'])
                       for point in series.get('data', []) if point.get('average') is not None]
            samples = [(observed, value) for observed, value in points if observed + 300 <= now]
            if len(names) != 1 or names[0] in workers or not samples:
                return False
            observed, value = max(samples)
            if value != 100 or max(points)[1] != 100 or not (started <= observed and observed + 300 <= now <= observed + 600):
                return False
            workers.add(names[0])
    return len(workers) == len(active) and instances(app) == active


def deploy(app, image, timeout=900):
    config = rest(app, '/config/web')['properties']
    if not config.get('healthCheckPath'):
        raise RuntimeError('App Service Health Check must be enabled')
    expected = instances(app) or None
    report = {'status': 'failed', 'app': app, 'image': image, 'previous_image': config['linuxFxVersion']}
    try:
        rest(app, '/config/web', 'patch', {'linuxFxVersion': image})
        rest(app, '/restart', 'post')
        started = time.time()
        print('App restarted; waiting for a completed healthy five-minute window', flush=True)
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            if rest(app, '/config/web')['properties']['linuxFxVersion'] != image:
                raise RuntimeError('App image changed during deployment')
            if healthy(app, started, expected):
                if rest(app, '/config/web')['properties']['linuxFxVersion'] != image:
                    raise RuntimeError('App image changed during verification')
                report['status'] = 'deployed'
                print('Deployment verified healthy', flush=True)
                return
            time.sleep(15)
        raise RuntimeError('Deployment verification timed out')
    finally:
        Path('deployment-result.json').write_text(json.dumps(report) + '\n')


def main(environment=os.environ):
    if environment.get('FULCRUM_LIVE_DEPLOYMENT_ENABLED') != 'true':
        raise RuntimeError('Live deployment disabled pending acceptance')
    if environment.get('CI_DEBUG_TRACE', 'false').lower() != 'false':
        raise RuntimeError('Debug tracing must be disabled')
    if environment.get('AZURE_CLIENT_ID') != CLIENT or environment.get('AZURE_TENANT_ID') != TENANT:
        raise RuntimeError('Unexpected Azure identity')
    arguments = sys.argv[1:]
    if len(arguments) != 2 or arguments[0] not in ('check', 'deploy'):
        raise RuntimeError('Expected check or deploy and application name')
    operation, application = arguments
    app, image = target(environment, application)
    if operation == 'check':
        return
    with tempfile.TemporaryDirectory() as directory:
        os.environ['AZURE_CONFIG_DIR'] = directory
        az('cloud', 'set', '--name', 'AzureUSGovernment')
        az('login', '--service-principal', '--username', CLIENT, '--tenant', TENANT,
           '--password', environment['AZURE_CLIENT_SECRET'])
        deploy(app, image)


if __name__ == '__main__':
    try:
        main()
    except RuntimeError as error:
        print(str(error))
        raise SystemExit(1)
    except Exception:
        print('Deployment failed; response details suppressed')
        raise SystemExit(1)
