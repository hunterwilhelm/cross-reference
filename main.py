import json
import re
from typing import List
from mysql import connector
from mysql.connector import MySQLConnection, errors
from mysql.connector.cursor import MySQLCursor, MySQLCursorDict

DB_USER: str = 'root'
DB_PASSWORD: str = '528069ok'
DB_DATABASE: str = 'scriptures'
DB_HOST: str = 'localhost'

connection: MySQLConnection = connector.connect(
    host=DB_HOST,
    user=DB_USER,
    password=DB_PASSWORD,
    database=DB_DATABASE
)

if connection:
    print("Connected to DB Successfully")
else:
    print(message := "Could not connect to DB")
    raise ConnectionError(message)

connection.ping(True)
# PROCESS RAW TEXT
def get_book(text: str) -> str or None:
    books = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth", "1 Samuel",
             "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah", "Esther", "Job",
             "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah", "Lamentations", "Ezekiel",
             "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai",
             "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
             "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians",
             "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James", "1 Peter", "2 Peter",
             "1 John", "2 John", "3 John", "Jude", "Revelation", "1 Nephi", "2 Nephi", "Jacob", "Enos", "Jarom", "Omni",
             "Words of Mormon", "Mosiah", "Alma", "Helaman", "3 Nephi", "4 Nephi", "Mormon", "Ether", "Moroni",
             "Doctrine and Covenants", "Moses", "Abraham", "Joseph Smith-Matthew", "Joseph Smith-History",
             "Articles of Faith", "Gen.", "Ex.", "Lev.", "Num.", "Deut.", "Josh.", "Judg.", "1 Sam.", "2 Sam.",
             "1 Kgs.", "2 Kgs.", "1 Chr.", "2 Chr.", "Neh.", "Esth.", "Ps.", "Prov.", "Eccl.", "Song", "Isa.", "Jer.",
             "Lam.", "Ezek.", "Dan.", "Obad.", "Hab.", "Zeph.", "Hag.", "Zech.", "Mal.", "Matt.", "Rom.", "1 Cor.",
             "2 Cor.", "Gal.", "Eph.", "Philip.", "Col.", "1 Thes.", "2 Thes.", "1 Tim.", "2 Tim.", "Philem.", "Heb.",
             "1 Pet.", "2 Pet.", "1 Jn.", "2 Jn.", "3 Jn.", "Rev.", "1 Ne.", "2 Ne.", "W of M", "Hel.", "3 Ne.",
             "4 Ne.", "Morm.", "Moro.", "D&C", "Abr.", "JS-M", "JS-H", "A of F"]
    for b in books:
        if b in text and "TG" not in text:
            return b
    return None


def get_chapter(text: str) -> int or None:
    if re.match("^vv?\.", text) is not None:
        return None
    text = text.strip()
    chapter = re.search("([0-9]+):", text)
    if chapter is None:
        chapter = re.search("([0-9]+)$", text)
    if chapter is not None:
        return int(chapter.group(1))
    return None


def get_verses(text: str) -> List[int] or None:
    text = text.strip()
    verses = set()
    main_verse_result = re.search(":([0-9]+)$", text)
    main_verse = None
    if not main_verse_result:
        main_verse_result = re.search(":([0-9]+)[, ]", text)
    if main_verse_result:
        main_verse = int(main_verse_result.group(1))

    text_in_paren = None
    if "(" in text:
        text_in_paren_result = re.search("\(([0-9][^)]+)\)", text)
        if text_in_paren_result:
            text_in_paren = text_in_paren_result.group(1)
    elif re.match("^vv?\.", text):
        text_in_paren_result = re.search("v\. ([0-9].*)", text)
        if text_in_paren_result:
            text_in_paren = text_in_paren_result.group(1)
    elif re.match(".*?:[0-9]+, ?[0-9].*?", text):
        text_in_paren_result = re.search(".*?:[0-9]+, ?(.*)", text)
        if text_in_paren_result:
            text_in_paren = text_in_paren_result.group(1)
    elif re.match(".*?:[0-9]+-[0-9]+.*?", text):
        text_in_paren_result = re.search(".*?:([0-9]+-[0-9]+).*?", text)
        if text_in_paren_result:
            text_in_paren = text_in_paren_result.group(1)

    if text_in_paren is not None and ":" not in text_in_paren:
        text_in_paren = re.sub("and ?", "", text_in_paren)
        sections = re.split(", ?", text_in_paren)
        for section in sections:
            if section.count("-") == 0:
                verses.add(int(section))
            elif section.count("-") == 1:
                low_high = section.split("-")
                for i in range(int(low_high[0]), int(low_high[1]) + 1):
                    verses.add(i)
            else:
                print("ERROR: Too many dashes")

    if main_verse is not None and main_verse not in verses:
        verses.add(main_verse)
    if len(verses) == 0:
        return None
    # print(sorted(list(verses)))
    return sorted(list(verses))


def start():
    fdata = get_json_data()
    for fbook_chapter in fdata:
        for footnote in fdata[fbook_chapter]:
            fbook = get_book(fbook_chapter)
            fchapter = get_chapter(fbook_chapter)
            fverse = int(re.search("[0-9]+", footnote).group(0))
            fletter = re.search("[^0-9]+", footnote).group(0)
            order = 0

            prev_book = None
            prev_chapter = None
            for reference in fdata[fbook_chapter][footnote]:
                if "JST" in reference:
                    order += 1
                    continue
                book = get_book(reference)
                chapter = get_chapter(reference)
                verses = get_verses(reference)
                if verses is not None:
                    if re.match("^vv?\.", reference) is not None:
                        book = fbook
                        chapter = fchapter
                        # print("VV")
                    else:
                        if book is None:
                            book = prev_book
                            # print("VBOOK")
                        if chapter is None:
                            chapter = prev_chapter
                            # print("VCHAP")
                    if book is None:
                        book = fbook

                    put_info(fbook, fchapter, fverse, fletter, order, book, chapter, verses, reference)
                    # if len(verses) > 10:
                    # return
                order += 1
                if book:
                    prev_book = book
                if chapter:
                    prev_chapter = chapter

            # print("%s:%s" % (chapters, a.group()), data[chapters][ref])
            # expand("%s:%s" % (chapters, a.group()), data[chapters][ref])

def get_json_data():
    # with open('target/book_of_mormon.json') as f:
    with open('target/all.json') as f:
        data = json.load(f)
    return data


def put_info(foot_book_short_title, foot_chapter_number, foot_verse_number, letter, order, reference_book, reference_chapter, reference_verses, reference):
    print(foot_book_short_title, foot_chapter_number, foot_verse_number, letter, order, reference_book, reference_chapter, reference_verses, reference)

    cursor: MySQLCursorDict = connection.cursor(dictionary=True)

    query = """
            SELECT v.id FROM verses v
            INNER JOIN chapters c on v.chapter_id = c.id
            INNER JOIN books b on c.book_id = b.id
            WHERE v.verse_number = %(verse_number)s 
            AND c.chapter_number = %(chapter_number)s 
            AND b.book_short_title = %(book_short_title)s
        """
    cursor.execute(query, {
        "book_short_title":      foot_book_short_title,
        "chapter_number":        foot_chapter_number,
        "verse_number":          foot_verse_number
    })
    foot_verse_id = None
    for row in cursor:
        foot_verse_id = row['id']
    query = """
        SELECT v.id FROM verses v
        INNER JOIN chapters c on v.chapter_id = c.id
        INNER JOIN books b on c.book_id = b.id
        WHERE v.verse_number IN (%verse_numbers)
        AND c.chapter_number = %s 
        AND b.book_short_title = %s
    """.replace("%verse_numbers", ', '.join(list(map(lambda x: '%s', reference_verses))))
    params = reference_verses
    params.append(reference_chapter)
    params.append(reference_book)
    cursor.execute(query, params)

    reference_verse_ids = []
    for row in cursor:
        reference_verse_ids.append(row['id'])

    query = """
        INSERT INTO footnotes
        (root_verse_id, footnote, `order`, text)
        VALUES 
        (%(root_verse_id)s, %(footnote)s, %(order)s, %(text)s)
    """
    cursor.execute(query, {
        "root_verse_id": foot_verse_id,
        "footnote": letter,
        "order": order,
        "text": reference
    })
    footnote_id = cursor.lastrowid

    query = """
            INSERT INTO footnote_has_references
            (footnote_id, reference_verse_id)
            VALUES
            (%(footnote_id)s, %(reference_verse_id)s)
        """
    params = [{"footnote_id": footnote_id, "reference_verse_id": r} for r in reference_verse_ids]
    cursor.executemany(query, params)


start()
connection.commit()
connection.disconnect()

# TESTS
assert get_book("1 Ne. 1:1") == "1 Ne."
assert get_book("Mosiah 1:2 (2-3)") == "Mosiah"
assert get_book("Mosiah 1") == "Mosiah"
assert get_book("5:4") is None
assert get_book("TG Prophets, Mission of") is None
assert get_book("v. 5:4") is None
assert get_book("vv. 5:4 (2-5)") is None

assert get_chapter("1 Ne. 1:2") == 1
assert get_chapter("Mosiah 1:2 (2-3)") == 1
assert get_chapter("Mosiah 10") == 10
assert get_chapter("Mosiah 10 ") == 10
assert get_chapter("5:4") == 5
assert get_chapter("v. 4") is None
assert get_chapter("vv. 4-7") is None
assert get_chapter("vv. 4, 13, 14, 19, 27") is None
assert get_chapter("TG Prophets, Mission of") is None
assert get_chapter("6:6, 32") == 6


assert get_verses("107:9 (9, 65-67, 78-84, 91-92)") == [9, 65, 66, 67, 78, 79, 80, 81, 82, 83, 84, 91, 92]
assert get_verses("JS-H 107:9 (9, 65-67, 78-84, 91-92)") == [9, 65, 66, 67, 78, 79, 80, 81, 82, 83, 84, 91, 92]
assert get_verses("JS-H 107:10 (9, 65-67, 78-84, 91-92)") == [9, 10, 65, 66, 67, 78, 79, 80, 81, 82, 83, 84, 91, 92]
assert get_verses("1 Ne. 1:2") == [2]
assert get_verses("1 Ne. 1:2 ") == [2]
assert get_verses("Mosiah 1:2 (2-3)") == [2, 3]
assert get_verses("Mosiah 1:2 (2-3) ") == [2, 3]
assert get_verses("Mosiah 10") is None
assert get_verses("Mosiah 10 ") is None
assert get_verses("5:4") == [4]
assert get_verses("v. 4") == [4]
assert get_verses("vv. 4-7") == [4, 5, 6, 7]
assert get_verses("vv. 4, 13, 14, 19, 27") == [4, 13, 14, 19, 27]
assert get_verses("TG Prophets, Mission of") is None
assert get_verses("6:6, 32") == [6, 32]
assert get_verses("6:6-12") == [6, 7, 8, 9, 10, 11, 12]

