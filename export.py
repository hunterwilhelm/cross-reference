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


def start():
    cursor: MySQLCursorDict = connection.cursor(dictionary=True)
    data = {
        "volumes": get_volumes(cursor),
        "books": get_books(cursor),
        "chapters": get_chapters(cursor),
        "verses": get_verses(cursor),
        "footnotes": get_footnotes(cursor),
        "references": get_references(cursor),
    }
    # print(data)
    with open('target/data.json', 'w') as outfile:
        json.dump(data, outfile, separators=(',', ':'))


def get_volumes(cursor):
    # key = volume_id
    # volumes.volume_title = 0
    # volumes.volume_long_title = 1
    # volumes.volume_lds_url = 2

    query = """ SELECT id, volume_title, volume_long_title, volume_lds_url FROM volumes """

    cursor.execute(query, )
    volumes = {}
    for row in cursor:
        volumes[row["id"]] = [
            row["volume_title"],
            row["volume_long_title"],
            row["volume_lds_url"]
        ]

    return volumes


def get_books(cursor):
    # key = book_id
    # books.volume_id = 0
    # books.book_title = 1
    # books.book_short_title = 2
    # books.book_lds_url = 3

    query = """ SELECT id, volume_id, book_title, book_short_title, book_lds_url FROM books """

    cursor.execute(query, )
    books = {}
    for row in cursor:
        books[row["id"]] = [
            row["volume_id"],
            row["book_title"],
            row["book_short_title"],
            row["book_lds_url"]
        ]

    return books


def get_chapters(cursor):
    # key = chapter_id
    # chapters.book_id = 0
    # chapters.chapter_number = 1

    query = """ SELECT id, book_id, chapter_number FROM chapters """

    cursor.execute(query, )
    chapters = {}
    for row in cursor:
        chapters[row["id"]] = [
            row["book_id"],
            row["chapter_number"],
        ]

    return chapters


def get_verses(cursor):
    # key = verse_id
    # verses.chapter_id = 0
    # verses.verse_number = 1

    query = """ SELECT id, chapter_id, verse_number FROM verses """
    cursor.execute(query, )
    verses = {}
    for row in cursor:
        verses[row["id"]] = [
            row["chapter_id"],
            row["verse_number"]
        ]

    return verses


def get_footnotes(cursor):
    # key = footnote_id
    # footnote.verse_id = 0
    # footnote.footnote = 1
    # footnote.order = 2
    # footnote.text = 3

    query = """ SELECT id, root_verse_id, footnote, `order`, text FROM footnotes """
    cursor.execute(query, )
    footnotes = {}
    for row in cursor:
        footnotes[row["id"]] = [
            row["root_verse_id"],
            ord(row["footnote"]) - ord('a'),
            row["order"],
            row["text"]
        ]

    return footnotes


def get_references(cursor):
    # reference[verse_id] = [footnote_id, ...]

    query = """ SELECT footnote_id, reference_verse_id  FROM footnote_has_references """
    cursor.execute(query, )
    references = {}
    for row in cursor:
        reference_verse_id = row["reference_verse_id"]
        if reference_verse_id not in references:
            references[reference_verse_id] = []

        references[reference_verse_id].append(row["footnote_id"])

    return references


start()
connection.disconnect()
