
const fs = require("fs/promises");
const path = require("path");

const dataFile = path.resolve(process.env.DATA_FILE);

async function readUsers() {
    try {
        const data = await fs.readFile(dataFile, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        if (error.code === "ENOENT") {
            await fs.mkdir(path.dirname(dataFile), { recursive: true });
            await fs.writeFile(dataFile, "[]");
            return [];
        }

        throw error;
    }
}

async function writeUsers(users) {
    const data = JSON.stringify(users, null, 2);
    await fs.writeFile(dataFile, data);
}

module.exports = {
    readUsers,
    writeUsers
};
