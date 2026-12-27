"""Check the restaurant dialogue audio path on the served preview."""
import json
import os

from playwright.sync_api import sync_playwright

ORIGIN = os.environ.get('TEST_ORIGIN', 'https://feat-restaurant-ordering-fou.henglish.pages.dev')
SCENARIOS = json.loads(open('src/data/realLifeSimulationsData.ts', encoding='utf-8').read().split(
    'export const REAL_LIFE_SCENARIOS: SimulationScenario[] = ', 1)[1].strip().rstrip(';'))
SCENE = next(item for item in SCENARIOS if item['id'] == 'sim-restaurant-ordering')
TERMS = json.load(open('src/i18n/locales/en.json', encoding='utf-8'))

INIT = """
window.__speech = [];
window.__audio = [];
const speak = window.speechSynthesis && window.speechSynthesis.speak.bind(window.speechSynthesis);
if (speak) window.speechSynthesis.speak = (u) => { window.__speech.push({text: u.text, lang: u.lang}); try { return speak(u); } catch (e) { window.__speech.push({error: String(e)}); } };
const OrigAudio = window.Audio;
window.Audio = function (src) {
  const a = new OrigAudio(src);
  window.__audio.push({src: String(src).slice(0, 70)});
  a.addEventListener('playing', () => { window.__audio.push({playing: String(src).slice(0, 70)}); });
  return a;
};
window.Audio.prototype = OrigAudio.prototype;
"""


def main():
    results = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True,
                                    args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        page = browser.new_page(viewport={'width': 390, 'height': 1100}, reduced_motion='reduce')
        page.add_init_script(INIT)
        synth = []
        page.on('response', lambda r: synth.append({'url': r.url.split('?')[0], 'status': r.status})
                if '/api/tts/' in r.url else None)
        page.goto(f'{ORIGIN}/real-life/?lang=en')
        photo = page.get_by_role('img', name=TERMS['rle.topicPhoto'].replace('{title}', SCENE['title']), exact=True)
        page.get_by_role('button').filter(has=photo).click()
        play = page.get_by_role('button', name=TERMS['rle.playAudio'], exact=True).first
        play.click()
        page.wait_for_timeout(9000)
        results['expected_text'] = SCENE['turns'][0]['textEn']
        results['speech_calls'] = page.evaluate('window.__speech')
        results['audio_elements'] = page.evaluate('window.__audio')
        results['synthesize'] = synth
        results['aria_pressed_after'] = play.get_attribute('aria-pressed')
        results['voices'] = page.evaluate('speechSynthesis.getVoices().length')
        results['audio_error_copy'] = page.locator('text=' + TERMS['listen.audioError']).count()
        page.screenshot(path='/downloads/henglish-restaurant-audio-390-en.png')
        print('PART A', json.dumps(results, ensure_ascii=False, indent=1), flush=True)

        # Media layer: a recorded clip served by the same preview.
        page2 = browser.new_page(viewport={'width': 390, 'height': 900})
        page2.goto(f'{ORIGIN}/real-life/?lang=en')
        clip = page2.evaluate("""async () => {
          const a = new Audio('/audio/english/conversation-01-line-1.mp3');
          a.muted = false;
          try { await a.play(); } catch (e) { return {error: String(e)}; }
          await new Promise(r => setTimeout(r, 1200));
          return {src: a.currentSrc.split('/').slice(-2).join('/'), currentTime: a.currentTime, paused: a.paused, duration: a.duration};
        }""")
        print('PART B', json.dumps(clip, ensure_ascii=False), flush=True)
        browser.close()


if __name__ == '__main__':
    main()
