// Run with: node --test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];

// The page without a browser: simple elements and a clock that the test moves on
function openPage() {
    const elements = {};
    const element = () => {
        const listeners = {};
        const classes = new Set();
        return {
            style: {},
            children: [],
            classList: { add: (name) => classes.add(name), remove: (name) => classes.delete(name), contains: (name) => classes.has(name) },
            addEventListener: (type, listener) => (listeners[type] ||= []).push(listener),
            appendChild(child) { this.children.push(child); },
            showModal() { this.open = true; },
            close() { this.open = false; },
            click(event = {}) { (listeners.click || []).forEach((listener) => listener({ target: this, ...event })); },
        };
    };
    const get = (id) => (elements[id] ||= element());

    let now = 0;
    let timers = [];
    const page = vm.createContext({
        document: { getElementById: get, createElement: element, addEventListener() {} },
        setTimeout: (run, delay) => {
            const timer = { run, at: now + delay };
            timers.push(timer);
            return timer;
        },
        clearTimeout: (timer) => { timers = timers.filter((other) => other !== timer); },
    });
    vm.runInContext(script, page);

    return {
        get,
        records: vm.runInContext('records', page),
        wait(ms) {
            const end = now + ms;
            for (;;) {
                const next = timers.filter((timer) => timer.at <= end).sort((a, b) => a.at - b.at)[0];
                if (!next) break;
                timers = timers.filter((timer) => timer !== next);
                now = next.at;
                next.run();
            }
            now = end;
        },
    };
}

test('the page has the 51 records it promises, numbered in order', () => {
    const { records } = openPage();
    assert.match(html, /TOP 51 /);
    assert.equal(records.length, 51);
    records.forEach((record, index) => {
        assert.equal(record.id, index + 1);
        for (const field of ['title', 'description', 'year', 'location', 'category']) {
            assert.ok(record[field], `record ${record.id} has no ${field}`);
        }
    });
});

test('the loading show counts to 51 and then shows the list', () => {
    const page = openPage();
    page.wait(6600);
    assert.equal(page.get('recordCount').textContent, 51);
    assert.equal(page.get('progressBar').style.width, '100%');
    assert.match(page.get('currentRecord').innerHTML, /Youngest Computer Guru/);
    assert.equal(page.get('recordsList').children.length, 0);

    page.wait(2000);
    assert.equal(page.get('recordsList').children.length, 51);
});

test('Skip shows the list at once', () => {
    const page = openPage();
    page.wait(1000);
    page.get('skipButton').click();
    page.wait(300);
    assert.equal(page.get('recordsList').children.length, 51);
    assert.ok(page.get('loadingScreen').classList.contains('done'));
});

test('every card has a button and opens the box with its own record', () => {
    const page = openPage();
    page.get('skipButton').click();
    page.wait(300);
    page.records.forEach((record, index) => {
        const card = page.get('recordsList').children[index];
        assert.match(card.innerHTML, /<button [^>]*>[^<]+<\/button>/);
        card.click();
        assert.equal(page.get('modal').open, true);
        assert.equal(page.get('modalTitle').textContent, record.title);
        assert.ok(page.get('modalDetails').innerHTML.includes(`${record.id} of 51`));
        page.get('modalClose').click();
        assert.equal(page.get('modal').open, false);
    });
});

test('a click beside the box closes it, the second click of a double click does not', () => {
    const page = openPage();
    page.get('skipButton').click();
    page.wait(300);
    page.get('recordsList').children[0].click();
    page.get('modal').click({ target: {}, detail: 1 }); // inside the box
    assert.equal(page.get('modal').open, true);
    page.get('modal').click({ detail: 2 });
    assert.equal(page.get('modal').open, true);
    page.get('modal').click({ detail: 1 });
    assert.equal(page.get('modal').open, false);
});

test('the list appears once, however often and whenever Skip is pressed', () => {
    for (const waitBefore of [0, 3000, 6700, 20000]) {
        const page = openPage();
        page.wait(waitBefore);
        page.get('skipButton').click();
        page.get('skipButton').click();
        page.wait(20000);
        page.get('skipButton').click();
        page.wait(20000);
        assert.equal(page.get('recordsList').children.length, 51);
    }
});
