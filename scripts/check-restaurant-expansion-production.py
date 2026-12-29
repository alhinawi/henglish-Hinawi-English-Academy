"""Check the fictional restaurant dialogue on a served static export or TEST_ORIGIN."""
import functools
import http.server
import json
import os
import pathlib
import re
import threading

from playwright.sync_api import expect, sync_playwright

ROOT = pathlib.Path.cwd()
SOURCE = ROOT / 'src/data/realLifeSimulationsData.ts'
LOCALES = ROOT / 'src/i18n/locales'
OVERLAYS = ROOT / 'public/data/app-i18n/realLifeSimulationsData'
SCENARIOS = json.loads(SOURCE.read_text().split('export const REAL_LIFE_SCENARIOS: SimulationScenario[] = ', 1)[1].strip().rstrip(';'))
SCENARIO_ID = os.environ.get('SCENARIO_ID', 'sim-restaurant-ordering')
VISIT = next(item for item in SCENARIOS if item['id'] == SCENARIO_ID)
STAGE = SCENARIO_ID.replace('sim-', '').replace('-', ' ').split(' ')[0]
ARTIFACTS = pathlib.Path(os.environ.get('TEST_ARTIFACTS', '/downloads'))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def read_json(path):
    return json.loads(path.read_text())


def exercise(browser, origin, width, lang):
    page = browser.new_page(viewport={'width': width, 'height': 1150}, reduced_motion='reduce')
    page.route('**/api/**', lambda route: route.fulfill(status=503, json={'error': 'UI test'}))
    page.route('**/henglish-api.hnz.workers.dev/**', lambda route: route.fulfill(status=503, json={'error': 'UI test'}))
    terms = read_json(LOCALES / 'en.json') | read_json(LOCALES / f'{lang}.json')
    overlay = {} if lang == 'ar' else read_json(OVERLAYS / 'en.json') | read_json(OVERLAYS / f'{lang}.json')
    tag = 'live-' if origin.startswith('https:') else ''

    def meaning(text):
        return overlay.get(text, text)

    def screenshot(stage):
        page.screenshot(path=ARTIFACTS / f'henglish-{tag}{STAGE}-expansion-{stage}-{width}-{lang}.png')

    try:
        page.goto(f'{origin}/real-life/?lang={lang}')
        photo = page.get_by_role('img', name=terms['rle.topicPhoto'].replace('{title}', VISIT['title']), exact=True)
        card = page.get_by_role('button').filter(has=photo)
        expect(card.get_by_text(meaning(VISIT['descriptionAr']), exact=True)).to_be_visible()
        expect(card).to_contain_text(str(len(VISIT['turns'])) + ' ' + terms['rle.stops'])
        card.scroll_into_view_if_needed()
        photo.evaluate('(image) => image.decode()')
        screenshot('card')
        if meaning(VISIT['titleAr']) == VISIT['title']:
            expect(card.get_by_text(VISIT['title'], exact=True)).to_have_count(1)
        else:
            expect(card.get_by_text(meaning(VISIT['titleAr']), exact=True)).to_have_count(1)
        card.click()
        heading = page.locator('main h1').get_by_text(meaning(VISIT['titleAr']), exact=True)
        expect(heading).to_be_visible()
        assert heading.evaluate("(e) => e.scrollWidth <= e.clientWidth && getComputedStyle(e).textOverflow !== 'ellipsis'")
        active_photo = page.get_by_role('img', name=terms['rle.topicPhoto'].replace('{title}', VISIT['title']), exact=True)
        active_photo.evaluate('(image) => image.decode()')
        assert active_photo.get_attribute('src') == VISIT['backdropImage']
        screenshot('hero')
        glossary = page.locator('main article').get_by_role('heading', level=4)
        expect(glossary).to_have_text([entry['en'] for entry in VISIT['keyVocabulary']])
        glossary.nth(4).scroll_into_view_if_needed()
        screenshot('glossary')
        page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
        panel = page.get_by_role('region', name=terms['rle.review.title'], exact=True)
        for correct in [False, True]:
            selected = []
            for i, turn in enumerate(VISIT['turns']):
                expect(page.get_by_text('"' + turn['textEn'] + '"', exact=True)).to_be_visible()
                if meaning(turn['textAr']) != turn['textEn']:
                    expect(page.get_by_text(meaning(turn['textAr']), exact=True).first).to_be_visible()
                else:
                    # The prompt is rendered inside quotes; a bare copy would be the duplicate line.
                    expect(page.get_by_text(turn['textEn'], exact=True)).to_have_count(0)
                avatar = page.locator(f'img[src="{turn["speakerAvatar"]}"]')
                expect(avatar).to_have_count(1)
                expect(panel).to_have_count(0)
                options = page.locator('button[lang="en"]')
                expect(options).to_have_count(4)
                next_label = 'rle.continueDialogue' if i < len(VISIT['turns']) - 1 else 'rle.finishScenario'
                advance = page.get_by_role('button', name=terms[next_label], exact=True)
                expect(advance).to_be_disabled()
                chosen = next(answer for answer in turn['options'] if answer['isOptimal'] == correct)
                selected.append(chosen)
                chosen_button = options.filter(has_text=chosen['textEn'])
                if meaning(chosen['textAr']) == chosen['textEn']:
                    expect(chosen_button.get_by_text(chosen['textEn'], exact=True)).to_have_count(1)
                chosen_button.click()
                marker = chosen_button.locator('[data-answer-marker]')
                expect(marker).to_have_attribute('data-answer-marker', 'correct' if correct else 'incorrect')
                assert marker.evaluate("""(icon) => {
                    const button = icon.closest('button');
                    const left = icon.getBoundingClientRect().left < button.getBoundingClientRect().left + button.clientWidth / 2;
                    return left === (getComputedStyle(button).direction === 'rtl');
                }""")
                expect(advance).to_be_enabled()
                if lang == 'ar':
                    for node in page.locator('span[data-scenario-tip-text]').all():
                        tip_text = node.inner_text()
                        assert not re.search(r'[A-Za-z][\u0621-\u064A]|[\u0621-\u064A][A-Za-z]', tip_text), 'glued Latin/Arabic: ' + tip_text
                expect(page.get_by_text(meaning(chosen['feedbackAr']), exact=True).first).to_be_visible()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                if correct and i == len(VISIT['turns']) - 1:
                    page.get_by_text('"' + turn['textEn'] + '"', exact=True).evaluate(
                        '(e) => window.scrollTo({top: scrollY + e.getBoundingClientRect().top - 240, behavior: "instant"})'
                    )
                    screenshot('final')
                if not correct and i == len(VISIT['turns']) - 1:
                    screenshot('wrong')
                advance.click()
            expect(panel).to_be_visible()
            review_buttons = panel.locator('button[aria-expanded]')
            expect(review_buttons).to_have_count(len(VISIT['turns']))
            for i, turn in enumerate(VISIT['turns']):
                review_buttons.nth(i).click()
                expect(panel.get_by_text(turn['textEn'], exact=True)).to_be_visible()
                expect(panel.get_by_text(selected[i]['textEn'], exact=True)).to_be_visible()
                expect(panel.get_by_role('heading', name=terms['rle.review.model'], exact=True)).to_have_count(0 if correct else 1)
                draft = panel.get_by_role('textbox', name=terms['rle.review.rewrite'], exact=True)
                expect(draft).to_have_value('')
                example = f'Example reply for fictional turn {i + 1}.'
                draft.fill(example)
                review_buttons.nth(i).click()
                review_buttons.nth(i).click()
                expect(draft).to_have_value(example)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.get_by_role('button', name=terms['rle.replay'], exact=True).click()
            expect(panel).to_have_count(0)
        page.get_by_role('button', name=terms['rle.allScenarios'], exact=True).click()
        card.click()
        expect(panel).to_have_count(0)
        expect(page.get_by_text('"' + VISIT['turns'][0]['textEn'] + '"', exact=True)).to_be_visible()
        print(width, lang, 'photo, waiter avatar, four turns, wrong/correct feedback, review drafts, replay, reentry, responsive layout: PASS', flush=True)
    finally:
        page.close()


if __name__ == '__main__':
    ARTIFACTS.mkdir(exist_ok=True, parents=True)
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT / 'out')))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        origin = os.environ.get('TEST_ORIGIN', f'http://127.0.0.1:{server.server_port}').rstrip('/')
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True, args=['--no-sandbox'])
            for width in [320, 390]:
                for lang in os.environ.get('TEST_LANGS', 'en,ar').split(','):
                    exercise(browser, origin, width, lang)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
