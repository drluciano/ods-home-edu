import datetime
import json
import unittest
from unittest.mock import Mock, patch

from deploy import TARGETS, az, deploy, healthy, main, target


APP = '/subscriptions/example/resourceGroups/example/providers/Microsoft.Web/sites/example'
IMAGE = 'DOCKER|registry/primus@sha256:' + 'a' * 64
START = 1794243600


def stamp(seconds):
    return datetime.datetime.fromtimestamp(seconds, datetime.timezone.utc).isoformat()


def metric(instance='worker', value=100, observed=START + 300):
    return {'metadatavalues': [{'name': {'value': 'Instance'}, 'value': instance}],
            'data': [{'timeStamp': stamp(observed), 'average': value}]}


class DeploymentTests(unittest.TestCase):
    def test_all_four_targets_use_correct_subscription_app_and_registry(self):
        with patch('pathlib.Path.read_text', return_value='sha256:' + 'a' * 64):
            for application in ('primus', 'drive'):
                for environment, (subscription, group, registry) in TARGETS.items():
                    with self.subTest(application=application, environment=environment):
                        app, image = target({'ENV_TAG': environment, 'ACR_REGISTRY': registry}, application)
                        self.assertEqual(app, f'/subscriptions/{subscription}/resourceGroups/{group}/providers/Microsoft.Web/sites/fulcrum-{environment[0]}-{application}-frontend-c')
                        self.assertEqual(image, f'DOCKER|{registry}/{application}@sha256:' + 'a' * 64)

    def test_wrong_application_and_cross_environment_registry_fail_before_azure(self):
        with patch('deploy.az') as command:
            for application, environment, registry in [('other', 'test', TARGETS['test'][2]),
                                                        ('drive', 'test', TARGETS['prod'][2]),
                                                        ('drive', 'prod', TARGETS['test'][2])]:
                with self.subTest(application=application, environment=environment), self.assertRaises(RuntimeError):
                    target({'ENV_TAG': environment, 'ACR_REGISTRY': registry}, application)
        command.assert_not_called()

    def test_check_validates_explicit_app_without_authenticating(self):
        with patch('sys.argv', ['deploy.py', 'check', 'drive']), \
                patch('pathlib.Path.read_text', return_value='sha256:' + 'a' * 64), patch('deploy.az') as command:
            main({'FULCRUM_LIVE_DEPLOYMENT_ENABLED': 'true', 'AZURE_CLIENT_ID': '246dafc1-52aa-40c8-93c0-1f0c227f4680',
                  'AZURE_TENANT_ID': '83798821-b930-4839-b6d1-0fb0014d3948', 'ENV_TAG': 'test', 'ACR_REGISTRY': TARGETS['test'][2]})
        command.assert_not_called()

    def test_first_complete_window_waits_without_querying_azure(self):
        with patch('deploy.time.time', return_value=START + 299), patch('deploy.az') as command:
            self.assertFalse(healthy(APP, START))
        command.assert_not_called()

    def test_disabled_job_never_authenticates(self):
        with patch('deploy.az') as command, self.assertRaisesRegex(RuntimeError, 'disabled'):
            main({})
        command.assert_not_called()

    def test_debug_trace_and_wrong_identity_fail_before_authentication(self):
        for environment in [{'CI_DEBUG_TRACE': 'true'}, {'AZURE_CLIENT_ID': 'wrong'}]:
            with patch('deploy.az') as command, self.assertRaises(RuntimeError):
                main(dict(environment, FULCRUM_LIVE_DEPLOYMENT_ENABLED='true'))
            command.assert_not_called()

    def test_environment_and_scanned_digest_fix_deployment_target(self):
        with patch('pathlib.Path.read_text', return_value='sha256:' + 'a' * 64):
            app, image = target({'ENV_TAG': 'test', 'ACR_REGISTRY': 'cazlettcontainerregistryvnext.azurecr.us'}, 'primus')
        self.assertTrue(app.endswith('/fulcrum-t-primus-frontend-c'))
        self.assertIn('/primus@sha256:', image)
        with self.assertRaises(RuntimeError):
            target({'ENV_TAG': 'test', 'ACR_REGISTRY': 'untrusted.example'}, 'primus')

    def test_azure_cli_errors_never_expose_response_details(self):
        with patch('deploy.subprocess.run', side_effect=OSError('credential-must-not-leak')):
            with self.assertRaisesRegex(RuntimeError, '^Azure CLI operation failed; response details suppressed$'):
                az('login')

    def test_fresh_complete_health_window_is_required_for_every_instance(self):
        for series, expected in [([metric()], True), ([metric(value=0)], False),
                                  ([metric(observed=START - 300)], False),
                                  ([metric(observed=START + 600)], False),
                                  ([metric(instance='worker-hostname')], True), ([], False)]:
            with self.subTest(series=series), patch('deploy.instances', return_value={'worker'}), \
                    patch('deploy.az', return_value={'value': [{'timeseries': series}]}), \
                    patch('deploy.time.time', return_value=START + 650):
                self.assertEqual(healthy(APP, START), expected)

    def test_latest_closed_window_wins_over_older_healthy_window(self):
        series = metric(observed=START)
        series['data'].append({'timeStamp': stamp(START + 300), 'average': 0})
        with patch('deploy.instances', return_value={'worker'}), \
                patch('deploy.az', return_value={'value': [{'timeseries': [series]}]}), \
                patch('deploy.time.time', return_value=START + 650):
            self.assertFalse(healthy(APP, START))

    def test_open_window_must_also_remain_healthy(self):
        for value, expected in [(100, True), (0, False)]:
            series = metric()
            series['data'].append({'timeStamp': stamp(START + 600), 'average': value})
            with self.subTest(value=value), patch('deploy.instances', return_value={'opaque-arm-id'}), \
                    patch('deploy.az', return_value={'value': [{'timeseries': [series]}]}), \
                    patch('deploy.time.time', return_value=START + 650):
                self.assertEqual(healthy(APP, START), expected)

    def test_extra_duplicate_and_unhealthy_worker_series_never_pass(self):
        for series in [[metric(), metric()], [metric(), metric(instance='other')],
                       [metric(), metric(instance='other', value=0)]]:
            with self.subTest(series=series), patch('deploy.instances', return_value={'opaque-arm-id'}), \
                    patch('deploy.az', return_value={'value': [{'timeseries': series}]}), \
                    patch('deploy.time.time', return_value=START + 650):
                self.assertFalse(healthy(APP, START))

    def test_replacement_instance_with_same_count_fails(self):
        with patch('deploy.instances', return_value={'new-arm-id'}):
            with self.assertRaisesRegex(RuntimeError, 'population changed'):
                healthy(APP, START, {'old-arm-id'})

    def test_missing_instance_and_scale_changes_never_pass(self):
        for active in [Mock(return_value={'worker', 'missing'}), Mock(side_effect=[{'worker'}, set()])]:
            with patch('deploy.instances', active), \
                    patch('deploy.az', return_value={'value': [{'timeseries': [metric()]}]}), \
                    patch('deploy.time.time', return_value=START + 650):
                self.assertFalse(healthy(APP, START))

    def run_rollout(self, ready=True, images=None, restart_error=None):
        config = {'properties': {'healthCheckPath': '/api/healthcheck', 'linuxFxVersion': IMAGE}}
        def request(app, suffix, method='get', properties=None):
            if suffix == '/instances':
                return {'value': [{'name': 'opaque-arm-id', 'properties': {'state': 'READY'}}]}
            if suffix == '/restart' and restart_error:
                raise RuntimeError(restart_error)
            if images is not None and method == 'get':
                return {'properties': dict(config['properties'], linuxFxVersion=next(images))}
            return config
        with patch('deploy.rest', side_effect=request) as calls, patch('deploy.healthy', return_value=ready) as probe, \
                patch('deploy.time.monotonic', side_effect=[0, 0, 1]), patch('deploy.time.sleep'), \
                patch('pathlib.Path.write_text') as artifact:
            try:
                deploy(APP, IMAGE, timeout=1)
            finally:
                self.artifact = json.loads(artifact.call_args.args[0])
                self.calls, self.probe = calls, probe

    def test_success_requires_health_and_patches_only_image(self):
        self.run_rollout()
        self.assertEqual(self.artifact['status'], 'deployed')
        self.assertIn(unittest.mock.call(APP, '/config/web', 'patch', {'linuxFxVersion': IMAGE}), self.calls.call_args_list)
        self.probe.assert_called_once()

    def test_timeout_restart_failure_and_competing_image_changes_fail_job(self):
        for options, error in [({'ready': False}, 'timed out'),
                               ({'restart_error': 'restart denied'}, 'restart denied'),
                               ({'images': iter([IMAGE, 'other'])}, 'changed during deployment')]:
            with self.subTest(options=options), self.assertRaisesRegex(RuntimeError, error):
                self.run_rollout(**options)
            self.assertEqual(self.artifact['status'], 'failed')


if __name__ == '__main__':
    unittest.main()
