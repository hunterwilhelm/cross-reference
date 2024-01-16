function createConstants() {
    const volumes = {};
    // key = volume_id
    volumes.name = "volumes";
    volumes.volume_title = 0;
    volumes.volume_long_title = 1;
    volumes.volume_lds_url = 2;

    const books = {};
    // key = book_id
    books.name = "books";
    books.volume_id = 0;
    books.book_title = 1;
    books.book_short_title = 2;
    books.book_lds_url = 3;

    const chapters = {};
    // key = chapter_id
    chapters.name = "chapters";
    chapters.book_id = 0
    chapters.chapter_number = 1

    const verses = {};
    // key = verse_id
    verses.name = "verses";
    verses.chapter_id = 0
    verses.verse_number = 1

    const footnotes = {};
    // key = footnote_id
    footnotes.name = "footnotes";
    footnotes.verse_id = 0
    footnotes.footnote = 1
    footnotes.order = 2
    footnotes.text = 3

    const references = {};
    // reference[verse_id] = [footnote_id, ...]
    references.name = "references";

    const reverse_references = {};
    // reference[footnote_id] = [verse_id, ...]
    reverse_references.name = "reverse_reference";

    return {volumes, books, chapters, verses, footnotes, references, reverse_references};
}

const Keys = createConstants();

fetch('data.json')
    .then(response => {
        if (!response.ok) {
            throw new Error("HTTP error " + response.status);
        }
        return response.json();
    })
    .then(data => {
        const reverse_references = {};
        const references = data[Keys.references.name];
        Object.keys(references).forEach(verse_id => {
            const footnotes = references[verse_id];
            footnotes.forEach(footnote_id => {
                if (!reverse_references.hasOwnProperty(footnote_id)) {
                    reverse_references[footnote_id] = [];
                }
                reverse_references[footnote_id].push(parseInt(verse_id));
            });
        });
        data[Keys.reverse_references.name] = reverse_references;

        start(data);
    });

function populateSelect(selectors, text, value) {
    const option = document.createElement("option");
    option.text = text;
    option.value = value;
    const select = document.querySelector(selectors);
    select.appendChild(option);
}

function resetSelect(selectors, text) {
    const parent = document.querySelector(selectors);
    while (parent.firstChild) {
        parent.removeChild(parent.firstChild);
    }
    const option = document.createElement("option");
    option.text = text;
    option.selected = true;
    option.disabled = true;
    parent.appendChild(option);
}

function show(selectors) {
    const parent = document.querySelector(selectors);
    parent.style.visibility = "visible";
    parent.style.display = "inherit";
}

function collapse(selectors) {
    const parent = document.querySelector(selectors);
    parent.style.display = "none";
}

function populateBooks(books, volume_id) {
    resetSelect("#book", "Please choose a book");
    Object.keys(books)
        .filter((b) => books[b][Keys.books.volume_id] === volume_id)
        .forEach((b) => {
            populateSelect("#book", books[b][Keys.books.book_short_title], b);
        });
}

function populateChapters(chapters, book_id) {
    resetSelect("#chapter", "Please choose a chapter");
    Object.keys(chapters)
        .filter((c) => chapters[c][Keys.chapters.book_id] === book_id)
        .forEach((c) => {
            populateSelect("#chapter", chapters[c][Keys.chapters.chapter_number], c);
        });
}

function populateVerses(verses, chapter_id) {
    resetSelect("#verse", "Please choose a verse");
    Object.keys(verses)
        .filter((v) => verses[v][Keys.verses.chapter_id] === chapter_id)
        .forEach((v) => {
            populateSelect("#verse", verses[v][Keys.verses.verse_number], v);
        });
}

function registerSelectEvents(data, ready) {
    function invisible(selectors) {
        const parent = document.querySelector(selectors);
        parent.style.visibility = "hidden";
    }

    function focusNextEvent(e, nextElement) {
        if (e.key === "Enter" || (e.keyCode || e.which) === 13) {
            nextElement.focus();
            e.preventDefault();
        }
    }

    const volumes = data[Keys.volumes.name];
    const books = data[Keys.books.name];
    const chapters = data[Keys.chapters.name];
    const verses = data[Keys.verses.name];

    const volume = document.querySelector("#volume");
    const book = document.querySelector("#book");
    const chapter = document.querySelector("#chapter");
    const verse = document.querySelector("#verse");

    resetSelect("#volume", "Please choose a volume");
    invisible(".book");
    invisible(".chapter");
    invisible(".verse");
    Object.keys(volumes).forEach((v) => {
        populateSelect("#volume", volumes[v][Keys.volumes.volume_title], v);
    });

    volume.addEventListener("keydown", (e) => focusNextEvent(e, book));
    volume.onchange = function () {
        const volume_id = parseInt(this.value);
        invisible(".chapter");
        invisible(".verse");
        if (volume_id === 4) {
            collapse(".book");
            populateBooks(books, volume_id);
            bookOnChange(parseInt(document.querySelector("#book option:nth-child(2)").value));
        } else {
            show(".book");
            populateBooks(books, volume_id);
        }
        resetTable("#forward-results");
        resetTable("#reverse-results");
    };

    book.addEventListener("keydown", (e) => focusNextEvent(e, chapter));

    function bookOnChange(book_id) {
        show(".chapter");
        invisible(".verse");
        populateChapters(chapters, book_id);
    }

    book.onchange = function () {
        bookOnChange(parseInt(this.value));
        resetTable("#forward-results");
        resetTable("#reverse-results");
    };

    chapter.addEventListener("keydown", (e) => focusNextEvent(e, verse));
    chapter.onchange = function () {
        show(".verse");
        const chapter_id = parseInt(this.value);
        populateVerses(verses, chapter_id);
        resetTable("#forward-results");
        resetTable("#reverse-results");
    };

    verse.onchange = function () {
        ready();
    }
}

function getForwardSearchFootnoteIds(data, verse_id) {
    const footnotes = data[Keys.footnotes.name];
    return Object.keys(footnotes)
        .filter(f => footnotes[f][Keys.footnotes.verse_id] === verse_id);
}

function getReverseSearchVerseIds(data, verse_id) {
    const references = data[Keys.references.name];
    if (references[verse_id]) {
        return references[verse_id];
    }
    return [];
}

function formatVerse(data, verse_id) {
    // const volumes = data[Keys.volumes.name];
    const books = data[Keys.books.name];
    const chapters = data[Keys.chapters.name];
    const verses = data[Keys.verses.name];

    const chapter_id = verses[verse_id][Keys.verses.chapter_id];
    const book_id = chapters[chapter_id][Keys.chapters.book_id];
    // const volume_id = books[book_id][Keys.books.volume_id];

    return `${books[book_id][Keys.books.book_short_title]} ${chapters[chapter_id][Keys.chapters.chapter_number]}:${verses[verse_id][Keys.verses.verse_number]}`;
}

function formatVerseURL(data, verse_id) {
    const volumes = data[Keys.volumes.name];
    const books = data[Keys.books.name];
    const chapters = data[Keys.chapters.name];
    const verses = data[Keys.verses.name];

    const chapter_id = verses[verse_id][Keys.verses.chapter_id];
    const book_id = chapters[chapter_id][Keys.chapters.book_id];
    const volume_id = books[book_id][Keys.books.volume_id];

    const volume_lds_url = volumes[volume_id][Keys.volumes.volume_lds_url];
    const book_lds_url = books[book_id][Keys.books.book_lds_url];
    const chapter_number = chapters[chapter_id][Keys.chapters.chapter_number];
    const verse_number = verses[verse_id][Keys.verses.verse_number];

    return `https://www.churchofjesuschrist.org/study/scriptures/${volume_lds_url}/${book_lds_url}/${chapter_number}.${verse_number}#p${verse_number}`;
}

function formatFootnoteRangeURL(data, footnote_id) {
    const volumes = data[Keys.volumes.name];
    const books = data[Keys.books.name];
    const chapters = data[Keys.chapters.name];
    const verses = data[Keys.verses.name];

    const reverse_references = data[Keys.reverse_references.name];

    const verse_ids = reverse_references[footnote_id];

    const first_verse_id = Math.min(...verse_ids);

    const first_chapter_id = verses[first_verse_id][Keys.verses.chapter_id];
    const first_book_id = chapters[first_chapter_id][Keys.chapters.book_id];
    const first_volume_id = books[first_book_id][Keys.books.volume_id];

    const first_volume_lds_url = volumes[first_volume_id][Keys.volumes.volume_lds_url];
    const first_book_lds_url = books[first_book_id][Keys.books.book_lds_url];
    const first_chapter_number = chapters[first_chapter_id][Keys.chapters.chapter_number];
    const first_verse_number = verses[first_verse_id][Keys.verses.verse_number];

    const all_verse_numbers = verse_ids.map(verse_id => {
        return verses[verse_id][Keys.verses.verse_number];
    });

    return `https://www.churchofjesuschrist.org/study/scriptures/${first_volume_lds_url}/${first_book_lds_url}/${first_chapter_number}.${all_verse_numbers.join(',')}#p${first_verse_number}`;
}

function getFootnoteData(data, footnote_id) {
    const footnotes = data[Keys.footnotes.name];
    const reverse_references = data[Keys.reverse_references.name];
    const footnoteLetter = String.fromCharCode("a".charCodeAt(0) + footnotes[footnote_id][Keys.footnotes.footnote]);
    const rangeUrl = formatFootnoteRangeURL(data, footnote_id);
    const verses = reverse_references[footnote_id];
    const insideLink = verses.length > 0 ? `<a href="?v=${verses[0]}" class="open inside" data-verse="${verses[0]}"><img src="images/icons/icon-16x16.png" alt="Open Cross Reference"></a>` : '';
    return [
        footnoteLetter,
        `${insideLink} <a href="${rangeUrl}" target="_blank" rel="noreferrer" class="open outside"><img src="images/icons/scripture-16x16.png" alt="Open in Gospel Library"></a>`,
        `<a target="_blank" rel="noreferrer" href='${rangeUrl}'>${footnotes[footnote_id][Keys.footnotes.text]}</a>`,
    ];
}

function setPageInfo(data, verse_id) {
    const books = data[Keys.books.name];
    const chapters = data[Keys.chapters.name];
    const verses = data[Keys.verses.name];

    const chapter_id = verses[verse_id][Keys.verses.chapter_id];
    const book_id = chapters[chapter_id][Keys.chapters.book_id];
    const volume_id = books[book_id][Keys.books.volume_id];

    document.querySelector("#volume").value = volume_id;

    if (book_id !== 4) {
        show(".book");
        populateBooks(books, volume_id);
    } else {
        collapse(".book");
    }
    document.querySelector("#book").value = book_id;

    show(".chapter");
    populateChapters(chapters, book_id);
    document.querySelector("#chapter").value = chapter_id;

    show(".verse");
    populateVerses(verses, chapter_id);
    document.querySelector("#verse").value = verse_id;
    ready(data);
}


function registerInsideLinks(data) {
    Array.from(document.querySelectorAll('.open.inside')).forEach((elem) => {
        elem.onclick = function (e) {
            e.preventDefault();
            try {
                const verse_id = this.getAttribute("data-verse");
                setPageInfo(data, verse_id);
            } catch {

            }
        };
    });
}

function ready(data) {
    const verse_id = parseInt(document.querySelector("#verse").value);
    if (verse_id === 1) {
        // ignore default
        window.history.replaceState({}, document.title, window.location.pathname);
    } else {
        window.history.replaceState({}, document.title, window.location.pathname + "?v=" + verse_id);
    }

    function transformFootnoteIds(f, i) {
        const verse_id = data[Keys.footnotes.name][f][Keys.footnotes.verse_id];
        const verseUrl = formatVerseURL(data, verse_id);
        return [
            i + 1,
            `
<a href="?v=${verse_id}" class="open inside" data-verse='${verse_id}'><img src="images/icons/icon-16x16.png" alt="Open Cross Reference"></a>
<a href="${verseUrl}" target="_blank" rel="noreferrer" class="open outside"><img src="images/icons/scripture-16x16.png" alt="Open in Gospel Library"></a>
`,
            `<a target="_blank" rel="noreferrer" href='${verseUrl}'>${formatVerse(data, verse_id)}</a>`,
        ].concat(getFootnoteData(data, f));
    }

    // console.log("Forward");
    const forwardSearchFootnoteIds = getForwardSearchFootnoteIds(data, verse_id);
    const forwardTableData = forwardSearchFootnoteIds.map(transformFootnoteIds);

    // console.log("Reverse");
    const reverseSearchFootnoteIds = getReverseSearchVerseIds(data, verse_id);
    const reverseTableData = reverseSearchFootnoteIds.map(transformFootnoteIds);
    populateTable("#forward-results", forwardTableData);
    populateTable("#reverse-results", reverseTableData);
    registerInsideLinks(data);
}

function resetTable(selectors) {
    const parent = document.querySelector(selectors);
    while (parent.firstChild) {
        parent.removeChild(parent.firstChild);
    }
}

function populateTable(selectors, tableData) {
    resetTable(selectors);
    const parent = document.querySelector(selectors);

    if (tableData.length === 0) {
        const row = document.createElement("tr");

        const td = document.createElement("td");
        td.colSpan = 100;
        td.innerHTML = "<h4> No results found </h4>"
        td.className = "no-results";
        row.appendChild(td);
        parent.appendChild(row);
    } else {
        tableData.forEach(rowData => {
            const row = document.createElement("tr");
            rowData.forEach((string, i) => {
                const td = document.createElement("td");
                td.innerHTML = string;
                row.appendChild(td);
            });
            parent.appendChild(row);
        });
    }
}

function start(data) {
    registerInsideLinks(data);
    registerSelectEvents(data, () => ready(data));

    const v = (new URL(document.location.href)).searchParams.get("v");
    if (v) {
        try {
            const verse_id = parseInt(v);
            setPageInfo(data, verse_id);
        } catch {
            setPageInfo(data, 1);
        }
    } else {

        setPageInfo(data, 1);
    }
}