"""Check that the six rewritten wrong replies show their own feedback in the browser."""
import functools
import http.server
import json
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path.cwd()
SCENARIOS = json.loads((ROOT / 'src/data/realLifeSimulationsData.ts').read_text().split(
    'export const REAL_LIFE_SCENARIOS: SimulationScenario[] = ', 1)[1].strip().rstrip(';'))
TARGETS = ['Milk where give.', 'This price all shop?', 'I want money paper.',
           'I looking blue.', 'Give big me.', 'Where clothes box?',
           'Is this hotel? I want sleeping place for night time.']


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def main():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT / 'out')))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True, args=['--no-sandbox'])
            page = browser.new_page(viewport={'width': 390, 'height': 1100}, reduced_motion='reduce')
            checked = 0
            for scene in SCENARIOS:
                targets = [(i, o) for i, t in enumerate(scene['turns']) for o in t['options'] if o['textEn'] in TARGETS]
                if not targets:
                    continue
                for turn_index, option in targets:
                    page.goto(f'{origin}/real-life/?lang=ar')
                    page.get_by_role('button').filter(has_text=scene['title']).first.click()
                    for prior in range(turn_index):
                        best = next(o for o in scene['turns'][prior]['options'] if o['isOptimal'])
                        page.locator('button[lang="en"]').filter(has_text=best['textEn']).first.click()
                        page.get_by_role('button', name='متابعة الحوار').first.click()
                    page.locator('button[lang="en"]').filter(has_text=option['textEn']).first.click()
                    feedback = page.get_by_text(option['feedbackAr'], exact=True).first
                    feedback.wait_for(state='visible', timeout=8000)
                    assert 'صياغة غير طبيعية' not in option['feedbackAr'], option['textEn']
                    checked += 1
                    print(scene['id'], turn_index + 1, option['textEn'], '->', option['feedbackAr'][:50], flush=True)
            browser.close()
            assert checked == 7, checked
            print('seven rewritten replies render their own feedback: PASS', flush=True)
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
