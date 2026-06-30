//1.Importar modulos sqlite e sqlite3
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

//2.Funçao para abrir conexao com o banco
async function connectDB(){
    const db = await open({
        filename: './database.db',
        driver: sqlite3.Database
    });

    return db;j
}

connectDB();