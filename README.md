# Top 51 Guinness World Records

A joke page: 50 world records in a very serious style, and a number 51 that you will not find in any book.

**See it here: https://mjakamwise.github.io/thekenyanguinnesworldrecord/**

It is not connected with Guinness World Records.

## What the page does

- A loading show flashes through all 51 records. It takes about 8 seconds, and Skip ends it at once.
- The list shows every record with its number and a short text.
- A click on a record opens a box with the year, the place and the category. With the keyboard: Tab to a record and press Enter. The X, the Escape key or a click beside the box closes it.

## The records

Records 1 to 50 were compared with public record pages in December 2026. Number 21 is the exception: it is only his own claim, and no record page confirms it. New ones are set all the time, so some will be out of date again. Number 51 is made up.

All of them are in the list `const records` in `index.html`, one line for each record. If you check them again, also change the month at the bottom of the page.

## Run it on your computer

There is nothing to install and nothing to build. Download the files and open `index.html` in a browser.

| File | What is in it |
| --- | --- |
| `index.html` | The page, the records and the script |
| `main.css` | Colours and sizes |
| `tests/page.test.js` | Tests of the script |

Run the tests with `node --test` in the main folder. They need Node.js (tested with version 22) and nothing else.

GitHub Pages shows the files of the `main` branch as they are. A change on `main` is online a few minutes later.

## License

LOL License: use it, share it, but don't take it too seriously.
