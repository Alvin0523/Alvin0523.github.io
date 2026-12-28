"""Export the normalized PiPER position samples from a local LeRobot file."""
import json
import sys
import duckdb

rows = duckdb.connect().execute(
    'select "observation.state" from read_parquet(?) order by frame_index',
    [sys.argv[1]],
).fetchall()
assert len(rows) == 836 and all(len(row[0]) == 7 for row in rows)
with open('public/lab/episode33.json', 'w') as output:
    json.dump([[round(value, 3) for value in row[0]] for row in rows], output)
