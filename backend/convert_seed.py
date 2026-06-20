import re

with open('seed.js', 'r') as f:
    content = f.read()

# Replace sqlite3 import with pg Pool
content = re.sub(r"const sqlite3 = require\('sqlite3'\)\.verbose\(\);\nconst path = require\('path'\);\nconst dbPath = path\.join\(__dirname, 'school\.db'\);\nconst db = new sqlite3\.Database\(dbPath\);", 
                 "const { Pool } = require('pg');\n\nconst pool = new Pool({\n  connectionString: process.env.DATABASE_URL,\n  ssl: {\n    rejectUnauthorized: false\n  }\n});", content)

# Replace db.serialize with async IIFE
content = content.replace("db.serialize(() => {", "(async () => {\n  try {")
content = content.replace("  db.close();\n});", "    console.log('Database seeded successfully!');\n  } catch (err) {\n    console.error('Error seeding database:', err);\n  } finally {\n    await pool.end();\n  }\n})();")
content = content.replace("console.log('Database seeded successfully!');\n", "")

# Replace db.run for table creation
content = re.sub(r"db\.run\(`([^`]+)`\);", r"await pool.query(`\1`);", content)
content = content.replace("INTEGER PRIMARY KEY AUTOINCREMENT", "SERIAL PRIMARY KEY")

# Replace DELETEs
content = re.sub(r"db\.run\(`DELETE FROM ([a-z]+)`\);", r"await pool.query(`DELETE FROM \1`);", content)

# Replace db.prepare with string constants
def prepare_replacement(match):
    var_name = match.group(1)
    query = match.group(2)
    # Convert ? to $1, $2, etc.
    count = [0]
    def repl(m):
        count[0] += 1
        return f"${count[0]}"
    query = re.sub(r"\?", repl, query)
    return f"const {var_name} = `{query}`;"

content = re.sub(r"const ([a-zA-Z_]+) = db\.prepare\(`([^`]+)`\);", prepare_replacement, content)

# Replace .run(...) with await pool.query(..., [...])
def run_replacement(match):
    var_name = match.group(1)
    args = match.group(2)
    return f"await pool.query({var_name}, [{args}]);"

content = re.sub(r"([a-zA-Z_]+)\.run\((.*?)\);", run_replacement, content)

# Remove .finalize()
content = re.sub(r"[a-zA-Z_]+\.finalize\(\);\n?", "", content)

with open('seed.js', 'w') as f:
    f.write(content)
