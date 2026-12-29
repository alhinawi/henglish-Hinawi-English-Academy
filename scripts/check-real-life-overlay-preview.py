"""Check the Real-Life overlay parity on a served export: no duplicated English line, no generic reply note."""
import functools
import http.server
import json
import os
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path.cwd()
SCENARIOS = json.loads((ROOT / 'src/data/realLifeSimulationsData.ts').read_text().split(
    'export const REAL_LIFE_SCENARIOS: SimulationScenario[] = ', 1)[1].strip().rstrip(';'))
TERMS = json.loads((ROOT / 'src/i18n/locales/en.json').read_text())
NOTE = 'صياغة غير طبيعية'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def main():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT / 'out')))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = os.environ.get('TEST_ORIGIN', f'http://127.0.0.1:{server.server_port}').rstrip('/')
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True, args=['--no-sandbox'])
            for lang in ('en', 'ar'):
                page = browser.new_page(viewport={'width': 390, 'height': 1100}, reduced_motion='reduce')
                page.goto(f'{origin}/real-life/?lang={lang}')
                for scene in SCENARIOS:
                    page.goto(f'{origin}/real-life/?lang={lang}')
                    card = page.get_by_role('button').filter(has_text=scene['title']).first
                    card.scroll_into_view_if_needed()
                    card.click()
                    turn = scene['turns'][0]
                    expect_prompt = page.get_by_text('"' + turn['textEn'] + '"', exact=True)
                    expect_prompt.first.wait_for(state='visible')
                    if lang == 'en':
                        # The bare sentence must not appear a second time under the prompt.
                        assert page.get_by_text(turn['textEn'], exact=True).count() == 0, scene['id'] + ' duplicated prompt'
                        for option in turn['options']:
                            buttons = page.locator('button[lang="en"]').filter(has_text=option['textEn'])
                            assert buttons.count() == 1, f"{scene['id']} reply count {buttons.count()} for {option['textEn']}"
                            assert buttons.first.get_by_text(option['textEn'], exact=True).count() == 1, scene['id'] + ' duplicated reply'
                    else:
                        for option in turn['options']:
                            assert NOTE not in option['textAr'], f"{scene['id']} still uses the generic note"
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), scene['id'] + ' overflow'
                page.close()
                print(lang, 'nine scenes: single English line per prompt and reply, no generic note, no overflow: PASS', flush=True)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
